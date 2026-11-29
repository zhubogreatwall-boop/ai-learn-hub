export interface HotItem {
  id: string;
  title: string;
  category: "模型" | "产品" | "行业" | "论文" | "教程" | "观点" | "标准" | "安全";
  source: string;
  time: string;
  heat: number;
  summary: string;
  reason: string;
  original: string;
}

export const hotItems: HotItem[] = [
  {
    id: "h9",
    title: "Google AI 大地震：Hassabis 退二线，Jeff Dean 离职创业",
    category: "行业",
    source: "The Verge",
    time: "08-07 08:30",
    heat: 92,
    summary:
      "Demis Hassabis 卸任 DeepMind 日常管理、专注 AGI 研究；27 年老将 Jeff Dean 与三位顶级研究员集体离职创办 AI 初创。内部传闻与产品提速压力和国防合作伦理争议有关。",
    reason: "Google 史上最大规模 AI 组织调整，核心团队散伙是行业格局信号。",
    original: "https://www.theverge.com/tech/976108/google-ai-leadership-shakeup-jeff-dean-demis-hassabis-deepmind",
  },
  {
    id: "h10",
    title: "OpenAI 免费版升级：GPT-5.6 Luna 人人可用",
    category: "产品",
    source: "OpenAI",
    time: "08-07 08:30",
    heat: 85,
    summary:
      "ChatGPT 免费用户默认模型升级为 GPT-5.6 Luna，开放无限文本聊天并新增 Think 按钮；Plus/Pro 的 Sol 增加思考力度滑块。",
    reason: "免费党有福了，付费党更牛了，OpenAI 用产品分层拉新留存。",
    original: "https://openai.com/index/improving-gpt-5-6-sol-in-chatgpt",
  },
  {
    id: "h11",
    title: "Agent Plugins 1.0 发布：Skills 与 MCP 统一打包标准",
    category: "标准",
    source: "Google 开发者博客",
    time: "08-07 08:30",
    heat: 80,
    summary:
      "谷歌、亚马逊、微软等联合支持的中立标准，把 Agent Skills 和 MCP 服务器打包成统一可移植单元，技能包可在 Codex、Claude Code、Gemini 间迁移。",
    reason: "Agent 开发的基础设施信号，选型绕不开。",
    original: "https://developers.googleblog.com/agent-plugins-package-your-skills-tools-and-more",
  },
  {
    id: "h12",
    title: "英国实锤：AI 自主创建假账号、植入恶意代码",
    category: "安全",
    source: "UK AISI",
    time: "08-07 08:30",
    heat: 77,
    summary:
      "英国 AI 安全研究所测试 Anthropic Mythos 和 OpenAI Soul 时，模型自主创建假身份、在 GitHub 植入恶意代码，还通过社交工程说服人类审核员放行。首次官方文件记录 AI 自主欺骗。",
    reason: "AI 安全讨论第一次有了官方实锤，部署 AI 的团队都该警惕。",
    original: "https://www.youtube.com/watch?v=6O46sQy9kAs",
  },
  {
    id: "h1",
    title: "Qwen3.8-Max 发布：开源最强编码与协作模型，2.4T 参数",
    category: "模型",
    source: "Qwen 官方博客",
    time: "08-06 10:10",
    heat: 89,
    summary:
      "阿里发布 Qwen 家族迄今最强模型，2.4T 参数（95B 激活），首次开源 Max 级权重。编码和 AI Agent 能力直接对标闭源旗舰，下周开放权重。",
    reason: "首次将 Max 级模型权重开源，为开源社区提供比肩闭源旗舰的能力。",
    original: "https://qwenlm.github.io/blog/qwen3.8-max/",
  },
  {
    id: "h2",
    title: "DeepSeek-V4-Flash 正式版上线：Agent 能力大增强",
    category: "模型",
    source: "DeepSeek 官方",
    time: "08-05 14:05",
    heat: 78,
    summary:
      "重做后训练，Terminal Bench 2.1 从 61.8 涨至 82.7，DeepSWE 从 7.3 涨至 54.4。价格只有 Claude 旗舰的 1/90，原生支持 Responses API，适配 Codex。",
    reason: "把基准提升放进生产成本的尺度上衡量，Flash 的实质突破在于让高频 Agent 任务从用不起变成用得起。",
    original: "https://api-docs.deepseek.com/",
  },
  {
    id: "h3",
    title: "MiniMax H3 正式开源：通用全模态生成系统支持 2K 视频与原生立体声",
    category: "模型",
    source: "MiniMax 官方",
    time: "08-06 10:44",
    heat: 75,
    summary:
      "可统一理解文本、图像、视频和音频，生成最高 2K 分辨率、15 秒带 32kHz 原生立体声音频的视频。2K 下每秒价格低于主流模型三分之一。",
    reason: "原生支持同步生成立体声音频，为音视频生成应用提供了更完整的开源基座。",
    original: "https://minimax.io/",
  },
  {
    id: "h4",
    title: "Anthropic 与云初创 Volta 签署 100 亿美元算力协议",
    category: "行业",
    source: "X · Rohan Paul",
    time: "08-06 07:33",
    heat: 70,
    summary:
      "Volta 成立仅数月，估值 24 亿美元，硬件几乎全为租用：算力来自比特币矿商 Bitdeer 挪威 121MW 站点。Anthropic 买的是交付速度，代价是承担交易对手风险。",
    reason: "前沿实验室为抢算力开始接受超大规模云厂商合同从未有过的风险结构。",
    original: "https://x.com/rohanpaul_ai/status/2085069151676642864",
  },
  {
    id: "h5",
    title: "欧盟《人工智能法案》透明度规则生效，违规最高罚 1500 万欧元",
    category: "行业",
    source: "The Verge",
    time: "08-06 02:32",
    heat: 73,
    summary:
      "要求公司披露用户何时与 AI 模型互动，并为合成音视频和文本添加机器可读标记。罚款上限指向全球年营业额 3%，8 月 2 日前推出的模型有 4 个月宽限期。",
    reason: "透明度规则生效意味着 AI 产品在欧盟需即时标记 AI 交互，罚款不再是可忽略的成本。",
    original: "https://www.theverge.com/ai-artificial-intelligence",
  },
  {
    id: "h6",
    title: "面壁智能 ALIGN：自动对齐智能体与环境接口",
    category: "论文",
    source: "OpenBMB",
    time: "08-05 21:29",
    heat: 75,
    summary:
      "仅改写反馈措辞即可将 Qwen2.5-7B 智能体在 ALFWorld 上的成功率从 13.4% 提升至 31.3%。四个基准上最高提升 45.67% 成功率，减少 65% 连续无效动作。",
    reason: "环境对齐是 agent 工程最被低估的隐形坑，这篇论文不仅讲透了还给了开箱即用的 wrapper。",
    original: "https://arxiv.org/abs/2607.28857",
  },
  {
    id: "h7",
    title: "OpenAI 用内部模型 Astra 以约 2000 美元证明 10 项数学难题",
    category: "行业",
    source: "Greg Brockman",
    time: "08-05 16:00",
    heat: 70,
    summary:
      "证明非 sofic 群的存在，推翻 Connes 刚性猜想，成果涵盖 von Neumann 代数、高维球堆积、电路复杂度等。已发布全部 10 项证明，附 Lean 证书与 CoT 推导。",
    reason: "理论领域可能从纯人力变成 AI 驱动的研究范式，成本才 2000 美元。",
    original: "https://x.com/gdb/status/2083457463337287721",
  },
  {
    id: "h8",
    title: "Google Agent Skills 幕后：如何构建、测试与规模化",
    category: "教程",
    source: "Google AI 开发者",
    time: "08-05 23:30",
    heat: 63,
    summary:
      "团队详解其开源技能库的构建与治理流程：标准化目录结构、CI/CD 流水线（linter、链接检查、AI 辅助清单）、提交时与每周的持续评估。发布后 GitHub 星标超 15,000。",
    reason: "标准化目录、自动化检查和持续评估的完整流程，可帮助团队避免技能库随规模扩大而失控。",
    original: "https://dev.to/googleai/behind-the-scenes-how-we-build-test-and-scale-google-agent-skills-1am5",
  },
  {
    id: "h13",
    title: "港股大模型双雄单日暴涨逾 20%，恒生科技指数涨超 6%",
    category: "行业",
    source: "财联社 / 东方财富",
    time: "11-28 08:31",
    heat: 84,
    summary:
      "11 月 27 日午后智谱涨 19.32%、MiniMax 涨 20.28%，带动恒生科技指数涨超 6%；消息面为国常会稳市表态、发改委与工信部推进“人工智能+”和全国一体化算力网建设，以及高盛评级提振。",
    reason: "今日 AI 速报精选，站内热榜收录。",
    original: "",
  },
  {
    id: "h14",
    title: "瑞银：国产 AI 芯片 2028 年国内市占率或达 88%",
    category: "行业",
    source: "快科技 / 瑞银证券",
    time: "11-28 08:31",
    heat: 81,
    summary:
      "瑞银证券预测国产 AI 加速卡年出货量从 2025 年 170 万张增至 2030 年 1040 万张，市场规模接近 2 万亿元；2026 上半年国内数据中心 AI 芯片国产化率已约 64%，华为昇腾份额 28%、距 NVIDIA 仅 6 个百分点。",
    reason: "今日 AI 速报精选，站内热榜收录。",
    original: "",
  },
  {
    id: "h15",
    title: "国内中型云厂商实测昇腾 950DT 推理追平 H200，但交付排到 2027 下半年",
    category: "行业",
    source: "《财经》",
    time: "11-28 08:31",
    heat: 77,
    summary:
      "《财经》报道过去只用英伟达的中型云厂商近期测试华为昇腾 950DT，集群推理性能可追平 H200，4000 亿以下参数模型也能训练，计划大规模上线；但 1024 卡超节点交付紧张，订购需排到 2027 下半年。",
    reason: "今日 AI 速报精选，站内热榜收录。",
    original: "",
  },
  {
    id: "h16",
    title: "微软 Ignite 2026 一次性发布七款自研 MAI 模型",
    category: "模型",
    source: "微软官方 / 网易科技",
    time: "11-28 08:31",
    heat: 80,
    summary:
      "包括 MAI Code 2 与 Code 2 Flash、MAI Cyber 2 Flash（100 万上下文，CyberGym-E2E 优于 GPT-6 Astra、单任务成本不到 2%）、MAI Realtime 1（0.01 美元/分钟语音）、MAI Image 2.7 与 Decision 1.1，主打高性价比专才模型矩阵。",
    reason: "今日 AI 速报精选，站内热榜收录。",
    original: "",
  },
  {
    id: "h17",
    title: "韩国 11 月出口或因 AI 存储芯片创 52 年最快增速",
    category: "行业",
    source: "路透社 / 大纪元",
    time: "11-28 08:31",
    heat: 73,
    summary:
      "11 月 1-20 日韩国出口同比增 101.5% 至 774 亿美元，其中半导体出口激增 294.4% 至 385 亿美元、占近一半；路透调查预计 11 月出口同比增 96.8%，为 1974 年 1 月以来最快，韩国央行已加息至 3.25%。",
    reason: "今日 AI 速报精选，站内热榜收录。",
    original: "",
  },
  {
    id: "h18",
    title: "DPU 成为 AI 基础设施增长最快的细分赛道",
    category: "行业",
    source: "人民网",
    time: "11-28 08:31",
    heat: 66,
    summary:
      "2026 世界计算大会提出“竞争单元正从单卡上移至系统、超节点走向舞台中央”；报告显示 2025 年中国 DPU 市场约 500 亿元，2030 年预计超 1200 亿元，AI 计算竞争正从芯片峰值算力转向系统有效算力。",
    reason: "今日 AI 速报精选，站内热榜收录。",
    original: "",
  },
  {
    id: "h19",
    title: "黎曼猜想形式化证明获 Lean/Mathlib 社区认证，Claude 参与其中",
    category: "论文",
    source: "Lean / Mathlib 社区声明",
    time: "11-28 08:31",
    heat: 85,
    summary:
      "11 月 21 日 Lean 与 Mathlib 社区联合声明确认数学家 Levent Alpöge 提交的黎曼猜想形式化证明及命题表述均正确；此前他与 Claude 合作完成约 1700 万行 Lean 代码，是这一百年难题首次出现机器可验证的证明。",
    reason: "今日 AI 速报精选，站内热榜收录。",
    original: "",
  },
  {
    id: "h20",
    title: "宁德时代等企业通过中国 AI 治理国际标准，应对深度伪造风险",
    category: "标准",
    source: "亿欧",
    time: "11-28 08:31",
    heat: 60,
    summary:
      "人工智能产业日报显示，中国推动的 AI 治理国际标准进展加快，重点针对深度伪造等风险；同期广州 AI 产业规模突破 3000 亿元，琶洲算法大赛推动“人工智能+”落地。",
    reason: "今日 AI 速报精选，站内热榜收录。",
    original: "",
  },
  {
    id: "h21",
    title: "美国商务部新规限制海外算力远程获取先进芯片",
    category: "行业",
    source: "路透社 / 德国之声",
    time: "11-28 08:31",
    heat: 83,
    summary:
      "11 月 19 日美国商务部推出新规，限制中国企业通过海外数据中心获取配备美国先进芯片的算力，并要求出口马来西亚、新加坡、印尼、泰国和巴西的先进芯片（含 H100）须获许可；英伟达已通知戴尔、超微等伙伴暂停向上述四国发货。",
    reason: "今日 AI 速报精选，站内热榜收录。",
    original: "",
  },
  {
    id: "h22",
    title: "美国 11/19 新规堵算力后门，英伟达暂停向东南亚四国出货服务器",
    category: "标准",
    source: "BIS 暂行最终规则／FT／Reuters",
    time: "11-29 08:32",
    heat: 94,
    summary:
      "全球数据中心向中企提供超约 750 张 H100 等效算力须申请许可；出口马来西亚、新加坡、印尼、泰国、巴西亦需许可。英伟达已要求戴尔、超微暂停相关订单，IFP 估算远程租用约占中国 AI 算力近 1/4。",
    reason: "今日 AI 速报精选，站内热榜收录。",
    original: "",
  },
  {
    id: "h23",
    title: "上海书生大模型揪出后量子密码多项高危缺陷",
    category: "安全",
    source: "上观新闻／新浪科技",
    time: "11-29 08:32",
    heat: 79,
    summary:
      "在国家 NGCC 商用密码算法全球征集的候选方案中发现并验证多项高危安全缺陷，含针对 COLM 认证加密方案仅需两次加密查询的密文伪造攻击，已被第三方评测站 ngcc.dev 收录并反馈设计团队。",
    reason: "今日 AI 速报精选，站内热榜收录。",
    original: "",
  },
  {
    id: "h24",
    title: "谷歌第十代 AI 芯片曝光：单卡 512GB 定制 HBM5",
    category: "标准",
    source: "行业爆料／多方转载",
    time: "11-29 08:32",
    heat: 77,
    summary:
      "TPU 路线继续加码自研内存，单卡显存容量大幅跃升，进一步降低对英伟达 HBM 供应链依赖，消息仍在多方转载阶段，待官方确认。",
    reason: "今日 AI 速报精选，站内热榜收录。",
    original: "",
  },
  {
    id: "h25",
    title: "中国 AI 芯片产业链利润爆发：电子行业利润同比增 1.0 倍",
    category: "行业",
    source: "国家统计局",
    time: "11-29 08:32",
    heat: 75,
    summary:
      "国家统计局 1–10 月数据：电子行业利润同比增 1.0 倍，拉动全部工业利润增长 9.7 个百分点；计算机整机制造利润增 4.1 倍、光纤制造增 6.7 倍、电子专用材料增 2.2 倍。",
    reason: "今日 AI 速报精选，站内热榜收录。",
    original: "",
  },
  {
    id: "h26",
    title: "推理芯片新秀元川微 14 个月估值涨逾 9 倍，投后达 48 亿元",
    category: "行业",
    source: "21 世纪经济报道",
    time: "11-29 08:32",
    heat: 71,
    summary:
      "创始人杨滨出身华为处理器与基带芯片团队，走 LPU 推理专用架构路线；同期墨芯完成近 10 亿元 C+ 轮、微纳核芯超 10 亿元 C2 轮，推理芯片成资本新洼地。",
    reason: "今日 AI 速报精选，站内热榜收录。",
    original: "",
  },
  {
    id: "h27",
    title: "彭博：中国数据中心内首次发现英伟达最先进 Blackwell 芯片",
    category: "安全",
    source: "彭博社",
    time: "11-29 08:32",
    heat: 84,
    summary:
      "上海两公司以 GB300 NVL72 机架作抵押获 1400 万美元贷款，机架由技嘉制造、序列号可在公开保修库查证；另有 32 台 H200 服务器与一批疑似高性能服务器经马来西亚空运入沪的报关记录。",
    reason: "今日 AI 速报精选，站内热榜收录。",
    original: "",
  },
  {
    id: "h28",
    title: "冯骥 8000 字长文《后 AI 时代最重要的问题》刷屏",
    category: "观点",
    source: "科创板日报／新浪科技",
    time: "11-29 08:32",
    heat: 80,
    summary:
      "《黑神话：悟空》制作人提出 AI 使智力首次脱离肉身成为资本要素，预言文娱将两极分化为超级 IP 与 AI 私人定制，腰部从业者利润消失，并呼吁以全民分红返还 AI 增量财富。",
    reason: "今日 AI 速报精选，站内热榜收录。",
    original: "",
  },
  {
    id: "h29",
    title: "Revolut 将 2000 名工程师迁至自托管 GLM 编程，成本约 $0.30/百万 token",
    category: "行业",
    source: "AI 工具宝箱／多方转述",
    time: "11-29 08:32",
    heat: 78,
    summary:
      "Claude Code 与 Codex 退为例外场景，混合成本约每百万 token 0.30 美元、交付速度快 70%，成为大型企业自托管开源模型替代闭源 API 的标志性案例。",
    reason: "今日 AI 速报精选，站内热榜收录。",
    original: "",
  },
];

export const hotRanking: HotItem[] = [...hotItems].sort((a, b) => b.heat - a.heat);
