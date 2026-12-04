export type ProjectDocType = "沟通" | "方法" | "计划" | "灵感" | "交付" | "简报";

export interface ProjectDoc {
  type: ProjectDocType;
  title: string;
  file: string; // 相对 content/projects/<client>/<project>/
  date?: string;
}

export interface ClientProject {
  id: string;
  title: string;
  phase: string;
  status: "进行中" | "已交付" | "暂停";
  desc: string;
  next?: string;
  docs: ProjectDoc[];
}

export interface ClientSet {
  id: string;
  client: string;
  industry: string;
  summary: string;
  status: "进行中" | "已交付" | "暂停";
  startedAt: string;
  groupChatId?: string; // 飞书群 chat_id
  aliases?: string[];
  projects: ClientProject[];
}

export const docTypeMeta: Record<ProjectDocType, { icon: string; cls: string }> = {
  沟通: { icon: "💬", cls: "tag-blue" },
  方法: { icon: "🧠", cls: "tag-accent" },
  计划: { icon: "🗓️", cls: "tag-green" },
  灵感: { icon: "💡", cls: "tag-gray" },
  交付: { icon: "📦", cls: "tag" },
  简报: { icon: "📢", cls: "tag-blue" },
};

export const clientSets: ClientSet[] = [
  {
    id: "kb-client",
    client: "森（金融向）",
    industry: "金融 · 知识付费",
    summary:
      "客户想做金融方向的知识变现，缺定位、缺产品、平台也不熟。本阶段目标：30 天内跑通「一份资料 → 一个 HTML 交付页 → 一次真实上架 → 一笔真实收入」。",
    status: "进行中",
    startedAt: "2026-11",
    groupChatId: "oc_fac890e48f2658daf43ea94b46bec5bc",
    aliases: ["森的项目", "金融项目", "知识变现客户（金融向）"],
    projects: [
      {
        id: "phase-1",
        title: "第一阶段：30 天闭环验证",
        phase: "P1 · 验证",
        status: "进行中",
        desc:
          "定位 + 选品 + 渠道 SOP → 做出第一份可卖资料与 HTML 交付页 → 闲鱼上架 + 小红书引流 → 产生首单。",
        next: "W1：定赛道一句话、选 20 个候选品、出闲鱼/小红书两份 SOP。",
        docs: [
          { type: "沟通", title: "需求探讨（66 分钟对谈）", file: "01-沟通记录.md", date: "2026-11" },
          { type: "方法", title: "这个项目要用的四个底盘", file: "02-方法总结.md" },
          { type: "计划", title: "30 天闭环（周分解）", file: "03-计划.md" },
          { type: "灵感", title: "项目灵感池与待验证", file: "04-灵感与待验证.md" },
          { type: "简报", title: "第一次项目简报（2026-11-22）", file: "05-项目简报.md", date: "2026-11-22" },
        ],
      },
    ],
  },
  {
    id: "self-shop",
    client: "自营项目（勃哥自己的）",
    industry: "个人 · 电商 + 3D 打印",
    summary:
      "「电商 + 3D 打印」项目（含出海内容线）：用自己的 3D 打印机做定制公仔（人物/宠物）与自研模型，国内海外同站运营。目标不是做大盘，是先用最小成本跑通一条真闭环：AI 建模→打印→外包上色→上架→成交→发货→复购。",
    status: "进行中",
    startedAt: "2026-11",
    aliases: ["电商+3D打印", "3D打印定制公仔", "出海内容", "独立站", "自营电商项目"],
    projects: [
      {
        id: "cross-border-shop",
        title: "电商 + 3D 打印（含出海）",
        phase: "P0 · 立项",
        status: "进行中",
        desc:
          "先把「做什么品类、卖给谁、在哪卖、怎么收钱、怎么发货、怎么退货」六个问题定下来，再用最低配置上线一个能收单的站。",
        next: "填「项目立项单」（品类/客单价/目标市场/渠道/支付/物流），再定选品验证方式。",
        docs: [
          { type: "沟通", title: "项目说明（目标与边界）", file: "01-项目说明.md", date: "2026-11" },
          { type: "计划", title: "计划：按步骤+证据推进", file: "02-计划.md" },
          { type: "方法", title: "缺口清单（要补的六类资料）", file: "03-缺口清单.md" },
          { type: "灵感", title: "灵感库能支撑什么 / 缺什么", file: "04-灵感支撑.md" },
          { type: "方法", title: "能力矩阵：九项能力学到能卖的档", file: "05-能力矩阵.md" },
          { type: "方法", title: "建站平台评估：Pinzap（能否卖美国）", file: "06-建站平台评估.md" },
          { type: "方法", title: "从 Pinzap 能学到什么（产品与打法拆解）", file: "07-Pinzap可学经验.md" },
          { type: "方法", title: "跨境电商 ERP：研究框架 + 自建 MVP 范围", file: "09-跨境电商ERP研究.md" },
          { type: "方法", title: "开源源码对照：表结构与状态机（A 阶段产出）", file: "10-开源源码对照.md" },
          { type: "灵感", title: "选品参考：中国风五类 × 3D 打印适配（含首批 6 SKU）", file: "11-选品参考-3D打印适配.md" },
          { type: "计划", title: "定制线升级：两条线装进一个项目（国内+海外）", file: "12-定制线升级-杠杆方案.md", date: "2026-12-02" },
          { type: "计划", title: "⚠️ 方向调整：转向定制公仔（人物/宠物），高定价", file: "13-方向调整-定制公仔.md", date: "2026-12-03" },
          { type: "计划", title: "出海内容线：用 3D 打印这条线做海外流量", file: "14-出海内容线.md", date: "2026-12-03" },
          { type: "方法", title: "能力清单：从别人的课程大纲反推我们要学什么", file: "15-能力清单-从课程大纲反推.md", date: "2026-12-03" },
        ],
      },
    ],
  },
];
