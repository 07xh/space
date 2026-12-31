// The only projects promoted on the blog. Standalone pages live in public/projects/.
export const publicProjects = [
	{
		title: "学序",
		status: "Windows 桌面应用",
		description: "把课程、章节和进度核验集中到一个 Windows 学习工作台。",
		image: "/project-media/promo-studyflow.svg",
		alt: "学序产品宣传图",
		href: "/projects/studyflow/",
		catalog: {
			illustration: "player",
			platform: "Windows",
			summary: "把四个平台的网课放在一个窗口，逐章核对学习进度。",
		},
	},
	{
		title: "校园通 MCP",
		status: "只读 MCP · 可自部署",
		description:
			"公开源码，支持 ChatGPT Sites 与标准 OAuth MCP 自部署。36 项只读工具涵盖所有高校通用的学习通查询（24 项）与可选的华水公告、青果教务及一卡通扩展（12 项）。",
		image: "/project-media/promo-campus-connect.svg",
		alt: "校园通 MCP 对话使用示意图",
		href: "/projects/campus-connect/",
		catalog: {
			illustration: "cap",
			platform: "ChatGPT · MCP",
			summary:
				"36 项只读工具：通用学习通课表/作业/附件查询，并可选扩展华水教务与一卡通。",
		},
	},
	{
		title: "微信记忆",
		status: "Windows 本地只读工作台 · 滴答清单 · 远程 MCP",
		description:
			"独立单仓（07xh/wechat-memory）：Windows 本机只读检索授权群与 8 类附件、14 类规则对账滴答清单，并由 Cloudflare 控制面提供隔离 /mcp 与 /ui。",
		image: "/project-media/promo-wechat-task-sync.svg",
		alt: "微信记忆流程：Windows 本地只读检索、滴答清单对账与 Cloudflare 隔离控制面",
		href: "/projects/wechat-task-sync/",
		catalog: {
			illustration: "chat",
			platform: "Windows · MCP",
			summary: "本地检索微信群聊和文件，把待办同步到滴答清单。",
		},
	},
	{
		title: "KingoAssistant",
		status: "Windows 独立 EXE · 纯 HTTP 桌面端",
		description:
			"面向华水青果教务系统的毫秒级纯 HTTP 抢课桌面端：13 ms 字节级目录解析、TLS 长连接复用、志愿互斥组与 4 项离线凭证门禁。",
		image: "/project-media/promo-kingo-assistant.svg",
		alt: "KingoAssistant 华水青果全自动抢课桌面端核心引擎与 12 项功能一览",
		href: "/projects/kingo-assistant/",
		catalog: {
			illustration: "key",
			platform: "Windows",
			summary: "华水青果选课助手，首选课满员时按志愿顺序尝试备选课。",
		},
	},
];
