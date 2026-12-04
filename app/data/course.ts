export interface CourseBlock {
  type: "concept" | "case" | "method" | "pitfall" | "keypoint" | "quote";
  title: string;
  body: string[];
}

export interface CourseLesson {
  id: string;
  module: string;
  lesson: string;
  title: string;
  summary: string;
  blocks: CourseBlock[];
  practice?: string[];
  next?: string;
}

export const courses: CourseLesson[] = [
  {
    id: "zs-01",
    module: "模块0 · 开篇",
    lesson: "第 01 期",
    title: "什么是知识炼金术？为什么 AI 时代它更值钱",
    summary:
      "把日常工作中沉淀的经验，用一套方法萃成可复用、可传播、可运营的知识资产，这就是知识炼金术。这一期先讲清楚它到底是什么，和普通的信息整理差在哪。",
    blocks: [
      {
        type: "quote",
        title: "把矿石炼成黄金，把经验炼成知识",
        body: [
          "知识炼金术的核心是一句隐喻。像炼金士把矿石炼成黄金一样，把散落混沌的隐性经验，提炼成高价值、可复用的知识。",
        ],
      },
      {
        type: "concept",
        title: "这一期你会搞清三件事",
        body: [
          "第一，知识炼金术的准确定义，它跟摘抄、写文档不一样。",
          "第二，它和你平时整理信息差在哪。",
          "第三，为什么 AI 时代来了，这门手艺反而更值钱。",
        ],
      },
      {
        type: "concept",
        title: "一句话定义",
        body: [
          "知识炼金术，是把经验尤其隐性经验，萃取成能拿来解决实际问题、能传播共享的知识资产，并持续运营这套体系的方法。",
          "它和一个动作绑得很紧，萃取。从具体的实践里，提炼出可复用的规律、流程和模型。",
        ],
      },
      {
        type: "case",
        title: "记笔记和炼金术的区别",
        body: [
          "记笔记，是把一段经验写下来存档。别人看得懂，可真要拿去用，还是会卡壳。",
          "炼金术，把同一段经验拆成几个问。为什么这样做，会踩到什么坑，按什么步骤，最后产出什么。拆完变成别人照着能执行的操作指引。",
          "素材是同一份，萃取过的知识，复用价值比原始记录高出一截。",
        ],
      },
      {
        type: "keypoint",
        title: "抓住三个关键词",
        body: [
          "萃取，从经验里提炼规律，这是炼的动作。",
          "复用，别人照着能做出来，这是金的价值。",
          "运营，让知识流动、更新、增长，这是持续炼金。",
        ],
      },
      {
        type: "pitfall",
        title: "一个常见误区，知识管理不是存文件",
        body: [
          "不少人以为知识管理就是建个资料库，把所有文档塞进去。这本书明确反对这个做法。",
          "只存不炼，文档堆成山，真到要用的时候，反而找不到、用不上。",
          "值钱的是能被调用的知识，躺在硬盘里没被用到的文件，价值很低。",
        ],
      },
      {
        type: "method",
        title: "怎么判断一段经验值不值得炼",
        body: [
          "拿三个小问题过一遍。",
          "一看，这件事我或者团队做成过，还是反复踩坑。",
          "二问，能不能说清成功或者失败的原因，而不只是发生了什么。",
          "三判，这段经验换个人照着做，能不能复制。",
          "能说清原因，又有复制价值，就值得走进萃取流程。",
        ],
      },
      {
        type: "keypoint",
        title: "本期留下一个练习",
        body: [
          "回想最近一次做成功或者搞砸的事，用上面三个问题甄别一下，它能不能被萃成可复用的知识。",
          "下一期进入重新定义知识，把显性知识、隐性知识和那个著名的智慧漏斗讲清楚。",
        ],
      },
    ],
    practice: [
      "找一件你最近做成功的事，写下三个答案。它是怎么做成的，换个人照着做能不能成，最可能卡在哪一步。",
    ],
    next: "第 02 期 · 重新定义知识",
  },
];

// ==================== 课程系列索引（三级结构：系列 → 目录 → 讲次内容） ====================

export interface SeriesLesson {
  no: string; // 讲次编号 "01"
  title: string; // 讲次标题
  summary: string; // 一句话简介
  status: "ready" | "pending"; // 已更新 / 待更新
  file?: string; // html 类型讲次的静态文件名（放 public/course/<系列>/ 下）
  md?: string; // md 类型讲次的文件名（放 content/notes/ 下，不带 .md）
}

export interface CourseSeries {
  id: string;
  title: string;
  desc: string;
  meta: string;
  kind: "blocks" | "html" | "md"; // 讲次内容形式：图文块 / 静态 HTML / Markdown 笔记
  lessons: SeriesLesson[];
}

export const courseSeries: CourseSeries[] = [
  {
    id: "zs",
    title: "《知识炼金术》图文系列课",
    desc: "把一个 19 万字的书，拆成一套可逐步消化的图文课。结构化展示 + 彩色语义框，不配图也能看清方法。",
    meta: "图文 · 持续更新",
    kind: "blocks",
    lessons: [
      {
        no: "01",
        title: "什么是知识炼金术？为什么 AI 时代它更值钱",
        summary: "先讲清楚它到底是什么，和普通的信息整理差在哪。",
        status: "ready",
      },
    ],
  },
  {
    id: "pmbok8",
    title: "PMBOK 第 8 版课程",
    desc: "从「标准」到「指南」——6 项原则、7 个项目绩效域、40 个演进流程，一讲一讲看懂 PMI 第 8 版知识体系的骨架与设计逻辑。",
    meta: "PMBOK8 · 共 27 讲",
    kind: "html",
    lessons: [
      {
        no: "01",
        title: "整体结构导览",
        summary:
          "一页看懂第 8 版全书骨架：两本书装订、6 项原则、7 个绩效域、40 个流程、5 个附录。",
        status: "ready",
        file: "01-overview.html",
      },
      ...Array.from({ length: 26 }, (_, i) => ({
        no: String(i + 2).padStart(2, "0"),
        title: "",
        summary: "",
        status: "pending" as const,
      })),
    ],
  },
  {
    id: "workbuddy",
    title: "WorkBuddy 一周入门（AI Agent 实操）",
    desc: "国产 AI Agent 的 7 课拆解：安装、三栏界面、三种工作模式、多模态、专家/专家团、技能与连接器；附积分成本与安全边界。",
    meta: "工具 · Agent · 7 讲",
    kind: "md",
    lessons: [
      {
        no: "01",
        title: "认识与安装：它是什么、怎么装、第一个实战",
        summary:
          "定位=Codex 的国内易用版；三栏界面；整理文件夹耗 9 积分；权限里别开「完全访问」。",
        status: "ready",
        md: "workbuddy-01",
      },
      {
        no: "02",
        title: "三种工作模式：Ask / 执行 / 计划",
        summary: "",
        status: "pending",
      },
      {
        no: "03",
        title: "多模态：文档、PPT、图片、视频",
        summary: "",
        status: "pending",
      },
      {
        no: "04",
        title: "专家与专家团",
        summary: "",
        status: "pending",
      },
      {
        no: "05",
        title: "技能 Skill 与调用方式",
        summary: "",
        status: "pending",
      },
      {
        no: "06",
        title: "连接器：授权接邮箱、企微",
        summary: "",
        status: "pending",
      },
      {
        no: "07",
        title: "综合实战与边界",
        summary: "",
        status: "pending",
      },
    ],
  },
  {
    id: "solo-company",
    title: "一人公司 · AI 多机协作（实战观察）",
    desc: "一个人同时推进 4 个项目怎么做到？核心不是 AI 更快，而是把串行改成并行：把重活派给另一台电脑上的 AI，人只负责派活与验收。",
    meta: "一人公司 · 协作 · 实战",
    kind: "md",
    lessons: [
      {
        no: "01",
        title: "一人跑 4 个项目：设备互联与派活/验收分工",
        summary:
          "渲染占满机器 → 把重活派到第二台电脑的 Agent；三步配对；比远程桌面省的是上下文切换；门槛与局限。",
        status: "ready",
        md: "solo-01",
      },
    ],
  },
];
