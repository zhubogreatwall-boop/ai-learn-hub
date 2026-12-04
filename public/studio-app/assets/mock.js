/* 文案 Studio — local demo generator (no network) */
WS.mock = (function () {
  const short = (s, n) => WS.text.short(s, n);

  function core(text) {
    const t = String(text || '').replace(/\s+/g, ' ').trim();
    if (!t) return '这件事';
    const first = t.split(/[。！？!?\n]/)[0] || t;
    return short(first.replace(/[，,、；;：:]+$/, ''), 34);
  }

  function pick(arr, seed) {
    if (!arr.length) return '';
    return arr[Math.abs(seed) % arr.length];
  }

  function rand(n) {
    return Math.floor(Math.random() * Math.max(1, n));
  }

  function themeOf(text) {
    const t = String(text || '');
    if (/累|焦虑|内耗|躺平|休息|努力|疲惫| burnout/i.test(t)) return '疲惫';
    if (/工作|职场|老板|加班|离职|同事|绩效|升职/.test(t)) return '职场';
    if (/爱|关系|婚姻|父母|孩子|朋友|分手|亲密/.test(t)) return '关系';
    if (/钱|消费|买房|存钱|工资|穷|财富/.test(t)) return '金钱';
    if (/成长|学习|读书|自律|改变|坚持|目标/.test(t)) return '成长';
    return '通用';
  }

  const SCENES = {
    疲惫: [
      '凌晨一点，你合上电脑，房间里只剩下空调的声音。今天开了很多会，回了很多消息，可躺到床上，你冒出来的第一句话是：今天好像什么都没做成。',
      '周末的下午，你本来打算休息，却在沙发上刷了两个小时“如何高效利用时间”。越刷越累，越累越不敢停。'
    ],
    职场: [
      '周五晚上九点，办公室里只剩下你和保洁阿姨。你盯着屏幕上那份改到第七版的方案，忽然想不起来第一版长什么样。',
      '你在电梯里遇到同事，他问你最近怎么样。你说挺好的，就是有点忙。说完你们俩都笑了一下，笑得都挺熟练。'
    ],
    关系: [
      '你在对话框里打了很多字，又一个个删掉，最后发出去的是：没事，你忙吧。',
      '饭桌上，父母问你最近过得怎么样。你夹了一筷子菜，说挺好的。其实你想说的是：我有点撑不住了。'
    ],
    金钱: [
      '你算了一笔账，发现这个月又没存下钱。可你记得自己好像什么都没买，只是每天都很累。',
      '凌晨的购物车里躺着三样东西。你告诉自己，下单是为了让自己开心一点。'
    ],
    成长: [
      '你收藏了很多课程，报了很多训练营，笔记本写了半本。可回过头看，真正改变你的，好像没有几件。',
      '年初写下的目标还贴在墙上。现在已经是十一月，你不太敢抬头看它。'
    ],
    通用: [
      '你有没有过这样的时刻：明明已经很累，却还是不敢停下来。',
      '那天你像往常一样把事情做完，回到家，忽然觉得哪里不太对，又说不上来。'
    ]
  };

  const ACTIONS = {
    疲惫: '给自己留出十分钟，什么都不做。不刷手机，不听播客，不复盘今天。',
    职场: '今天准点走一次，不带电脑。哪怕只是在楼下多站五分钟。',
    关系: '把一句“我没事”，换成“我有点累，想跟你说说话”。',
    金钱: '关掉购物车，写下你真正想买的那件东西，以及为什么。',
    成长: '把今天的三个目标划掉两个，只留一个。',
    通用: '给这件事设一个十分钟的截止时间，到点就停。'
  };

  const CLOSERS = {
    木子: '你不用一下子做到。先允许自己慢一点。',
    罗振宇: '时间会站在那些能长期做下去的人这边，而不是站在最着急的人那边。',
    鲁迅: '我向来不惮以这样的心思揣度自己：所谓上进，有时只是恐惧穿得体面了些。',
    王小波: '当然，以上只是我的偏见。你要是不同意，就当我没说。',
    罗翔: '我们决定不了风往哪边吹，但可以决定帆怎么升。'
  };

  /* ---------------- thesis ---------------- */
  const THESIS = {
    反常识: [
      { tag: '半对半错', text: P => `「${P}」这句话，可能只说对了一半。`, note: '先认同再拆掉，读者不会立刻竖起防御。' },
      { tag: '重新定义', text: P => `真正的问题不是「${P}」，而是我们把这句话当成了唯一答案。`, note: '把口号还原成一个选择，讨论空间就打开了。' },
      { tag: '因果倒置', text: P => `不是「${P}」让人变好，是那些已经变好的人，更愿意相信这句话。`, note: '倒转因果，能制造一次小小的认知失重。' },
      { tag: '代价视角', text: P => `越相信「${P}」的人，往往越容易被它困住。`, note: '从收益转向代价，观点立刻有了锋芒。' },
      { tag: '追问前提', text: P => `如果有人劝你「${P}」，先别急着点头，问他一句：代价是什么？`, note: '把读者从接受者变成提问者。' }
    ],
    反焦虑: [
      { tag: '卸下审判', text: P => `你不需要做到「${P}」，你只需要不再用它来审判自己。`, note: '把“做到”改成“允许”，情绪会先松一寸。' },
      { tag: '重新定义', text: P => `「${P}」不是一场考试，而是一种状态。`, note: '拆掉及格线，读者才敢继续往下看。' },
      { tag: '指出真凶', text: P => `让你累的不是「${P}」，是你一边做，一边觉得自己不够。`, note: '把矛头从事情转向自我攻击，更接近真实体验。' },
      { tag: '降低门槛', text: P => `「${P}」可以是真的，但你不必今天就做到。`, note: '给读者一个可以立刻喘口气的台阶。' },
      { tag: '允许后退', text: P => `允许自己把「${P}」做得慢一点，这不是放弃，是续航。`, note: '把“慢”重新解释成一种能力。' }
    ],
    工具理性: [
      { tag: '拆解问题', text: P => `把「${P}」拆开看，它其实是三个问题：成本、边界、顺序。`, note: '把一个情绪问题拆成可操作的三个格子。' },
      { tag: '流程替代意志', text: P => `「${P}」不靠意志力，靠流程：把决定提前，把执行变笨。`, note: '把“我不够努力”改写成“流程没设计好”。' },
      { tag: '最小动作', text: P => `如果「${P}」值得做，就给它一个时间、一个地点、一个最小动作。`, note: '让观点落到今天就能执行的一步。' },
      { tag: '敌人是模糊', text: P => `「${P}」的敌人不是懒，是模糊。`, note: '给读者一个更准确的敌人，他才会有掌控感。' },
      { tag: '先算成本', text: P => `先算「${P}」要花多少时间，再问它值不值得。`, note: '用成本视角替代道德判断，读者会冷静下来。' }
    ],
    故事: [
      { tag: '时间回望', text: P => `三年前我信了「${P}」，三年后我才知道，它救不了一个不肯休息的人。`, note: '用时间差制造“我后来才懂”的可信度。' },
      { tag: '具体场景', text: P => `那天在地铁上，我第一次觉得「${P}」这句话有点残忍。`, note: '把观点放进一个具体场景，读者会自己代入。' },
      { tag: '反例人物', text: P => `我见过最相信「${P}」的人，最后在一个凌晨把电脑合上了。`, note: '用一个具体的人，替读者说出不敢说的话。' },
      { tag: '细节记忆', text: P => `关于「${P}」，我记得的不是道理，是一个凌晨三点的背影。`, note: '用细节替代结论，情绪会更真实。' },
      { tag: '代价叙事', text: P => `如果早一点有人告诉我「${P}」的背面，我可能会少走两年弯路。`, note: '把“经验”包装成“代价”，故事就有了重量。' }
    ]
  };

  function thesis(state) {
    const P = core(state.idea.text);
    const type = state.idea.type || '反常识';
    const bank = THESIS[type] || THESIS['反常识'];
    const start = rand(bank.length);
    const out = [];
    for (let i = 0; i < 3; i++) {
      const item = bank[(start + i) % bank.length];
      out.push({ tag: item.tag, text: item.text(P), note: item.note });
    }
    return { candidates: out };
  }

  /* ---------------- quotes ---------------- */
  const QUOTES = {
    对仗: [
      P => `不是「${P}」太难，是我们太急。`,
      P => `不是你不自律，是你太久没被允许停下来。`,
      P => `我们缺的不是方法，是一个允许自己慢下来的理由。`
    ],
    反问: [
      P => `如果「${P}」真的那么重要，你为什么不敢停下来？`,
      P => `你拼命证明自己，到底是想让谁看见？`,
      P => `如果连休息都要打卡，我们到底在向谁证明？`
    ],
    数字: [
      P => `「${P}」这件事，90% 的力气花在承认上，只有 10% 才花在做上。`,
      P => `一天 24 小时，你留给自己发呆的时间，是 0。`,
      P => `你花了 100 分力气，去证明一个 60 分就够了的自己。`
    ],
    比喻: [
      P => `「${P}」像一双不合脚的鞋：你走得越远，越不肯承认它磨脚。`,
      P => `你把自己当成一台需要保养的机器，却只在坏掉的时候才想起它。`,
      P => `「${P}」像一件湿透的外套，穿着冷，脱下来又怕别人看见。`
    ],
    转折: [
      P => `我们学会了「${P}」，却没人教我们什么时候可以不做。`,
      P => `我们学会了如何更努力，却没人教我们如何收工。`,
      P => `道理都对，可没有一个人告诉你：做不到的时候，该怎么办。`
    ]
  };

  function quotes(state) {
    const P = core(state.idea.text);
    const patterns = ['对仗', '反问', '数字', '比喻', '转折'];
    return {
      quotes: patterns.map(pattern => {
        const bank = QUOTES[pattern];
        return { pattern, text: pick(bank, rand(bank.length))(P) };
      })
    };
  }

  /* ---------------- outline ---------------- */
  const GENRE_PLAN = {
    议论文: [
      { title: '先说一个不体面的真相', task: '钩子', ratio: .16, hint: '用一个具体场景开场，先让读者看见自己，再给判断。' },
      { title: '我们为什么会相信这句话', task: '共鸣', ratio: .22, hint: '写出三种最常见的自我解释，让读者点头。' },
      { title: '问题不在你以为的地方', task: '转折', ratio: .24, hint: '指出真正的机制，最好能一句话说清。' },
      { title: '一个具体的例子', task: '例证', ratio: .22, hint: '用一个人、一件事，把道理落到地上。' },
      { title: '所以，今天可以做什么', task: '收束', ratio: .16, hint: '给一个当天能完成的小动作，收在金句上。' }
    ],
    清单体: [
      { title: '先说结论', task: '钩子', ratio: .14, hint: '一句话给出反常识结论，别铺垫。' },
      { title: '先承认成本', task: '共鸣', ratio: .2, hint: '把隐形成本摆到桌面上。' },
      { title: '把标准降下来', task: '转折', ratio: .24, hint: '给一个可以立刻执行的新标准。' },
      { title: '给自己留退路', task: '例证', ratio: .24, hint: '用例子说明“留退路”不是放弃。' },
      { title: '最后一句', task: '收束', ratio: .18, hint: '用一句短话收住，适合被截图。' }
    ],
    故事体: [
      { title: '那个晚上', task: '钩子', ratio: .18, hint: '从一个具体的夜晚或场景切入，别急着解释。' },
      { title: '我以为问题出在自己身上', task: '共鸣', ratio: .22, hint: '写出主角的自我怀疑，让读者认领。' },
      { title: '转折发生在一句话之后', task: '转折', ratio: .24, hint: '用一个具体的人或一句话，完成认知翻转。' },
      { title: '后来我才明白', task: '例证', ratio: .2, hint: '补一个更晚发生的小事，验证转变。' },
      { title: '如果你也在这里', task: '收束', ratio: .16, hint: '把镜头转向读者，留一句轻的。' }
    ],
    短视频体: [
      { title: '前 3 秒：先扎一下', task: '钩子', ratio: .14, hint: '第一句必须让人停住，别自我介绍。' },
      { title: '第 5 秒：说出反常识', task: '共鸣', ratio: .2, hint: '一句话推翻常识，给观众一个“啊？”' },
      { title: '第 15 秒：给一个例子', task: '转折', ratio: .24, hint: '用一个具体的人或场景，别讲抽象道理。' },
      { title: '第 25 秒：反转', task: '例证', ratio: .26, hint: '把前面的判断再翻一次，制造记忆点。' },
      { title: '最后 5 秒：留一句能被记住的话', task: '收束', ratio: .16, hint: '短、狠、可复述，最好能当字幕。' }
    ]
  };

  const STYLE_HINTS = {
    木子: ['用第二人称，开头轻一点，别急着下判断。', '先共情，再指出问题；句子要短。', '转折用一句短句完成，不要堆形容词。', '讲一个你身边的人，不要完美。', '收在一个今天就能做到的小动作上。'],
    罗振宇: ['先抛一个反直觉的概念，给读者“原来如此”。', '用时间尺度制造紧迫感。', '做一次概念区分，让逻辑前进一格。', '用一个可验证的商业或历史案例。', '给一句可以被转发的判断。'],
    鲁迅: ['冷眼写一个细节，少用形容词。', '写出“看客”的目光。', '用反讽完成转折，不要喊。', '举一个旧事，点到为止。', '结尾收得冷一点，留白。'],
    王小波: ['自嘲开场，把姿态放低。', '用逻辑推演拆解常识。', '举一个荒诞但真实的例子。', '承认自己的局限。', '落点轻一点，别喊口号。'],
    罗翔: ['从一个设问开始。', '区分两个容易混淆的概念。', '用常识和边界感推进。', '举一个普通人的例子，保持谦抑。', '结尾不下判决，留一个反问。']
  };

  function outline(state) {
    const genre = state.genre.value || '议论文';
    const style = state.style.value || '木子';
    const plan = GENRE_PLAN[genre] || GENRE_PLAN['议论文'];
    const total = (WS.GENRES.find(g => g.id === genre) || {}).words || 1000;
    const hints = STYLE_HINTS[style] || STYLE_HINTS['木子'];
    const P = core(state.idea.text);
    const sections = plan.map((s, i) => ({
      title: s.title,
      task: s.task,
      words: Math.round(total * s.ratio / 10) * 10,
      key: i === 0 ? `${s.hint} 主题句可以用：「${P}」。` : `${s.hint} ${hints[i] || ''}`
    }));
    return { sections };
  }

  /* ---------------- examples ---------------- */
  function examples(state) {
    const P = core(state.idea.text);
    const ol = WS.get.outline(state);
    const n = (ol && ol.sections.length) || 5;
    const seg = i => `第 ${Math.min(i, n)} 段`;
    return {
      items: [
        {
          kind: '个人经历',
          text: `你第一次因为「${P}」感到心虚的那个瞬间`,
          use: `${seg(2)} · 做共鸣锚点，具体到时间、地点、动作`
        },
        {
          kind: '社会观察',
          text: `身边那个最相信「${P}」的人，后来怎么样了`,
          use: `${seg(3)} · 把私人感受推到公共经验`
        },
        {
          kind: '反例',
          text: `一个把「${P}」做到极致、却并不快乐的人`,
          use: `${seg(Math.min(4, n - 1))} · 制造认知冲突，让观点转弯`
        },
        {
          kind: '数据',
          text: `一组能说明「${P}」代价的数字（务必核实来源）`,
          use: `${seg(3)} · 做旁证；找不到来源就删掉，别编`
        },
        {
          kind: '历史典故',
          text: `一个和「${P}」有关、但很少被这样解读的旧故事`,
          use: `${seg(Math.min(4, n - 1))} · 做一次轻量的文化类比`
        }
      ]
    };
  }

  /* ---------------- draft ---------------- */
  function draftTitle(P) {
    const clean = String(P || '').replace(/[。！？!?；;\s]+$/, '');
    if (clean.length >= 6 && clean.length <= 26) return clean;
    const bank = [
      `关于「${short(P, 16)}」，我想说点不一样的`,
      `别急着「${short(P, 12)}」`,
      `${short(P, 18)}：一个不太体面的真相`
    ];
    return pick(bank, rand(bank.length));
  }

  function quoteBlock(q) {
    return q ? `> ${q.text}` : '';
  }

  function composeEssay(state, P, S, secs, selQuotes, selExamples) {
    const style = state.style.value || '木子';
    const theme = themeOf(state.idea.text);
    const out = [];
    secs.forEach((sec, i) => {
      out.push(`## ${sec.title}`);
      const paras = [];
      if (sec.task === '钩子') {
        paras.push(pick(SCENES[theme], rand(2)));
        paras.push(`这就是「${P}」最常出现的时候——不是在你失败的时候，而是在你明明已经很努力的时候。`);
        paras.push('我们先不急着讲道理。');
      } else if (sec.task === '共鸣') {
        paras.push(`我们太熟悉「${P}」这样的说法了。它听起来像提醒，实际上更像一句判决。`);
        paras.push('你开始回忆自己哪里做得不够：是不是不够自律，是不是不够聪明，是不是又浪费了一天。');
        paras.push('可真正让你累的，从来不是事情本身，而是你一边做，一边在心里给自己打分。');
      } else if (sec.task === '转折') {
        paras.push('但问题可能不在你以为的地方。');
        paras.push(S);
        paras.push('这句话不是在替你开脱。它只是提醒你：把“想要”和“必须”分开，很多紧绷会自己松下来。');
        const q = selQuotes[0];
        if (q) paras.push(quoteBlock(q));
      } else if (sec.task === '例证') {
        const ex = selExamples[0];
        if (ex && ex.kind === '历史典故') {
          paras.push('我想起一个很旧的例子。古人讲“急流勇退”，我们总把它理解成消极。可换个角度看，能在最好的时候收手，恰恰是一种极难的能力。');
        } else if (ex && ex.kind === '数据') {
          paras.push('数字当然重要，但比数字更值得看的，是数字背后那些没有被记录的时刻：通勤、等待、反复修改，还有深夜突然醒来的那几分钟。');
        } else {
          paras.push('我见过一个把这件事做到极致的人。他的日程排到分钟，周末也在上课。去年他升了职，却在体检报告出来的那天，坐在医院走廊里给我打电话，说：我好像不知道自己在忙什么。');
        }
        paras.push('他不是不努力。他只是太久没有问过自己：这一切是为了什么。');
        if (selExamples[1]) {
          paras.push(`这让我想到另一种更常见的处境：${selExamples[1].text}。我们总以为答案在更努力里，其实答案常常在停下来之后。`);
        }
      } else {
        const q = selQuotes[0];
        if (q) paras.push(quoteBlock(q));
        paras.push(`如果你也有一点被说中，今天可以只做一件很小的事：${ACTIONS[theme]}`);
        paras.push('不用告诉任何人，也不用发朋友圈。就你自己知道。');
        paras.push(CLOSERS[style] || CLOSERS['木子']);
        const q2 = selQuotes[1];
        if (q2) paras.push(quoteBlock(q2));
        paras.push('今天，先把这一件事做完。');
      }
      out.push(paras.filter(Boolean).join('\n\n'));
    });
    return out.join('\n\n');
  }

  function composeList(state, P, S, secs, selQuotes) {
    const theme = themeOf(state.idea.text);
    const style = state.style.value || '木子';
    const out = [];
    const points = [
      '你以为的问题，往往不是真的问题。',
      '把标准从 100 分降到 60 分，先让事情发生。',
      '给这件事设一个结束时间，到点就停。',
      '把“我应该”换成“我选择”。',
      '允许自己今天只完成最小的一步。'
    ];
    secs.forEach((sec, i) => {
      out.push(`## ${sec.title}`);
      let paras = [];
      if (sec.task === '钩子') {
        paras = [
          `如果只能记住一句话，那就是：${S}`,
          `关于「${P}」，我们不缺道理，缺的是把它落到今天的能力。`
        ];
      } else if (sec.task === '收束') {
        paras = [
          selQuotes[0] ? quoteBlock(selQuotes[0]) : '',
          CLOSERS[style] || CLOSERS['木子'],
          '今天，先做一条就够了。'
        ];
      } else {
        paras = [
          `**${points[(i - 1) % points.length]}**`,
          `这件事和「${P}」的关系在于：它不是让你更用力，而是让你把力气用对地方。${ACTIONS[theme]}`,
          '很多人卡在这里，不是因为不知道，而是因为知道得太多，却没有一个今天就能执行的动作。',
          '先做一个很小的实验，做完之后，再决定要不要继续。你不需要一次把人生整理好。'
        ];
      }
      out.push(paras.filter(Boolean).join('\n\n'));
    });
    return out.join('\n\n');
  }

  function composeStory(state, P, S, secs, selQuotes) {
    const theme = themeOf(state.idea.text);
    const style = state.style.value || '木子';
    const out = [];
    secs.forEach((sec, i) => {
      out.push(`## ${sec.title}`);
      let paras = [];
      if (i === 0) {
        paras = [
          pick(SCENES[theme], rand(2)),
          `那时候我还没意识到，这就是「${P}」在我身上发生的样子。`
        ];
      } else if (i === secs.length - 1) {
        paras = [
          selQuotes[0] ? quoteBlock(selQuotes[0]) : '',
          `如果你也在这条路上，我想说的不是“加油”。`,
          CLOSERS[style] || CLOSERS['木子'],
          '今天，允许自己先停一下。'
        ];
      } else if (sec.task === '转折') {
        paras = [
          '转折发生在一个很普通的晚上。',
          '一个朋友听完我的抱怨，只问了一句：你有没有想过，你不是做不到，你只是太久没有休息了？',
          '我当时有点生气。后来想想，他说得对。'
        ];
      } else if (sec.task === '例证') {
        paras = [
          '后来我换了一种活法。不是辞职，也不是去旅行，只是每天给自己留出二十分钟，什么都不做。',
          '刚开始很不习惯。手会下意识去摸手机，脑子里会自动列出待办清单。我就坐着，看着这些念头来来去去。',
          '一个月后，我并没有变得更厉害。但我开始睡得着了。'
        ];
      } else {
        paras = [
          `我一直在想「${P}」这件事。`,
          '想得越久，越觉得问题不在于我够不够努力，而在于我从来没有被允许停下来。',
          '我们被教会了如何往前跑，却没人教我们怎么收工。'
        ];
      }
      out.push(paras.filter(Boolean).join('\n\n'));
    });
    return out.join('\n\n');
  }

  function composeShort(state, P, S, secs, selQuotes) {
    const theme = themeOf(state.idea.text);
    const style = state.style.value || '木子';
    const out = [];
    secs.forEach((sec, i) => {
      out.push(`## ${sec.title}`);
      let lines = [];
      if (i === 0) {
        lines = [
          '你有没有发现：你越努力，越不敢停？',
          '（停 1 秒）'
        ];
      } else if (i === 1) {
        lines = [
          '不是因为你不够自律。',
          `是因为你一直相信「${P}」。`
        ];
      } else if (i === 2) {
        lines = [
          '我认识一个人，日程排到分钟。',
          '去年他升了职，却在体检报告出来那天，坐在医院走廊里发呆。',
          '他说：我好像不知道自己在忙什么。'
        ];
      } else if (i === 3) {
        lines = [
          '你看，问题从来不是“不够努力”。',
          `是我们把「${P}」，当成了唯一的价值证明。`
        ];
      } else {
        lines = [
          selQuotes[0] ? selQuotes[0].text : '你不是不自律，你只是太久没被允许停下来。',
          `今天，${ACTIONS[theme]}`,
          style === '木子' ? '天不会塌的。' : (CLOSERS[style] || '天不会塌的。')
        ];
      }
      out.push(lines.join('\n\n'));
    });
    return out.join('\n\n');
  }

  function draft(state) {
    const P = core(state.idea.text);
    const th = WS.get.thesis(state);
    const S = (th && th.text) || P;
    const genre = state.genre.value || '议论文';
    const ol = WS.get.outline(state);
    const secs = (ol && ol.sections) || [];
    if (!secs.length) throw new Error('还没有结构，先生成大纲');
    const selQuotes = WS.get.quotes(state);
    const selExamples = WS.get.examples(state);
    let body = '';
    if (genre === '清单体') body = composeList(state, P, S, secs, selQuotes);
    else if (genre === '故事体') body = composeStory(state, P, S, secs, selQuotes);
    else if (genre === '短视频体') body = composeShort(state, P, S, secs, selQuotes);
    else body = composeEssay(state, P, S, secs, selQuotes, selExamples);
    return { title: draftTitle(P), body };
  }

  return { thesis, quotes, outline, examples, draft, core, themeOf };
})();
