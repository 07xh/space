// The only projects promoted on the blog. Standalone pages live in public/projects/.
export const publicProjects = [
	{
		title: "学序",
		status: "Windows 桌面应用 · Tauri 2 · GPL-3.0",
		description:
			"Tauri 2 + Python Sidecar 零端口多平台网课桌面端：统一管理学习通、知到、雨课堂与 U校园，支持三态真落库核验、托盘静默挂机与本地断点续跑。",
		image: "/project-media/promo-studyflow.svg",
		alt: "学序产品宣传图",
		href: "/projects/studyflow/",
		catalog: {
			illustration: "player",
			platform: "Windows · Tauri 2",
			summary: "四平台网课统一托盘挂机工作台，上报/回读/确认三态真落库核验。",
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
		status: "Windows 独立 EXE · 纯 HTTP 协议引擎",
		description:
			"面向华水青果教务系统的纯 HTTP 协议级抢课引擎：±50ms 校时与 TLS 预热、双层防封令牌桶、3 门课 0.67s 并发流水线与 SQLite WAL 防误选核验。",
		image: "/project-media/promo-kingo-assistant.svg",
		alt: "KingoAssistant 华水青果全自动抢课桌面端核心引擎与 12 项功能一览",
		href: "/projects/kingo-assistant/",
		catalog: {
			illustration: "key",
			platform: "Windows",
			summary:
				"华水青果纯 HTTP 抢课引擎：0.07s 首枪、双层防封令牌桶与 WAL 防误选核验。",
		},
	},
];
