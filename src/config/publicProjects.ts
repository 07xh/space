// The only projects promoted on the blog. Standalone pages live in public/projects/.
export const publicProjects = [
  {
    title: "学序",
    status: "Windows 桌面应用",
    description: "把课程、章节和进度核验集中到一个 Windows 学习工作台。",
    image: "/project-media/promo-studyflow.svg",
    alt: "学序产品宣传图",
    href: "/projects/studyflow/",
  },
  {
    title: "校园通 MCP",
    status: "ChatGPT MCP · 可自部署",
    description: "公开源码，可部署到自己的 ChatGPT Sites。查询课程、作业、附件与已接入的校园信息。",
    image: "/project-media/promo-campus-connect.svg",
    alt: "校园通 MCP 对话使用示意图",
    href: "/projects/campus-connect/",
  },
  {
    title: "微信记忆",
    status: "Windows 本地只读工作台 · 滴答清单 · 远程 MCP",
    description: "独立单仓（07xh/wechat-memory）：Windows 本机只读检索授权群与 8 类附件、14 类规则对账滴答清单，并由 Cloudflare 控制面提供隔离 /mcp 与 /ui。",
    image: "/project-media/promo-wechat-task-sync.svg",
    alt: "微信记忆流程：Windows 本地只读检索、滴答清单对账与 Cloudflare 隔离控制面",
    href: "/projects/wechat-task-sync/",
  },
];
