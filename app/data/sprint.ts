export type CardType = "内容" | "产品" | "项目" | "运营";
export type CardStatus = "待办" | "本周计划" | "进行中" | "待发布" | "已完成";

export type Card = {
  id: string;
  title: string;
  type: CardType;
  status: CardStatus;
  theme?: string; // 所属主题/账号
  owner: string; // 我 / 斗篷
  due?: string; // 本周内日期
  note?: string;
  product?: string; // 关联产品
};

export const sprint = {
  name: "Sprint 01",
  range: "2026-12-08 ~ 2026-12-14",
  goal: "把 AI 剪辑从「手工判」推到「一条命令出片」，并打完第一个浮雕样品",
  capacity: {
    longVideo: 2, // 长视频产能（条/周）
    shortPost: 4, // 短内容产能（条/周）
    rule: "超过产能的卡不进本周，宁可少做不可铺开",
  },
  retro: {
    week: "2026-12-01 ~ 2026-12-07",
    done: 0,
    total: 0,
    metrics: { 完播率: "-", 涨粉: "-", 互动: "-", 转化: "-" },
    lesson: "（每周日填一条：这周最大的教训是什么）",
  },
};

export const cards: Card[] = [
  {
    id: "c-01",
    title: "AI 剪辑：接 LLM 自动判留删",
    type: "产品",
    status: "进行中",
    owner: "斗篷",
    note: "把人工判的 4 条规则写成提示词，喂给本地 DeepSeek，输出 keep 区间 JSON",
    product: "终极 AI 剪辑",
  },
  {
    id: "c-02",
    title: "AI 剪辑：跳切修正（切点放大 3%）",
    type: "产品",
    status: "待办",
    owner: "斗篷",
    note: "消除同机位连删的跳跃感",
    product: "终极 AI 剪辑",
  },
  {
    id: "c-03",
    title: "浮雕灯：打第一个样品",
    type: "产品",
    status: "本周计划",
    owner: "斗篷",
    theme: "3D 打印产品",
    note: "手机正面照 → 黑白灰 → 厚度 STL → 打印 → 背光拍对比视频",
    product: "3D 打印灯光浮雕",
  },
  {
    id: "c-04",
    title: "钢琴号：三个平台号的粉丝/作品数据录进账号库",
    type: "运营",
    status: "待办",
    owner: "老大",
    theme: "钢琴",
    note: "数字填 app/data/accounts.ts；每条作品填 5 个数",
  },
  {
    id: "c-05",
    title: "内容：拍一条「我用 AI 剪了自己的视频」",
    type: "内容",
    status: "本周计划",
    owner: "老大",
    theme: "AI 落地（B 端）",
    due: "周三",
    note: "用 AI 初剪的成片做素材，讲过程 + 前后对比",
  },
  {
    id: "c-06",
    title: "借鉴义乌案例：做一次「B 端内容」自查",
    type: "内容",
    status: "待办",
    owner: "老大",
    note: "我的每条内容，是发给「正在找解决方案的老板」看的吗？",
  },
  {
    id: "c-07",
    title: "每周日复盘：四个数 + 一条教训",
    type: "运营",
    status: "待办",
    owner: "斗篷",
    note: "完播 / 涨粉 / 互动 / 转化，其他都是噪音",
  },
];

export const columns: CardStatus[] = ["待办", "本周计划", "进行中", "待发布", "已完成"];
