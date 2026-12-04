/* 文案 Studio — presets, shared model helpers, sample project */
window.WS = window.WS || {};

/* ---------- steps ---------- */
WS.STEPS = [
  { num: 1, key: 'idea',     title: '立意',     desc: '一句话 + 表达类型' },
  { num: 2, key: 'thesis',   title: '中心思想', desc: '从 3 个说法里选 1 个' },
  { num: 3, key: 'quotes',   title: '金句',     desc: '5 种句式，勾 1–2 句' },
  { num: 4, key: 'genre',    title: '文体',     desc: '决定读者的走法' },
  { num: 5, key: 'style',    title: '风格',     desc: '决定说话的温度' },
  { num: 6, key: 'outline',  title: '结构',     desc: '4–6 段路线图' },
  { num: 7, key: 'examples', title: '例子',     desc: '3–5 个取材方向' },
  { num: 8, key: 'draft',    title: '成稿',     desc: '装配、编辑、导出' }
];

WS.GEN_STAGE = { 2: 'thesis', 3: 'quotes', 6: 'outline', 7: 'examples', 8: 'draft' };

/* ---------- presets ---------- */
WS.TYPES = [
  { id: '反常识', glyph: '↯', desc: '先说一个和直觉相反的判断', example: '例：越努力，越焦虑' },
  { id: '反焦虑', glyph: '◌', desc: '先把紧绷的那根弦松一松', example: '例：你不是懒，你只是累了' },
  { id: '工具理性', glyph: '⌗', desc: '把情绪问题拆成可执行的动作', example: '例：把目标砍掉一半' },
  { id: '故事', glyph: '❝', desc: '用一个具体的人，讲一个道理', example: '例：那个准时下班的人' }
];

WS.GENRES = [
  {
    id: '议论文', name: '议论文', desc: '一个观点，层层推进，适合把话说透。',
    meta: '5 段 · 900–1200 字', when: '公众号 / 知乎', words: 1050,
    bars: [56, 82, 70, 92, 48]
  },
  {
    id: '清单体', name: '清单体', desc: '条目清晰，扫一眼就能拿走，适合被收藏。',
    meta: '4–6 条 · 700–900 字', when: '小红书 / 公众号', words: 820,
    bars: [30, 62, 62, 62, 30]
  },
  {
    id: '故事体', name: '故事体', desc: '跟着一个人的经历走，观点藏在情节里。',
    meta: '4–5 幕 · 900–1200 字', when: '公众号 / 视频号', words: 1050,
    bars: [92, 58, 84, 52, 68]
  },
  {
    id: '短视频体', name: '短视频体', desc: '前三秒抓住人，一句一个意思，适合口播。',
    meta: '45–75 秒 · 260–340 字', when: '抖音 / 视频号', words: 300,
    bars: [26, 44, 34, 52, 24]
  }
];

WS.STYLES = [
  {
    id: '木子', name: '木子', desc: '温柔、克制，像朋友在旁边说话',
    traits: ['第二人称', '短句', '先共情'],
    sample: '你不用一下子变好。今天能好好吃一顿饭，就已经很了不起。'
  },
  {
    id: '罗振宇', name: '罗振宇', desc: '概念先行，类比开道，时间感强',
    traits: ['概念', '类比', '时间尺度'],
    sample: '时间的朋友，不是时间本身，而是你在时间里留下的那件事。'
  },
  {
    id: '鲁迅', name: '鲁迅', desc: '冷峻、反讽，句子短而硬',
    traits: ['冷眼', '反讽', '留白'],
    sample: '我向来不惮以这样的心思揣度自己：所谓上进，有时只是恐惧穿得体面了些。'
  },
  {
    id: '王小波', name: '王小波', desc: '幽默、自嘲，用逻辑拆解常识',
    traits: ['自嘲', '推演', '松弛'],
    sample: '我活在世上，无非想明白些道理。可后来发现，大多数道理，都不如睡个好觉。'
  },
  {
    id: '罗翔', name: '罗翔', desc: '设问、概念区分、保持谦抑',
    traits: ['设问', '边界', '谦抑'],
    sample: '我们常常高估自己的意志，却低估了环境的力量。法律如此，人生也如此。'
  }
];

WS.INTENSITY = {
  1: { label: '轻', desc: '只借一点语感，整体仍是你的声音' },
  2: { label: '中', desc: '句式和节奏向该风格靠拢' },
  3: { label: '重', desc: '更强的语气与结构模仿，可能牺牲自然度' }
};

WS.PLATFORMS = ['公众号', '小红书', '抖音口播', '视频号', '知乎', '内部邮件', '其他'];
WS.GOALS = ['让人转发', '让人收藏', '让人下单', '让人评论', '让人记住我'];

WS.DEFAULT_BRIEF = {
  role: '',
  audience: '',
  platform: '公众号',
  goal: '让人转发',
  taboo: ''
};

/* ---------- shared getters ---------- */
WS.get = {
  version(state, key) {
    const s = state[key];
    if (!s || !s.currentId) return null;
    return (s.versions || []).find(v => v.id === s.currentId) || null;
  },
  /* 选用（selection）独立于“当前批次”：
     可以来自当前批次、旧批次或标星池。旧项目没有 selection 时回退到批次内选择。 */
  thesis(state) {
    const s = state.thesis;
    if (s && s.selection !== undefined) return s.selection && s.selection.item ? s.selection.item : null;
    const v = WS.get.version(state, 'thesis');
    if (!v || !v.candidates) return null;
    return v.candidates.find(c => c.id === v.selectedId) || null;
  },
  quotes(state) {
    const s = state.quotes;
    if (s && s.selection !== undefined) return (s.selection || []).map(x => x.item);
    const v = WS.get.version(state, 'quotes');
    if (!v || !v.quotes) return [];
    const ids = v.selectedIds || [];
    return v.quotes.filter(q => ids.includes(q.id));
  },
  outline(state) {
    const s = state.outline;
    if (s && s.selection && s.selection.item) return s.selection.item;
    return WS.get.version(state, 'outline');
  },
  examples(state) {
    const s = state.examples;
    if (s && s.selection !== undefined) return (s.selection || []).map(x => x.item);
    const v = WS.get.version(state, 'examples');
    if (!v || !v.items) return [];
    const ids = v.selectedIds || [];
    return v.items.filter(x => ids.includes(x.id));
  },
  draft(state) {
    const s = state.draft;
    if (s && s.selection && s.selection.item) return s.selection.item;
    return WS.get.version(state, 'draft');
  }
};

/* ---------- text helpers ---------- */
WS.text = {
  short(s, n) {
    s = String(s || '').replace(/\s+/g, ' ').trim();
    return s.length > n ? s.slice(0, n) + '…' : s;
  },
  words(s) {
    return String(s || '').replace(/[#>*_`\-\s]/g, '').length;
  },
  readMinutes(s) {
    return Math.max(1, Math.round(WS.text.words(s) / 300));
  },
  time(ts) {
    const d = new Date(ts);
    const p = n => String(n).padStart(2, '0');
    return `${p(d.getHours())}:${p(d.getMinutes())}`;
  },
  date(ts) {
    const d = new Date(ts);
    const p = n => String(n).padStart(2, '0');
    return `${d.getFullYear()}/${p(d.getMonth() + 1)}/${p(d.getDate())} ${p(d.getHours())}:${p(d.getMinutes())}`;
  },
  stamp(ts) {
    const d = new Date(ts);
    const n = new Date();
    const p = x => String(x).padStart(2, '0');
    if (d.toDateString() === n.toDateString()) return `${p(d.getHours())}:${p(d.getMinutes())}`;
    return `${p(d.getMonth() + 1)}/${p(d.getDate())} ${p(d.getHours())}:${p(d.getMinutes())}`;
  }
};

/* ---------- sample project ---------- */
WS.sampleProject = function () {
  const now = Date.now();
  const min = 60000;
  return {
    v: 1,
    id: 'sample',
    name: '慢一点，也没关系',
    createdAt: now - 26 * min,
    updatedAt: now,
    brief: {
      role: '写了 8 年广告、后来辞职做独立内容的人',
      audience: '25–35 岁，在一线城市工作 3–8 年，想停下来又不敢的人',
      platform: '公众号',
      goal: '让人转发',
      taboo: '不要爹味；不要用“自律”“逆袭”“赋能”'
    },
    idea: {
      text: '我们不是不够努力，是不敢承认自己已经累了。',
      type: '反焦虑'
    },
    thesis: {
      currentId: 'th_v1',
      versions: [{
        id: 'th_v1', at: now - 24 * min, source: 'ai', deps: '',
        selectedId: 'th_c1',
        candidates: [
          {
            id: 'th_c1', tag: '重新定义',
            text: '你不是不自律，你是在用「更努力」躲开一个更难的问题：我到底想要什么。',
            note: '把“懒”翻译成“逃避选择”，读者会有被戳穿的感觉。'
          },
          {
            id: 'th_c2', tag: '拆解机制',
            text: '真正拖垮你的不是工作量，而是你一边工作、一边审判自己。',
            note: '把矛头从“事情多”转向“自我攻击”，更接近真实体验。'
          },
          {
            id: 'th_c3', tag: '反常识',
            text: '休息不是奖励，是成本最低的止损。',
            note: '一句话就能成为全文的收束，也适合做金句母体。'
          }
        ]
      }]
    },
    quotes: {
      currentId: 'qt_v1',
      versions: [{
        id: 'qt_v1', at: now - 22 * min, source: 'ai', deps: '',
        selectedIds: ['q1', 'q5'],
        quotes: [
          { id: 'q1', pattern: '对仗', text: '不是你不自律，是你太久没被允许停下来。' },
          { id: 'q2', pattern: '反问', text: '如果连休息都要打卡，我们到底在向谁证明？' },
          { id: 'q3', pattern: '数字', text: '一天 24 小时，你留给自己发呆的时间，是 0。' },
          { id: 'q4', pattern: '比喻', text: '你把自己当成一台需要保养的机器，却只在坏掉的时候才想起它。' },
          { id: 'q5', pattern: '转折', text: '我们学会了如何更努力，却没人教我们如何收工。' }
        ]
      }]
    },
    genre: { value: '议论文' },
    style: { value: '木子', intensity: 2 },
    outline: {
      currentId: 'ol_v1',
      versions: [{
        id: 'ol_v1', at: now - 20 * min, source: 'ai', deps: '',
        sections: [
          { id: 's1', title: '凌晨一点，你不敢睡', task: '钩子', words: 180, key: '从一个具体的夜晚写起：关掉电脑，却不敢睡。' },
          { id: 's2', title: '我们为什么停不下来', task: '共鸣', words: 230, key: '不是热爱，是害怕停下来就证明自己不够好。' },
          { id: 's3', title: '努力和自证，是两件事', task: '转折', words: 260, key: '把“我想做好”和“我必须做好”分开。' },
          { id: 's4', title: '那个最早下班的人', task: '例证', words: 250, key: '写同事小周：准点下班、被说不合群、两年后的变化。' },
          { id: 's5', title: '今天，允许自己只做一件小事', task: '收束', words: 180, key: '给一个十分钟就能做到的动作，收在金句上。' }
        ]
      }]
    },
    examples: {
      currentId: 'ex_v1',
      versions: [{
        id: 'ex_v1', at: now - 18 * min, source: 'ai', deps: '',
        selectedIds: ['e1', 'e2', 'e3'],
        items: [
          { id: 'e1', kind: '个人经历', text: '你第一次因为准点下班而心虚的那个傍晚', use: '第 2 段 · 做共鸣锚点' },
          { id: 'e2', kind: '社会观察', text: '公司里那个永远最后走的人，绩效并不最好', use: '第 3 段 · 把私人感受推到公共经验' },
          { id: 'e3', kind: '反例', text: '一个把自律做到极致、却在体检报告前崩溃的朋友', use: '第 4 段 · 制造认知冲突' },
          { id: 'e4', kind: '数据', text: '一组能说明“过度工作并不带来更好结果”的数字（需核实来源）', use: '第 3 段 · 作为旁证，没有来源就删掉' },
          { id: 'e5', kind: '历史典故', text: '一个古人“急流勇退”的旧事，用来说明收工也是一种能力', use: '第 4 段 · 做一次轻量的文化类比' }
        ]
      }]
    },
    draft: {
      currentId: 'dr_v1',
      versions: [{
        id: 'dr_v1', at: now - 15 * min, source: 'ai', deps: '',
        title: '你不是不自律，你只是太久没被允许停下来',
        body: [
          '## 凌晨一点，你不敢睡',
          '',
          '凌晨一点，你合上电脑，房间里只剩下空调的声音。',
          '',
          '你今天开了六个会，回了四十条消息，晚饭是在工位上解决的。可躺到床上，你脑子里冒出来的第一句话是：今天好像什么都没做成。',
          '',
          '于是你打开手机，刷到别人五点钟起床、一年读一百本书、副业月入五万。你把手机扣在枕边，心里那点困意，忽然变成了羞耻。',
          '',
          '## 我们为什么停不下来',
          '',
          '我们很少承认，自己拼命往前跑，不全是因为热爱。',
          '',
          '更多时候，是因为害怕。怕一停下来，就证明自己真的不够好；怕别人都在往前，只有你站在原地；怕那个“万一我不够努力，就不值得被爱”的念头，变成真的。',
          '',
          '所以“自律”成了最体面的借口。它让疲惫看起来像上进，让恐惧看起来像计划。',
          '',
          '可你有没有发现，真正让你累的，从来不是事情本身，而是你一边做，一边在心里给自己打分。',
          '',
          '## 努力和自证，是两件事',
          '',
          '努力是：这件事我想做好，所以我愿意花时间。',
          '',
          '自证是：我必须做好，否则我就没有价值。',
          '',
          '前者有终点，后者没有。因为“证明自己”这件事，永远可以再多证明一次。你做完这个项目，还有下一个；你瘦了五斤，还有马甲线；你月入两万，还有人在月入十万。',
          '',
          '这就是为什么，你越努力，越不敢停。',
          '',
          '> 我们学会了如何更努力，却没人教我们如何收工。',
          '',
          '## 那个最早下班的人',
          '',
          '我以前的同事小周，是部门里唯一一个准点走的人。',
          '',
          '刚开始大家都不太习惯。有人说他不合群，有人说他“没有事业心”。他听见了，也不解释，第二天照样六点零五拎包走人。',
          '',
          '两年后，他考下了一个很难的证，跳去了更好的平台。临走前我们一起吃饭，我问他：你当时不怕吗？',
          '',
          '他说：怕啊。但我更怕十年以后，我还在用加班证明自己很努力。',
          '',
          '那天我才意识到，真正把人拉开差距的，不是谁更能熬，而是谁更早想清楚：我在为结果努力，还是在为评价卖命。',
          '',
          '## 今天，允许自己只做一件小事',
          '',
          '如果你也在这条跑步机上，我想给你一个很小的建议：',
          '',
          '今天晚上，给自己留出十分钟，什么都不做。不刷手机，不听播客，不复盘今天。就坐着，或者发会儿呆。',
          '',
          '你可能会不习惯，会觉得自己在浪费时间。那没关系，你就看着这个“不习惯”，看看它从哪儿来。',
          '',
          '休息不是奖励，是你本来就有的权利。',
          '',
          '> 不是你不自律，是你太久没被允许停下来。',
          '',
          '今天，允许一次。'
        ].join('\n')
      }]
    },
    snapshots: [],
    ui: { step: 1 }
  };
};
