<div align="center">

<img src="public/brand/07xh-ship-192.png" alt="07xh Space Logo" width="88" />

# 07xh Space

**基于成熟 Astro 博客主题源码移植的个人空间与知识站点**

[![Validate upstream-based site](https://github.com/07xh/space/actions/workflows/build.yml/badge.svg)](https://github.com/07xh/space/actions/workflows/build.yml)
[![Deploy Cloudflare Worker](https://github.com/07xh/space/actions/workflows/deploy-preview.yml/badge.svg)](https://github.com/07xh/space/actions/workflows/deploy-preview.yml)
[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](LICENSE)
![Astro](https://img.shields.io/badge/Astro-7.1-BC52EE?logo=astro&logoColor=white)
![Cloudflare Workers](https://img.shields.io/badge/Cloudflare-Workers-F38020?logo=cloudflareworkers&logoColor=white)

[在线访问](https://0701000.xyz) · [项目简介](#项目简介) · [核心特性](#核心特性) · [架构与目录结构](#架构与目录结构) · [快速开始](#快速开始) · [部署与校验](#部署与校验) · [相关文档](#相关文档)

</div>

---

## 项目简介

`07xh Space`（生产域名：[`https://0701000.xyz`](https://0701000.xyz)）是一个 **Source-first（源码优先）** 的 Astro 博客移植项目，而非零散拼凑的自定义样式改版。

- **完整保留上游基座**：以 [`MmzMing/my-blog`](https://github.com/MmzMing/my-blog) 为完整上游基座，保留原有布局、滚动场景、导航、移动端 UI（含 `MobileDock`）及阅读器组件；上游参考修订版本记录在 GitHub Actions 导入记录中。
- **独立内容与配置**：公开 Markdown 文章、项目元数据与自有媒体导入自 [`07xh/Firefly`](https://github.com/07xh/Firefly)，不含源作者文章；个人身份、联系方式、评论、统计与赞赏信息均已禁用或替换为 07xh 独立配置。
- **按需裁剪构建产物**：源主题自带的图库与 PIO 模型素材保留在 Git 中供后续扩展；当对应功能关闭时，构建流程会自动从 `dist/` 中排除相关目录。

> [!NOTE]
> 后续集成阶段参考设计：[`tianshihao2003/dumplingandcakeblog`](https://github.com/tianshihao2003/dumplingandcakeblog)、[`fqzlr/fqzlr-bk`](https://github.com/fqzlr/fqzlr-bk)。项目坚持先完整移植一套连贯主题，避免将不兼容的上游视觉框架局部样式叠加混用。

## 核心特性

- **现代内容栈**：基于 Astro 7、Svelte 5、Tailwind CSS 4 与 MDX，内置 KaTeX 数学公式、Expressive Code 代码块（支持行号与折叠）、Fancybox 画廊、Swup 无刷新过渡与 Pagefind 全站静态搜索。
- **自动化媒体与资源管线**：构建前自动校验文章媒体引用（`check-post-media`）、生成图标与 LQIP 占位图，构建后自动裁剪未启用功能的静态资源并生成 Pagefind 索引。
- **Cloudflare Workers 发布与管理后端**：将原 Pages Functions 整合编译至单一 Cloudflare Worker，静态资源由 Workers Static Assets 托管，并对 `/admin`、`/api/auth/*`、`/api/admin/*` 路由优先走 Worker 处理（支持 GitHub OAuth 登录与内容发布管理）。
- **多端浏览器回归门禁**：CI 在 Chromium 下对桌面端（1440px）、平板端（820px）与移动端（390px）执行端到端与视觉截图校验。

## 架构与目录结构

```mermaid
flowchart LR
    Repo["07xh/space (GitHub)"] --> CI["GitHub Actions (pnpm build + Chromium 校验)"]
    CI --> Worker["Cloudflare Worker (07xh-space-worker)"]
    Worker -->|静态资源| Assets["Workers Static Assets (dist/ + Pagefind)"]
    Worker -->|/admin, /api/auth/*, /api/admin/*| Functions["functions/ (GitHub OAuth & 管理接口)"]
```

```text
space/
├── src/
│   ├── components/        # Astro / Svelte UI 与阅读器组件
│   ├── content/           # Markdown / MDX 博客内容与集合
│   ├── layouts/           # 页面布局模板
│   ├── pages/             # 站点路由页面
│   ├── config/            # 站点与功能开关配置
│   ├── plugins/           # Remark / Rehype 扩展插件
│   ├── styles/            # Tailwind / Stylus 样式表
│   └── i18n/              # 国际化文案
├── functions/             # Cloudflare Worker 路由（admin、auth、content、upload、deployment）
├── public/                # 静态资源、品牌图标（public/brand/）、项目媒体与重定向规则
├── scripts/               # 媒体检查、图标/LQIP 生成、资源裁剪、新建文章与 IndexNow 脚本
├── tests/                 # 自动化与浏览器回归测试
├── docs/                  # Workers 迁移、预览环境与管理后台文档
├── astro.config.mjs       # Astro 构建配置
├── wrangler.jsonc         # Cloudflare Worker 与 Static Assets 配置
└── package.json           # pnpm 脚本与依赖清单
```

## 快速开始

### 环境要求

- Node.js `22`
- pnpm `9.14.4`（仓库通过 `only-allow pnpm` 约束包管理器）

### 安装、检查与本地启动

```sh
pnpm install --frozen-lockfile
pnpm check
pnpm build
pnpm dev
```

### 常用脚本

| 命令 | 说明 |
|---|---|
| `pnpm dev` | 启动 Astro 本地开发服务器 |
| `pnpm check` | 运行 `astro check` 类型与模板检查 |
| `pnpm type-check` | 运行 `tsc --noEmit` TypeScript 检查 |
| `pnpm build` | 执行媒体校验 → 图标/LQIP 生成 → Astro 构建 → 资源裁剪 → Pagefind 索引 |
| `pnpm preview` | 本地预览生产构建产物 |
| `pnpm new-post` | 创建新文章模板 |
| `pnpm check:post-media` | 校验文章引用的本地媒体资源（`check:external-media` 校验远程资源） |
| `pnpm lint` / `pnpm format` | 使用 Biome 检查与格式化 `./src` 代码 |

## 部署与校验

### Cloudflare Workers 部署架构

- **生产域名**：`https://0701000.xyz`（仓库 `07xh/space`）。
- **目标运行时**：Cloudflare Workers + Static Assets（Worker 名称：`07xh-space-worker`），原 Pages Functions 统一编译进单一 Worker。
- **唯一部署入口**：`.github/workflows/deploy-preview.yml`（**Deploy Cloudflare Worker**）。由 GitHub Actions 使用 `pnpm` 构建并执行 `wrangler deploy`，**不使用** Cloudflare Builds / Git 自动集成。
- **回滚与切换注意**：原有的独立 Cloudflare Pages 项目仅作为 DNS 迁移期间的回滚快照，不再接收自动部署；代码提交本身**不会**自动切换正式域名，切流前需确认 Worker Secrets、正式域名绑定与 GitHub OAuth 登录配置。

### CI 验证门禁

- **构建与多端浏览器验收**（`build.yml`）：执行 Astro 类型检查与生产构建后，在 Chromium 下按 `1440px`（桌面）、`820px`（平板）、`390px`（移动）三个视口运行自动化测试，覆盖原生 `MobileDock` 展开、项目与动态内容、Fancybox 画廊、旧版 `/posts/` 重定向、主公共媒体及布局溢出，并上传真实浏览器截图供人工复核。
- **认证与管理后端校验**（`auth-validation.yml`、`validate-preview-admin.yml`）：验证管理员鉴权与 Workers 发布后端。
- Pull Request 仅执行校验，不触发生产部署；仅 `main` 分支上的 Worker 工作流会更新生产环境。

## 相关文档

- [Cloudflare Workers 迁移与回滚指南](docs/workers-migration.md)
- [Cloudflare 预览环境说明](docs/cloudflare-preview.md)
- [预览发布管理后台说明](docs/preview-publishing-admin.md)
- [上游移植记录 (UPSTREAM_PORT)](UPSTREAM_PORT.md)
- [贡献指南 (CONTRIBUTING)](CONTRIBUTING.md)

## 开源协议与致谢

本项目遵循 [MIT License](LICENSE) 开源协议，并完整保留原始上游项目的版权声明（`Copyright (c) 2024 saicaca`、`Copyright (c) 2025 CuteLeaf`）。
上游主题实现致谢 [`MmzMing/my-blog`](https://github.com/MmzMing/my-blog)。
