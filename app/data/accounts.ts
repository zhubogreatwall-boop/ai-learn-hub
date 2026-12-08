export type AccountPost = {
  title: string;
  date: string; // YYYY-MM-DD
  url?: string;
  plays: number;
  likes: number;
  saves: number;
  comments: number;
  fansGain: number;
  isHit?: boolean;
};

export type Account = {
  id: string;
  theme: string; // L1 主题矩阵
  platform: "抖音" | "小红书" | "快手" | "视频号" | "B站" | "YouTube" | "公众号";
  name: string;
  positioning: string; // 一句话定位
  formula: string; // 内容公式
  freq: string; // 更新频率
  startedAt: string;
  fans: number;
  status: "启动中" | "稳定运营" | "休眠" | "已弃";
  products: string[]; // 挂哪些产品（slug 或名称）
  posts: AccountPost[];
};

export type Theme = {
  name: string;
  icon: string;
  audience: string; // 这批人是谁
  note: string;
};

export const themes: Theme[] = [
  {
    name: "钢琴",
    icon: "🎹",
    audience: "成年人自学者（手小、零基础、想弹喜欢的歌）",
    note: "同一主题铺三个平台；内容按平台剪不同长度，人群不变",
  },
  {
    name: "AI 落地（B 端）",
    icon: "🏢",
    audience: "中小企业老板 / 信息化或项目负责人",
    note: "主线内容：我又做了一个 XXX + 企业落地的坑",
  },
  {
    name: "3D 打印产品",
    icon: "🧸",
    audience: "送礼人群 / 宠物主 / 孕妇与健身记录需求",
    note: "产品上线后再起号；先用主号开系列试水，别急着注册新号",
  },
];

// 数据说明：粉丝/播放等先留 0，直接在下面改数字即可（静态站，不需要数据库）
export const accounts: Account[] = [
  {
    id: "piano-douyin",
    theme: "钢琴",
    platform: "抖音",
    name: "（待填）钢琴号-抖音",
    positioning: "成年人自学钢琴：手小也能弹的改编谱",
    formula: "一句痛点 → 30 秒演示 → 一句方法 → 引导评论「要谱」",
    freq: "每周 2–3 条",
    startedAt: "",
    fans: 0,
    status: "启动中",
    products: ["钢琴（手小友好改编）"],
    posts: [],
  },
  {
    id: "piano-xhs",
    theme: "钢琴",
    platform: "小红书",
    name: "（待填）钢琴号-小红书",
    positioning: "手小友好改编谱 + 自学避坑（图文为主）",
    formula: "封面痛点大字 → 谱例对比（原版 vs 改编）→ 一句方法 → 评论区要谱",
    freq: "每周 3–4 篇（图文）",
    startedAt: "",
    fans: 0,
    status: "启动中",
    products: ["钢琴（手小友好改编）"],
    posts: [],
  },
  {
    id: "piano-kuaishou",
    theme: "钢琴",
    platform: "快手",
    name: "（待填）钢琴号-快手",
    positioning: "同一主题，偏「陪练/日常弹」的直播切片",
    formula: "弹一段 → 说一句这里为什么这么改 → 回评论",
    freq: "每周 3–5 条",
    startedAt: "",
    fans: 0,
    status: "启动中",
    products: ["钢琴（手小友好改编）"],
    posts: [],
  },
  {
    id: "ai-douyin",
    theme: "AI 落地（B 端）",
    platform: "抖音",
    name: "药水姐杂货铺（勃哥）",
    positioning: "20 年集团 ERP/PMO，现在把企业里重复的活儿用 AI 真做掉",
    formula: "我又做了一个 XXX（展示成品）→ 原来要几天 → 现在怎么做的 → 一句结论",
    freq: "每周 2 条（5–8 分钟为主）",
    startedAt: "",
    fans: 0,
    status: "稳定运营",
    products: ["内容 IP（药水姐杂货铺）", "跨境电商跑通赋能"],
    posts: [],
  },
  {
    id: "ai-xhs",
    theme: "AI 落地（B 端）",
    platform: "小红书",
    name: "（待填）勃哥-小红书",
    positioning: "企业 AI 落地的具体做法（图文/清单）",
    formula: "一个真实场景 → 三步做法 → 一张可抄的表",
    freq: "每周 2–3 篇",
    startedAt: "",
    fans: 0,
    status: "启动中",
    products: ["内容 IP（药水姐杂货铺）"],
    posts: [],
  },
];

export function getAccount(id: string) {
  return accounts.find((a) => a.id === id);
}

export function accountsByTheme(theme: string) {
  return accounts.filter((a) => a.theme === theme);
}

export function themeTotals(theme: string) {
  const list = accountsByTheme(theme);
  return {
    count: list.length,
    fans: list.reduce((s, a) => s + a.fans, 0),
    posts: list.reduce((s, a) => s + a.posts.length, 0),
  };
}
