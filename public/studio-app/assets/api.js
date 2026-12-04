/* 文案 Studio — prompt layer + OpenAI-compatible API adapter */
WS.prompts = (function () {
  const SYS = '你是一位资深中文文案策划，服务于一位专业内容创作者。你擅长把模糊的想法变成可执行、可编辑的文案结构。你只输出 JSON，不输出解释，不使用 Markdown 代码围栏。所有内容使用简体中文，避免空话、套话和网络烂梗。';

  function briefBlock(b) {
    return [
      `【作者是谁】${b.role || '未填写'}`,
      `【写给谁】${b.audience || '未填写'}`,
      `【发布平台】${b.platform || '公众号'}`,
      `【这次的目的】${b.goal || '让人记住'}`,
      `【语气禁区】${b.taboo || '无'}`
    ].join('\n');
  }

  function genreInfo(state) {
    const g = WS.GENRES.find(x => x.id === state.genre.value);
    return g ? `${g.name}（${g.desc}；约 ${g.words} 字；适合 ${g.when}）` : '未选择';
  }

  function styleInfo(state) {
    const s = WS.STYLES.find(x => x.id === state.style.value);
    const i = WS.INTENSITY[state.style.intensity || 2];
    return s ? `${s.name}（${s.desc}；特征：${s.traits.join('、')}；强度：${i.label}，${i.desc}）` : '未选择';
  }

  function outlineBlock(state) {
    const v = WS.get.outline(state);
    if (!v) return '未生成';
    return v.sections.map((s, i) => `${i + 1}. ${s.title}｜${s.task}｜约 ${s.words} 字｜${s.key}`).join('\n');
  }

  function extraPrompt(state, stage) {
    const hint = ((state[stage] && state[stage].hint) || '').trim();
    if (!hint) return '';
    return `【本次临时要求】
${hint}
（在不违反事实、合规、文体和上述风格的前提下，优先满足；如与硬性要求冲突，以硬性要求为准。）`;
  }

  function build(stage, state) {
    const b = state.brief || {};
    const P = (state.idea.text || '').trim();
    const thesis = WS.get.thesis(state);
    const quotes = WS.get.quotes(state);
    const examples = WS.get.examples(state);
    const head = briefBlock(b);
    let user = '';

    if (stage === 'thesis') {
      const t = WS.TYPES.find(x => x.id === state.idea.type) || WS.TYPES[0];
      user = `${head}

【这次要写的东西】
立意：${P || '（未填写）'}
表达类型：${t.id}（${t.desc}）

【任务】为这个立意写 3 个不同角度的中心思想候选。
【要求】
1. 每个候选 1–2 句，40–70 字；必须是一个可以被反驳的判断，不要“正确的废话”。
2. 三个角度必须明显不同（例如：重新定义 / 拆解机制 / 反常识 / 代价视角）。
3. 用作者的口吻，不要写“本文认为”“我们应该”。
4. 不要直接复述立意，要往前推一步。
5. tag 用 4–6 个字概括角度；note 用一句话说明这个角度为什么成立（≤30 字）。

${extraPrompt(state, stage)}
【输出 JSON】
{"candidates":[{"text":"候选句","tag":"角度标签","note":"为什么成立"}]}`;
    }

    if (stage === 'quotes') {
      user = `${head}

【立意】${P}
【中心思想】${thesis ? thesis.text : '（未选定）'}
【表达类型】${state.idea.type}

【任务】围绕中心思想，写 5 句金句，分别使用这 5 种句式（顺序固定）：
1. 对仗：两个短句形成对照或递进
2. 反问：用一个问题把读者问住
3. 数字：用一个具体数字制造反差
4. 比喻：用一个日常生活中能看见的喻体
5. 转折：先承认，再翻一层

【要求】
- 每句 ≤ 40 字，必须能脱离上下文独立成立。
- 不要“愿你”“余生”“请相信”这类鸡汤句式；不要网络热梗。
- 至少有一句能被直接用作标题或封面文案。

${extraPrompt(state, stage)}
【输出 JSON】
{"quotes":[{"pattern":"对仗","text":"金句"},{"pattern":"反问","text":"金句"},{"pattern":"数字","text":"金句"},{"pattern":"比喻","text":"金句"},{"pattern":"转折","text":"金句"}]}`;
    }

    if (stage === 'outline') {
      user = `${head}

【立意】${P}
【中心思想】${thesis ? thesis.text : '（未选定）'}
【文体】${genreInfo(state)}
【风格】${styleInfo(state)}
【已选金句】${quotes.length ? quotes.map(q => q.text).join(' / ') : '（无）'}

【任务】生成这篇文章的结构大纲。
【要求】
1. 4–6 段；每段只做一件事，段与段之间要有推进（不要并列堆砌）。
2. 每段给出 title（≤14 字）、task（只能是：钩子/共鸣/转折/例证/收束）、words（数字，合计接近文体目标字数）、key（这一段的写作任务，具体到“写什么、怎么写”，≤50 字）。
3. 开头必须有一个具体场景或反常识提问，禁止“随着社会发展”式开场。
4. 结尾要给读者一个今天就能做的动作，不要空喊。
5. 结构要体现所选文体的特征。

${extraPrompt(state, stage)}
【输出 JSON】
{"sections":[{"title":"小标题","task":"钩子","words":180,"key":"这一段写什么、怎么写"}]}`;
    }

    if (stage === 'examples') {
      user = `${head}

【立意】${P}
【中心思想】${thesis ? thesis.text : '（未选定）'}
【当前大纲】
${outlineBlock(state)}

【任务】为这篇文案提供 3–5 个例子方向（不是写好的故事，而是“去哪里找、找什么”）。
【要求】
1. kind 只能是：个人经历 / 社会观察 / 历史典故 / 数据 / 反例。
2. text 是一个可执行的取材方向，具体到人物、场景或时间，≤40 字。
3. use 说明它放在第几段、起什么作用，≤30 字。
4. 每个方向必须服务大纲里的某一段，不要泛泛而谈。
5. 禁止编造具体数据、研究或出处；如果建议用数据，必须标注“需核实来源”。

${extraPrompt(state, stage)}
【输出 JSON】
{"items":[{"kind":"个人经历","text":"取材方向","use":"第 2 段 · 做共鸣锚点"}]}`;
    }

    if (stage === 'draft') {
      const exampleLines = examples.length
        ? examples.map((e, i) => `${i + 1}. [${e.kind}] ${e.text}（${e.use}）`).join('\n')
        : '（无）';
      user = `${head}

【立意】${P}
【中心思想】${thesis ? thesis.text : '（未选定）'}
【文体】${genreInfo(state)}
【风格】${styleInfo(state)}
【必须用上的金句】${quotes.length ? quotes.map(q => `「${q.text}」`).join('；') : '（无，可自写 1–2 句）'}
【结构大纲】
${outlineBlock(state)}
【可用例子方向】
${exampleLines}

【任务】写出完整成稿。
【要求】
1. 严格按大纲的小标题分节，每节用 Markdown 的 "## 小标题" 开头。
2. 把选中的金句自然嵌入正文；至少一句用 "> " 引用格式独立成段。
3. 例子要写成具体的人、场景或细节，不要复述“例子方向”。
4. 严格遵守风格与强度；不要模仿口头禅，不要出现作者本名。
5. 开头第一句就要抓人，禁止背景铺垫；结尾最后一句要短。
6. 总字数接近 ${(WS.GENRES.find(g => g.id === state.genre.value) || {}).words || 1000} 字。
7. 只输出正文，不要“以下是文章”之类的前后缀。

${extraPrompt(state, stage)}
【输出 JSON】
{"title":"标题（≤20 字，不要书名号）","body":"Markdown 正文"}`;
    }

    return { system: SYS, user };
  }

  return { build };
})();

WS.api = (function () {
  function endpoint(baseUrl) {
    let u = String(baseUrl || '').trim().replace(/\/+$/, '');
    if (!u) throw new Error('还没有填写 API 地址');
    if (/\/chat\/completions$/.test(u)) return u;
    return u + '/chat/completions';
  }

  function contentOf(json) {
    const c = json && json.choices && json.choices[0] && json.choices[0].message && json.choices[0].message.content;
    if (typeof c === 'string') return c;
    if (Array.isArray(c)) return c.map(x => (typeof x === 'string' ? x : x.text || '')).join('');
    return '';
  }

  function parseJson(text) {
    let s = String(text || '').trim();
    s = s.replace(/^```(?:json)?\s*/i, '').replace(/```\s*$/, '').trim();
    const a = s.indexOf('{');
    const b = s.lastIndexOf('}');
    if (a >= 0 && b > a) s = s.slice(a, b + 1);
    try {
      return JSON.parse(s);
    } catch (e) {
      throw new Error('模型没有返回可解析的 JSON，请重试或换一个模型');
    }
  }

  async function chat(settings, messages, maxTokens) {
    const ctrl = new AbortController();
    const timer = setTimeout(() => ctrl.abort(), 90000);
    let res;
    try {
      res = await fetch(endpoint(settings.baseUrl), {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': 'Bearer ' + (settings.apiKey || '')
        },
        body: JSON.stringify({
          model: settings.model || 'deepseek-chat',
          messages,
          temperature: typeof settings.temperature === 'number' ? settings.temperature : 0.8,
          max_tokens: maxTokens || 4000
        }),
        signal: ctrl.signal
      });
    } catch (e) {
      clearTimeout(timer);
      if (e.name === 'AbortError') throw new Error('请求超时（90 秒），请检查网络或接口');
      throw new Error('无法连接到 API（可能是网络或跨域限制）');
    }
    clearTimeout(timer);
    const txt = await res.text();
    if (!res.ok) {
      let msg = txt.slice(0, 200);
      try { const j = JSON.parse(txt); msg = (j.error && (j.error.message || j.error)) || msg; } catch (_) {}
      throw new Error('接口返回 ' + res.status + '：' + msg);
    }
    let json;
    try { json = JSON.parse(txt); } catch (e) { throw new Error('接口返回的内容不是 JSON'); }
    return contentOf(json);
  }

  function normalize(stage, raw) {
    if (!raw || typeof raw !== 'object') throw new Error('模型返回为空');
    if (stage === 'thesis') {
      const list = Array.isArray(raw.candidates) ? raw.candidates : [];
      const candidates = list
        .filter(x => x && x.text)
        .slice(0, 3)
        .map(x => ({
          text: String(x.text).trim(),
          tag: String(x.tag || '角度').trim().slice(0, 8),
          note: String(x.note || '').trim()
        }));
      if (!candidates.length) throw new Error('模型没有给出中心思想候选');
      return { candidates };
    }
    if (stage === 'quotes') {
      const list = Array.isArray(raw.quotes) ? raw.quotes : [];
      const quotes = list
        .filter(x => x && x.text)
        .slice(0, 6)
        .map(x => ({ pattern: String(x.pattern || '句式').trim(), text: String(x.text).trim() }));
      if (!quotes.length) throw new Error('模型没有给出金句');
      return { quotes };
    }
    if (stage === 'outline') {
      const list = Array.isArray(raw.sections) ? raw.sections : [];
      const sections = list
        .filter(x => x && x.title)
        .slice(0, 7)
        .map(x => ({
          title: String(x.title).trim(),
          task: ['钩子', '共鸣', '转折', '例证', '收束'].includes(x.task) ? x.task : '共鸣',
          words: Math.max(40, parseInt(x.words, 10) || 180),
          key: String(x.key || '').trim()
        }));
      if (sections.length < 2) throw new Error('模型给出的结构太短，请重试');
      return { sections };
    }
    if (stage === 'examples') {
      const list = Array.isArray(raw.items) ? raw.items : [];
      const items = list
        .filter(x => x && x.text)
        .slice(0, 5)
        .map(x => ({
          kind: String(x.kind || '个人经历').trim().slice(0, 8),
          text: String(x.text).trim(),
          use: String(x.use || '').trim()
        }));
      if (!items.length) throw new Error('模型没有给出例子方向');
      return { items };
    }
    if (stage === 'draft') {
      const title = String(raw.title || '').trim();
      let body = raw.body;
      if (Array.isArray(body)) body = body.join('\n\n');
      body = String(body || '').trim();
      if (!body) throw new Error('模型没有写出正文');
      return { title: title || '未命名成稿', body };
    }
    throw new Error('未知的生成步骤');
  }

  async function generate(stage, state, settings) {
    const p = WS.prompts.build(stage, state);

    // 没填 key → 走站内代理 /api/studio-gen（key 在后端，不暴露）
    if (!settings.apiKey) {
      const r = await fetch('/api/studio-gen', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ step: stage, prompt: p.user, temperature: 0.85 })
      });
      const data = await r.json();
      if (!data.ok) throw new Error(data.error || '生成失败');
      return normalize(stage, parseJson(data.text));
    }

    if (!settings.baseUrl) throw new Error('还没有填写 API 地址');
    const text = await chat(settings, [
      { role: 'system', content: p.system },
      { role: 'user', content: p.user }
    ], stage === 'draft' ? 6000 : 2500);
    return normalize(stage, parseJson(text));
  }

  async function test(settings) {
    if (!settings.apiKey) throw new Error('请先填写 API Key');
    const text = await chat(settings, [
      { role: 'system', content: '你是连通性测试助手。' },
      { role: 'user', content: '只回复两个字：可用' }
    ], 16);
    return text.trim().slice(0, 40) || '可用';
  }

  return { generate, test, parseJson };
})();
