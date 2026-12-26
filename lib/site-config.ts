import profile from "../content/profile.json";

// Start with content/profile.json for identity, then edit the bilingual copy below.
const origin = new URL(process.env.NEXT_PUBLIC_SITE_URL || "https://example.com");
if (!["https:", "http:"].includes(origin.protocol) || origin.username || origin.password ||
    origin.search || origin.hash || origin.pathname !== "/") {
  throw new Error("NEXT_PUBLIC_SITE_URL must be a public HTTP(S) origin");
}
// Base path for sub-path hosting (for example a GitHub Pages project site); empty at a domain root.
export const BASE_PATH = (process.env.NEXT_PUBLIC_BASE_PATH || "").replace(/\/$/, "");
if (BASE_PATH && !/^\/(?!\/)[^\s?#]*$/.test(BASE_PATH)) {
  throw new Error("NEXT_PUBLIC_BASE_PATH must be a path such as /my-repo");
}
// Absolute URL base (origin plus optional base path) for feeds, sitemap and metadata.
const site = new URL(`${BASE_PATH}/`, origin);

export type ContentLocale = "zh" | "en";

export interface Localized<T = string> {
  zh: T;
  en: T;
}

/** Pick the value matching the active locale. */
export function pick<T>(locale: ContentLocale, pair: Localized<T>): T {
  return locale === "en" ? pair.en : pair.zh;
}

/* ------------------------------------------------------------
   1. Identity from content/profile.json
   ------------------------------------------------------------ */

export const SITE_CONFIG = {
  name: profile.name,
  author: profile.author.trim() || profile.name,
  domain: site.host,
  url: site.href.replace(/\/$/, ""),
  email: profile.email,
  github: profile.github,
  animatedAvatar: profile.animatedAvatar,
  enablePro: process.env.NEXT_PUBLIC_ENABLE_PRO === "true",
} as const;

/** Convenience export; empty when GitHub links should be hidden. */
export const GITHUB_URL: string = SITE_CONFIG.github;

/** A root-absolute public file such as /rss.xml or /avatar.webp, adjusted for the base path. */
export const publicFile = (path: string) => `${BASE_PATH}${path}`;

/**
 * The route part of a location pathname without the deployment base path: "/blog" for
 * "/my-repo/blog". `usePathname()` already omits the base path; `location.pathname`
 * does not when the site is served under a sub-path, so compare them through this.
 */
export const stripBasePath = (pathname: string) =>
  BASE_PATH && (pathname === BASE_PATH || pathname.startsWith(`${BASE_PATH}/`))
    ? (pathname.slice(BASE_PATH.length) || "/")
    : pathname;

/* ------------------------------------------------------------
   2. Site copy & metadata (per locale)
   ------------------------------------------------------------ */

export const SITE_COPY: Record<ContentLocale, {
  tagline: string;
  description: string;
  metaTitle: string;
}> = {
  zh: {
    tagline: `我是吴林骏，在这里记录游戏交互、智能座舱与复杂系统设计的思考。`,
    description:
      "文章、作品与调研笔记：一个游戏交互设计师，如何把 MOBA 主流程、运营活动与座舱接管这类复杂系统，拆到可以验证。",
    metaTitle: `${SITE_CONFIG.name} · 个人博客与作品集`,
  },
  en: {
    tagline: `I’m Wu Linjun. I write about game interaction, smart cockpits, and designing complex systems.`,
    description:
      "Posts, projects, and research notes from a game interaction designer who breaks complex systems—MOBA main flows, live events, cockpit handovers—down to what can be verified.",
    metaTitle: `${SITE_CONFIG.name} · A personal blog & portfolio`,
  },
};

/* ------------------------------------------------------------
   3. Page metadata (static SEO copy; zh is the server default)
   ------------------------------------------------------------ */

export const PAGE_META: Record<"blog" | "curated" | "projects" | "models" | "about", {
  title: Localized;
  description: Localized;
}> = {
  blog: {
    title: { zh: "文章", en: "Writing" },
    description: {
      zh: "原创复盘与方法笔记：游戏交互里的状态与边界、选将流程、AI 实践与调研方法。",
      en: "Retrospectives and methods: state and edge cases in game interaction, draft flows, AI practice, and research.",
    },
  },
  curated: {
    title: { zh: "收藏", en: "Bookmarks" },
    description: {
      zh: "调研中反复用到的外部资料：每篇附原文链接，以及为什么值得读、适合谁。",
      en: "External references that keep proving useful: each entry links to the source plus why it matters and who it helps.",
    },
  },
  projects: {
    title: { zh: "作品", en: "Work" },
    description: {
      zh: "在职设计案例、自建知识库与交互实验：解决什么、我做了什么、去哪体验。",
      en: "In-service design cases, self-built knowledge bases, and experiments: the problem, what I built, and where to try it.",
    },
  },
  models: {
    title: { zh: "模型推荐", en: "Model guide" },
    description: {
      zh: "按任务场景整理的 AI 模型使用笔记：来自真实项目里的分工与体感差异。",
      en: "Field notes on choosing AI models by task, based on how they actually behave in real projects.",
    },
  },
  about: {
    title: { zh: `关于吴林骏`, en: `About Wu Linjun` },
    description: { zh: SITE_COPY.zh.description, en: SITE_COPY.en.description },
  },
};

/* ------------------------------------------------------------
   4. Curated reading topics (subtabs)
   ------------------------------------------------------------ */

export const CURATED_SUBTABS = [
  {
    id: "all",
    label: "全部精选",
    desc: "按时间聚合全部调研中反复用到的资料与精读笔记。",
    labelEn: "All",
    descEn: "Every reference worth revisiting, newest first.",
  },
  {
    id: "game-ux",
    label: "游戏交互",
    desc: "从玩家意图到系统反馈：MOBA 主流程、选将与活动玩法背后的交互标尺。",
    labelEn: "Game UX",
    descEn: "From player intent to system feedback: the interaction yardsticks behind MOBA flows, drafting, and live events.",
  },
  {
    id: "hmi",
    label: "汽车 HMI",
    desc: "座舱里不可回滚的交互：接管、降级，以及注意力的硬约束。",
    labelEn: "Automotive HMI",
    descEn: "Interaction in a cockpit where nothing can be undone: handover, degradation, and the hard limits of attention.",
  },
  {
    id: "portfolio",
    label: "作品集方法",
    desc: "把判断写出来：作品集如何证明能力，而不是只展示成品。",
    labelEn: "Portfolio craft",
    descEn: "Writing judgment down: how a portfolio proves capability instead of only showing output.",
  },
  {
    id: "ai-workflow",
    label: "AI 工作流",
    desc: "多模型分工、先对齐再动手：把 AI 编队变成可检查的流程。",
    labelEn: "AI workflows",
    descEn: "Routing work across models and aligning before building: turning an AI lineup into a checkable process.",
  },
] as const;

/* ------------------------------------------------------------
   5. Home page content
   ------------------------------------------------------------ */

/** Rotating keyword inside the hero headline. `material` picks the CSS finish. */
export const HOME_HERO_WORDS: Array<{ zh: string; en: string; material: string }> = [
  { zh: "好奇心", en: "curiosity", material: "glass" },
  { zh: "游戏", en: "games", material: "chrome" },
  { zh: "交互", en: "interaction", material: "matrix" },
  { zh: "设计", en: "design", material: "gold" },
  { zh: "分享", en: "sharing", material: "prism" },
];

/** Prefer these posts on the home and blog pages. Deleted posts are skipped.
 * Set to [] to always show the newest articles first. */
export const FEATURED_SLUGS: string[] = ["draft-flow-permissions", "multi-ai-review", "feedback-scraper"];

/** Compact product grid (#products). `id` selects the icon in V2HomeView. */
export const HOME_PRODUCT_CARDS: Array<{
  id: string;
  name: Localized;
  desc: Localized;
  href: string;
  accent: string;
}> = [
  {
    id: "blog",
    name: { zh: "博客与复盘", en: "Blog & retrospectives" },
    desc: {
      zh: "游戏交互设计师的原创复盘：状态与边界、选将流程、AI 实践与调研方法，中英文同步更新",
      en: "Retrospectives from a game interaction designer: state and edge cases, draft flows, AI practice, and research—posted in Chinese and English",
    },
    href: "/blog",
    accent: "#2338c9",
  },
  {
    id: "projects",
    name: { zh: "作品与知识库", en: "Work & knowledge bases" },
    desc: {
      zh: "在职设计案例、自建知识库站点与交互实验，每张卡片只回答三件事：问题、做法与入口",
      en: "In-service design cases, self-built knowledge bases, and experiments. Each card answers the problem, the approach, and where to try it",
    },
    href: "/projects",
    accent: "#0f766e",
  },
  {
    id: "curated",
    name: { zh: "调研书架", en: "Research shelf" },
    desc: {
      zh: "按主题收藏调研中反复用到的外部资料，附原文链接与一句为什么值得读",
      en: "Topic-sorted references that keep proving useful, each with the source link and a one-line reason to read it",
    },
    href: "/curated",
    accent: "#5b4fe9",
  },
  {
    id: "models",
    name: { zh: "AI 模型笔记", en: "AI model notes" },
    desc: {
      zh: "按代码会审、中文长任务与检索核验三类场景，记录不同模型在真实项目里的分工",
      en: "How different models are actually split across code review, long-form Chinese work, and search verification",
    },
    href: "/models",
    accent: "#0369a1",
  },
  {
    id: "about",
    name: { zh: "关于作者", en: "About the author" },
    desc: {
      zh: "一封写给访客的短信：7 年 MOBA 交互设计经历，正在走向智能座舱与复杂系统",
      en: "A short note to visitors: seven years designing MOBA interaction, now moving toward smart cockpits and complex systems",
    },
    href: "/about",
    accent: "#b45309",
  },
  {
    id: "rss",
    name: { zh: "订阅与索引", en: "Feeds & indexes" },
    desc: {
      zh: "rss.xml、sitemap.xml、llms.txt 与 robots.txt 随内容自动更新，搜索引擎与 AI 收录零维护",
      en: "rss.xml, sitemap.xml, llms.txt, and robots.txt update with your content—zero maintenance for search and AI indexing",
    },
    href: "/rss.xml",
    accent: "#be123c",
  },
];

/* ------------------------------------------------------------
   6. Header "Work" mega-menu columns
   ------------------------------------------------------------ */

export const WORK_CATEGORIES = [
  { id: "case", zh: "设计案例", en: "Design cases" },
  { id: "product", zh: "独立产品", en: "Indie products" },
  { id: "experiment", zh: "交互实验", en: "Experiments" },
] as const;

/* ------------------------------------------------------------
   7. Footer link groups
   ------------------------------------------------------------ */

export const FOOTER_GROUPS: Array<{
  title: Localized;
  links: Array<{ label: Localized; href: string; external?: boolean }>;
}> = [
  {
    title: { zh: "作品", en: "Work" },
    links: [
      { label: { zh: "设计案例", en: "Design cases" }, href: "/projects?tab=case" },
      { label: { zh: "独立产品", en: "Indie products" }, href: "/projects?tab=product" },
      { label: { zh: "交互实验", en: "Experiments" }, href: "/projects?tab=experiment" },
      { label: { zh: "全部作品", en: "All work" }, href: "/projects" },
    ],
  },
  {
    title: { zh: "阅读与关于", en: "Reading & about" },
    links: [
      { label: { zh: "文章", en: "Writing" }, href: "/blog" },
      { label: { zh: "收藏", en: "Bookmarks" }, href: "/curated" },
      { label: { zh: "模型推荐（收藏延伸）", en: "Model guide" }, href: "/models" },
      { label: { zh: "关于", en: "About" }, href: "/about" },
    ],
  },
  {
    title: { zh: "订阅与索引", en: "Feeds & indexes" },
    links: [
      { label: { zh: "RSS 订阅源", en: "RSS feed" }, href: publicFile("/rss.xml"), external: true },
      { label: { zh: "llms.txt（AI 索引）", en: "llms.txt" }, href: publicFile("/llms.txt"), external: true },
      { label: { zh: "Sitemap 站点地图", en: "Sitemap" }, href: publicFile("/sitemap.xml"), external: true },
      { label: { zh: "robots.txt", en: "robots.txt" }, href: publicFile("/robots.txt"), external: true },
    ],
  },
];

/* ------------------------------------------------------------
   8. About page content
   ------------------------------------------------------------ */

export const ABOUT_CONTENT = {
  /** Role line under the greeting. */
  role: { zh: "游戏交互设计师 · 7 年 · MOBA 主流程与复杂系统", en: "Game interaction designer · 7 years · MOBA main flows & complex systems" } as Localized,
  /** Short paragraphs under the greeting. */
  intro: [
    {
      zh: "我是吴林骏，一名游戏交互设计师，现居成都。过去 7 年在 MOBA 项目里做交互：从用户研究入行，后来负责主流程核心系统、娱乐玩法与运营活动。",
      en: "I’m Wu Linjun (吴林骏), a game interaction designer based in Chengdu. For the past seven years I’ve designed interaction for MOBA projects—starting in user research, then owning core main-flow systems, casual modes, and live events.",
    },
    {
      zh: "我的强项是把模糊需求拆成具体的玩家场景、状态和规则，在策划目标、玩家体验和技术约束之间做取舍，并跟进到开发和验收。可以理解为「复杂系统治理 + 跨角色推进 + 交付确定性」。",
      en: "What I’m good at: turning vague requirements into concrete player scenarios, states, and rules—making trade-offs between design goals, player experience, and technical constraints, then following through to development and acceptance. In short: complex-system governance, cross-role delivery, and predictable outcomes.",
    },
    {
      zh: "业余时间我做调研、搭知识库，把 MOBA 里练出来的状态设计迁移到智能座舱和机器人这类「做错了就回不去」的场景。这里更像一本公开的草稿本：做完的写复盘，读过的写批注。",
      en: "Off hours I do research and build knowledge bases, carrying state design from MOBA into domains where mistakes can’t be undone—smart cockpits and robots. This site is more public notebook than portfolio: retrospectives for what shipped, notes on what I read.",
    },
  ] as Localized[],
  signoff: { zh: "很高兴在这里认识你", en: "Glad you’re here." } as Localized,
  strengths: [
    {
      title: { zh: "复杂实时系统的状态设计", en: "State design for complex real-time systems" },
      desc: {
        zh: "多人对局、跨端活动里，先把「状态 × 事件」矩阵列全：断线、重复领取、并发修改，每一种都有明确去向。",
        en: "In multiplayer matches and cross-region events, map the full state-by-event matrix first: disconnects, duplicate claims, and concurrent edits each get a defined outcome.",
      },
    },
    {
      title: { zh: "约束驱动的取舍决策", en: "Constraint-driven trade-offs" },
      desc: {
        zh: "每个方案都摆出 A / B / C 与决策矩阵：时间线、技术、遗留系统是硬约束，取舍要讲得清为什么。",
        en: "Lay out options A, B, and C with a decision matrix: timeline, technology, and legacy systems are hard constraints, and every trade-off gets a stated reason.",
      },
    },
    {
      title: { zh: "证据分级的调研与沉淀", en: "Research graded by evidence" },
      desc: {
        zh: "结论按「已核实 / 公开口径 / 估算 / 研究判断」四档标注；查不到就写待核验，不补数字凑数。",
        en: "Label every conclusion as verified, public figure, estimate, or research judgment; when something can’t be checked, say so rather than pad the numbers.",
      },
    },
  ],
  /** Experience entries. */
  timeline: [
    {
      org: { zh: "腾娱互动", en: "腾娱互动 (Tencent games studio)" },
      role: { zh: "游戏交互设计师 · 2023.10 — 至今", en: "Game Interaction Designer · Oct 2023 – present" },
      details: {
        zh: "负责《王者荣耀》《传说对决（AoV）》《HOK》的主流程核心系统、娱乐玩法与 S+ 级运营活动的交互设计；搭建三款游戏共用的交互组件库与规范（30+ 位交互设计师使用）、移植与验收 SOP 流程（验收覆盖 80+ 人团队）；推动团队 AI 落地：业务知识库、GM 指令机器人与半自动化复盘工作流。",
        en: "Design interaction for core main-flow systems, casual modes, and S+ live events across Honor of Kings, Arena of Valor, and HOK; built the shared interaction component library and guidelines (used by 30+ interaction designers) plus porting and acceptance SOPs (acceptance covers an 80+ person team); drove team AI adoption with a business knowledge base, a GM-command bot, and a semi-automated retrospective workflow.",
      },
    },
    {
      org: { zh: "拿手好戏（腾讯驻场）", en: "拿手好戏 (on-site at Tencent)" },
      role: { zh: "游戏交互设计师 · 2022.06 — 2023.09", en: "Game Interaction Designer · Jun 2022 – Sep 2023" },
      details: {
        zh: "驻场期间，把 AoV 运营活动、通行证与《王者荣耀》基础体验需求交付为原型、交互说明与可验收方案。",
        en: "Delivered AoV live events, the battle pass, and Honor of Kings baseline-experience requests as prototypes, interaction specs, and acceptance-ready solutions.",
      },
    },
    {
      org: { zh: "光娱游戏", en: "光娱游戏 (Guangzhou)" },
      role: { zh: "高级 UE 策划 · 2021.09 — 2022.04", en: "Senior UE Designer · Sep 2021 – Apr 2022" },
      details: {
        zh: "完成《双生幻想》横竖版系统与运营活动交互，参与竖版产品设计验证，支持不同屏幕方向的内容落地。",
        en: "Designed landscape and portrait system and live-event interaction for 《双生幻想》, contributing to portrait-product design validation and content across screen orientations.",
      },
    },
    {
      org: { zh: "中软国际（腾讯游戏用户研究部驻场）", en: "中软国际 (on-site at Tencent Games user research)" },
      role: { zh: "UX 设计师 · 2019.07 — 2021.05", en: "UX Designer · Jul 2019 – May 2021" },
      details: {
        zh: "在腾讯游戏市场与用户研究部驻场，把招募、调研、社区与反馈流程落实为大玩咖、海外研究 App、问卷及分析系统的体验。",
        en: "Turned recruitment, research, community, and feedback workflows into product experiences: the player-research app 大玩咖, an overseas research app, and survey and analysis systems.",
      },
    },
    {
      org: { zh: "独立项目 · 知识库与工具站", en: "Independent projects · knowledge bases & tools" },
      role: { zh: "设计 / 开发 / 部署", en: "Design / build / deploy" },
      details: {
        zh: "自己搭建并部署了 20+ 个个人网站：HMI Atlas 座舱交互模式库、游戏交互设计知识库、行业问题地图等。持有 PMP 与 CSPM-2 项目管理认证。",
        en: "Built and deployed 20+ personal sites, including the HMI Atlas cockpit pattern library, the Game Interaction Atlas, and an industry problem map. PMP and CSPM-2 certified.",
      },
    },
  ],
  contactCopy: {
    zh: "想聊游戏交互、座舱 HMI，或者你正在做的复杂系统？欢迎直接写邮件，或到 GitHub 找我。",
    en: "Want to talk about game interaction, cockpit HMI, or the complex system you’re building? Email me, or find me on GitHub.",
  } as Localized,
};

/* ------------------------------------------------------------
   9. Floating contact panel copy
   ------------------------------------------------------------ */

export const CONTACT_PANEL = {
  note: {
    zh: "聊聊游戏交互、座舱 HMI，或者你正在做的复杂系统。",
    en: "Talk about game interaction, cockpit HMI, or the complex system you’re building.",
  } as Localized,
};

// Add each post that has both public/ink/<slug>.webp and <slug>-sm.webp.
export const ILLUSTRATED_SLUGS = ["draft-flow-permissions", "multi-ai-review", "feedback-scraper", "state-event-matrix"];

// Each entry pairs with an interactive figure, in order.
export const PROCESS_STEPS = [
  { title: ["收集证据", "Collect"], desc: ["把玩家反馈、对局数据和竞品截图记成资料卡。", "Keep a card for each piece of player feedback, match data, or competitor screen."] },
  { title: ["看清问题", "Observe"], desc: ["找到一个值得追问的状态或边界，回到场景里放大它。", "Pick one state or edge case worth a closer look and magnify it in context."] },
  { title: ["拆层验证", "Experiment"], desc: ["把界面拆成信息、控件与反馈逐层核对，再用原型验证。", "Separate the interface into information, controls, and feedback, then validate with a prototype."] },
  { title: ["沉淀分享", "Publish"], desc: ["把取舍和结论写成文档与文章，留给团队和下一个读者。", "Write the trade-offs and conclusions down for the team and the next reader."] },
] as const;
