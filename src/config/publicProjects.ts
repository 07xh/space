// The only projects promoted on the blog. Standalone pages live in public/projects/.
export const publicProjects = [
	{
		title: "学序",
		status: "Windows · Tauri 2",
		description:
			"把学习通、知到和雨课堂的网课放进同一个队列。学序会核对平台记录，确认后才标记完成。U校园仅同步进度。",
		highlights: ["托盘运行", "断点续跑", "凭据本机加密"],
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
		status: "ChatGPT · 可自部署",
		description:
			"用 24 项通用工具查学习通课表、待交作业和教师附件。华水另有 12 项扩展，能查空教室、宿舍剩余电量和校园卡余额。",
		highlights: ["36 项只读工具", "每周简报", "附件解析"],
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
		status: "Windows · MCP",
		description:
			"在电脑上搜索微信群聊和附件，把通知与滴答清单逐条核对。改期和取消的消息留给你复核，默认不会改动清单。",
		highlights: ["微信只读", "本地 OCR", "待办去重"],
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
		status: "Windows · 独立 EXE",
		description:
			"在华水青果教务系统里安排首选和备选课，首选满员时按顺序尝试备选。同组只选一门，最后对照已选名单核实教学班。",
		highlights: ["志愿互斥", "结果回读", "离线日志"],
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
