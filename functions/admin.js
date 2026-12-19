// 1:1 in-place publishing workspace for 07xh/space, faithful to 07xh_space.html.
// Wired to /api/allPostMeta.json, /api/admin/content, /api/admin/upload,
// /api/admin/deployment and GitHub OAuth under strict nonce CSP.
import { privateJson, requirePreviewAdmin } from "../src/lib/preview-admin-auth.js";
import { usesGitHubLogin, refreshTrustedSessionCookie } from "../src/lib/github-admin-auth.js";

const HTML = String.raw`<!doctype html>
<html lang="zh-CN" data-theme="light">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width,initial-scale=1">
  <meta name="robots" content="noindex,nofollow">
  <title>07xh Space — 博客与就地管理后台</title>
  <style nonce="__NONCE__">
    :root {
      color-scheme: light;
      /* Apple 液态玻璃 + 晴空珠光渐变氛围 */
      --canvas: #eaf0f8;
      --surface: rgba(255, 255, 255, 0.62);
      --surface-solid: rgba(252, 253, 255, 0.92);
      --surface-muted: rgba(255, 255, 255, 0.52);
      --surface-hover: rgba(255, 255, 255, 0.82);
      --glass: rgba(255, 255, 255, 0.66);
      --glass-highlight: rgba(255, 255, 255, 0.88);
      --dock-bg: rgba(28, 30, 38, 0.76);
      --dock-text: #f5f7fa;
      --dock-muted: rgba(245, 247, 250, 0.72);
      --dock-border: rgba(255, 255, 255, 0.22);

      --border: rgba(255, 255, 255, 0.72);
      --border-outer: rgba(20, 34, 58, 0.07);
      --border-strong: rgba(20, 34, 58, 0.14);

      --text: #16181d;
      --text-secondary: #4a5160;
      --text-muted: #687182;

      --accent: #0071e3;
      --accent-ink: #ffffff;
      --accent-blue: #0071e3;
      --accent-blue-soft: rgba(0, 113, 227, 0.10);
      --accent-pin: #d6453a;
      --accent-pin-soft: rgba(214, 69, 58, 0.10);
      --accent-amber: #b86e0c;
      --accent-amber-soft: rgba(184, 110, 12, 0.12);

      --shadow-card:
        inset 0 1px 0 var(--glass-highlight),
        0 10px 30px -14px rgba(24, 42, 74, 0.13),
        0 1px 3px rgba(24, 42, 74, 0.04);
      --shadow-card-hover:
        inset 0 1px 0 rgba(255, 255, 255, 0.96),
        0 18px 42px -16px rgba(24, 42, 74, 0.20),
        0 2px 6px rgba(24, 42, 74, 0.05);
      --shadow-pill:
        inset 0 1px 0 rgba(255, 255, 255, 0.92),
        0 6px 20px -8px rgba(24, 42, 74, 0.14),
        0 0 0 1px rgba(20, 34, 58, 0.06);
      --shadow-dock:
        inset 0 1px 0 rgba(255, 255, 255, 0.24),
        0 20px 48px -10px rgba(10, 18, 34, 0.42),
        0 4px 12px rgba(10, 18, 34, 0.18);

      --radius-xl: 26px;
      --radius-lg: 20px;
      --radius-md: 16px;
      --radius-sm: 12px;
      --max-w: 1080px;
      --font-sans: -apple-system, BlinkMacSystemFont, "SF Pro Display", "SF Pro Text", "Inter", "PingFang SC", "Hiragino Sans GB", "Microsoft YaHei", sans-serif;
      --font-mono: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace;
    }

    html[data-theme="dark"] {
      color-scheme: dark;
      --canvas: #090d16;
      --surface: rgba(24, 29, 42, 0.56);
      --surface-solid: rgba(22, 26, 36, 0.92);
      --surface-muted: rgba(255, 255, 255, 0.05);
      --surface-hover: rgba(255, 255, 255, 0.10);
      --glass: rgba(24, 29, 42, 0.62);
      --glass-highlight: rgba(255, 255, 255, 0.14);
      --dock-bg: rgba(34, 38, 52, 0.78);
      --dock-text: #f2f5fa;
      --dock-muted: rgba(242, 245, 250, 0.68);
      --dock-border: rgba(255, 255, 255, 0.16);

      --border: rgba(255, 255, 255, 0.11);
      --border-outer: rgba(255, 255, 255, 0.08);
      --border-strong: rgba(255, 255, 255, 0.20);

      --text: #f2f4f8;
      --text-secondary: #b4bccb;
      --text-muted: #848e9f;

      --accent: #3b9cff;
      --accent-ink: #08101c;
      --accent-blue: #52a9ff;
      --accent-blue-soft: rgba(82, 169, 255, 0.16);
      --accent-pin: #ff7e72;
      --accent-pin-soft: rgba(255, 126, 114, 0.16);
      --accent-amber: #f2bb63;
      --accent-amber-soft: rgba(242, 187, 99, 0.16);

      --shadow-card:
        inset 0 1px 0 var(--glass-highlight),
        0 14px 36px -14px rgba(0, 0, 0, 0.58);
      --shadow-card-hover:
        inset 0 1px 0 rgba(255, 255, 255, 0.22),
        0 22px 48px -14px rgba(0, 0, 0, 0.72);
      --shadow-pill:
        inset 0 1px 0 rgba(255, 255, 255, 0.18),
        0 10px 28px -8px rgba(0, 0, 0, 0.55),
        0 0 0 1px rgba(255, 255, 255, 0.08);
      --shadow-dock:
        inset 0 1px 0 rgba(255, 255, 255, 0.22),
        0 24px 56px -10px rgba(0, 0, 0, 0.78);
    }

    *, *::before, *::after { box-sizing: border-box; }
    [hidden] { display: none !important; }
    :focus-visible { outline: 2px solid var(--accent-blue); outline-offset: 2px; }

    html, body {
      margin: 0;
      padding: 0;
      min-height: 100%;
      background-color: var(--canvas);
      background-attachment: fixed;
      background-image:
        radial-gradient(circle at 12% 10%, rgba(145, 195, 255, 0.56), transparent 44%),
        radial-gradient(circle at 86% 12%, rgba(206, 190, 252, 0.48), transparent 46%),
        radial-gradient(circle at 76% 88%, rgba(154, 224, 214, 0.42), transparent 48%),
        radial-gradient(circle at 18% 82%, rgba(255, 216, 196, 0.36), transparent 44%);
      color: var(--text);
      font-family: var(--font-sans);
      font-size: 15px;
      line-height: 1.6;
      -webkit-font-smoothing: antialiased;
      transition: background-color 260ms cubic-bezier(0.22, 1, 0.36, 1), color 220ms cubic-bezier(0.22, 1, 0.36, 1);
    }

    html[data-theme="dark"] body {
      background-image:
        radial-gradient(circle at 14% 10%, rgba(44, 108, 210, 0.30), transparent 46%),
        radial-gradient(circle at 86% 14%, rgba(112, 78, 198, 0.24), transparent 48%),
        radial-gradient(circle at 74% 88%, rgba(32, 138, 150, 0.20), transparent 48%),
        radial-gradient(circle at 18% 84%, rgba(68, 92, 148, 0.22), transparent 44%);
    }

    button, input, textarea, select { font-family: inherit; font-size: inherit; color: inherit; }
    button:disabled, input:disabled, textarea:disabled, select:disabled { opacity: 0.5; cursor: not-allowed; }
    a { color: var(--accent-blue); text-decoration: none; }
    a:hover { text-decoration: underline; }
    .tabular { font-variant-numeric: tabular-nums; }
    .mono { font-family: var(--font-mono); }

    /* 悬浮三段胶囊导航 */
    .top-nav-wrap {
      position: sticky;
      top: 0;
      z-index: 50;
      padding: 16px 20px 8px;
      pointer-events: none;
    }

    .top-nav {
      max-width: var(--max-w);
      margin: 0 auto;
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 12px;
    }

    .nav-pill {
      pointer-events: auto;
      display: inline-flex;
      align-items: center;
      gap: 4px;
      height: 46px;
      padding: 0 7px;
      border-radius: 999px;
      background: var(--glass);
      backdrop-filter: blur(26px) saturate(190%);
      -webkit-backdrop-filter: blur(26px) saturate(190%);
      border: 1px solid var(--border);
      box-shadow: var(--shadow-pill);
    }

    .brand-pill {
      padding: 0 16px;
      gap: 8px;
      cursor: pointer;
      font-size: 15px;
      font-weight: 700;
      letter-spacing: -0.025em;
      color: var(--text);
    }

    .brand-mark {
      width: 8px;
      height: 8px;
      border-radius: 50%;
      background: var(--text);
    }

    .nav-link {
      height: 32px;
      padding: 0 13px;
      border: none;
      border-radius: 999px;
      background: transparent;
      color: var(--text-secondary);
      font-size: 14px;
      font-weight: 500;
      cursor: pointer;
      white-space: nowrap;
      transition: background-color 150ms ease, color 150ms ease;
    }

    .nav-link:hover { color: var(--text); background: var(--surface-hover); }
    .nav-link.active { background: var(--surface); color: var(--text); box-shadow: 0 1px 3px rgba(0, 0, 0, 0.06); }
    html[data-theme="dark"] .nav-link.active { background: var(--surface-hover); box-shadow: none; }

    .nav-dropdown-wrap { position: relative; }
    .nav-dropdown {
      position: absolute;
      top: calc(100% + 10px);
      left: 0;
      min-width: 148px;
      padding: 6px;
      border-radius: 14px;
      background: var(--surface-solid);
      backdrop-filter: blur(26px) saturate(180%);
      -webkit-backdrop-filter: blur(26px) saturate(180%);
      border: 1px solid var(--border);
      box-shadow: var(--shadow-card-hover);
      display: none;
      z-index: 60;
    }
    .nav-dropdown.open { display: block; }
    .dropdown-item {
      width: 100%;
      padding: 8px 11px;
      border: none;
      border-radius: 9px;
      background: transparent;
      color: var(--text-secondary);
      font-size: 13px;
      text-align: left;
      cursor: pointer;
      transition: background-color 140ms ease, color 140ms ease;
    }
    .dropdown-item:hover { background: var(--surface-hover); color: var(--text); }

    .icon-btn {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      gap: 6px;
      height: 32px;
      min-width: 32px;
      padding: 0 10px;
      border: none;
      border-radius: 999px;
      background: transparent;
      color: var(--text-secondary);
      font-size: 13px;
      font-weight: 500;
      cursor: pointer;
      text-decoration: none;
      white-space: nowrap;
      transition: background-color 150ms ease, color 150ms ease;
    }
    .icon-btn:hover { background: var(--surface-hover); color: var(--text); text-decoration: none; }
    .icon-btn.danger:hover { color: var(--accent-pin); background: var(--accent-pin-soft); }

    .kbd {
      font-size: 12px;
      color: var(--text-muted);
      padding: 1px 6px;
      border-radius: 6px;
      background: var(--surface-muted);
      border: 1px solid var(--border);
    }

    /* 主容器 */
    .main-container {
      max-width: var(--max-w);
      margin: 0 auto;
      padding: 18px 20px 118px;
    }

    /* Bento 卡片基础 */
    .card {
      background: var(--surface);
      backdrop-filter: blur(28px) saturate(180%);
      -webkit-backdrop-filter: blur(28px) saturate(180%);
      border: 1px solid var(--border);
      border-radius: var(--radius-xl);
      box-shadow: var(--shadow-card);
      transition: box-shadow 220ms cubic-bezier(0.22, 1, 0.36, 1), border-color 200ms ease, transform 220ms cubic-bezier(0.22, 1, 0.36, 1), background-color 200ms ease;
    }

    /* 首屏非对称 Bento */
    .hero-bento {
      display: grid;
      grid-template-columns: 1.55fr 1fr;
      gap: 16px;
      margin-bottom: 18px;
    }

    .hero-card {
      padding: 32px 34px;
      display: flex;
      flex-direction: column;
      justify-content: space-between;
      gap: 24px;
    }

    .hero-card h1 {
      margin: 0;
      font-size: clamp(2rem, 3.8vw, 2.75rem);
      font-weight: 700;
      line-height: 1.12;
      letter-spacing: -0.04em;
      color: var(--text);
    }

    .hero-bio {
      margin: 12px 0 0;
      max-width: 48ch;
      font-size: 15.5px;
      line-height: 1.7;
      color: var(--text-secondary);
    }

    .hero-actions {
      display: flex;
      align-items: center;
      gap: 10px;
      flex-wrap: wrap;
    }

    .btn-primary {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      gap: 6px;
      height: 38px;
      padding: 0 18px;
      border: none;
      border-radius: 999px;
      background: var(--accent);
      color: var(--accent-ink);
      font-size: 14px;
      font-weight: 500;
      cursor: pointer;
      white-space: nowrap;
      text-decoration: none;
      transition: opacity 150ms ease, transform 150ms ease;
    }
    .btn-primary:hover:not(:disabled) { opacity: 0.88; transform: translateY(-1px); text-decoration: none; }

    .btn-ghost {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      gap: 6px;
      height: 38px;
      padding: 0 16px;
      border: 1px solid var(--border-strong);
      border-radius: 999px;
      background: transparent;
      color: var(--text);
      font-size: 14px;
      font-weight: 500;
      cursor: pointer;
      white-space: nowrap;
      text-decoration: none;
      transition: background-color 150ms ease;
    }
    .btn-ghost:hover:not(:disabled) { background: var(--surface-hover); text-decoration: none; }

    .btn-sm { height: 34px; font-size: 13px; padding: 0 14px; }

    /* 右侧站点状态与快捷控制卡 */
    .status-card {
      padding: 24px 26px;
      display: flex;
      flex-direction: column;
      justify-content: space-between;
      gap: 16px;
    }

    .status-card-head {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 8px;
    }

    .status-card-title {
      font-size: 14px;
      font-weight: 600;
      color: var(--text);
      display: inline-flex;
      align-items: center;
      gap: 8px;
    }

    .live-dot {
      width: 7px;
      height: 7px;
      border-radius: 50%;
      background: var(--accent-blue);
      flex-shrink: 0;
    }
    .live-dot.dirty { background: var(--accent-amber); }

    .stat-row {
      display: grid;
      grid-template-columns: repeat(3, minmax(0, 1fr));
      gap: 10px;
    }

    .stat-box {
      padding: 14px 13px;
      border-radius: 18px;
      background: var(--surface-muted);
      border: 1px solid var(--border);
      box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.55);
      width: 100%;
      text-align: left;
      cursor: pointer;
      transition: transform 150ms cubic-bezier(0.22, 1, 0.36, 1), background-color 150ms ease, border-color 150ms ease, box-shadow 150ms ease;
    }
    .stat-box:hover {
      background: var(--surface-hover);
      border-color: var(--border-strong);
      transform: translateY(-2px);
      box-shadow: 0 8px 20px -10px rgba(24, 42, 74, 0.16);
    }

    .stat-num {
      font-size: 22px;
      font-weight: 700;
      letter-spacing: -0.03em;
      line-height: 1.1;
      color: var(--text);
    }
    .stat-lbl { margin-top: 4px; font-size: 13px; color: var(--text-muted); }

    .status-meta {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 8px;
      font-size: 13px;
      color: var(--text-muted);
      padding-top: 12px;
      border-top: 1px solid var(--border);
    }

    /* 区块头与项目 Bento */
    .section-head {
      display: flex;
      align-items: baseline;
      justify-content: space-between;
      gap: 12px;
      margin: 28px 2px 12px;
    }
    .section-head.tight { margin-top: 4px; }
    .section-head h2 { margin: 0; font-size: 17px; font-weight: 600; letter-spacing: -0.02em; }

    .text-link {
      border: none;
      background: transparent;
      color: var(--text-muted);
      font-size: 13px;
      cursor: pointer;
      padding: 4px 8px;
      border-radius: 8px;
      text-decoration: none;
      transition: background-color 140ms ease, color 140ms ease;
    }
    .text-link:hover { background: var(--surface-hover); color: var(--text); text-decoration: none; }

    .projects-bento {
      display: grid;
      grid-template-columns: 1.25fr 1fr 1fr;
      gap: 16px;
    }

    .project-card {
      padding: 22px 24px;
      display: flex;
      flex-direction: column;
      justify-content: space-between;
      gap: 18px;
      text-align: left;
      text-decoration: none;
      color: inherit;
      cursor: pointer;
    }
    .project-card:hover {
      box-shadow: var(--shadow-card-hover);
      border-color: var(--border-strong);
      transform: translateY(-2px);
      text-decoration: none;
    }

    .project-title-row { display: flex; align-items: baseline; justify-content: space-between; gap: 8px; }
    .project-title { margin: 0; font-size: 16px; font-weight: 600; letter-spacing: -0.015em; }
    .project-state { font-size: 13px; color: var(--accent-blue); font-weight: 500; white-space: nowrap; }
    .project-desc { margin: 8px 0 0; font-size: 14px; line-height: 1.6; color: var(--text-secondary); }
    .project-foot {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 10px;
      padding-top: 12px;
      border-top: 1px solid var(--border);
      font-size: 13px;
      color: var(--text-muted);
    }

    /* 主内容双栏 */
    .content-grid {
      display: grid;
      grid-template-columns: 1.65fr 1fr;
      gap: 16px;
      align-items: start;
      margin-top: 18px;
    }

    .panel-card { padding: 22px 26px; }
    .panel-card.narrow-panel { max-width: 720px; }

    .panel-head {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 12px;
      flex-wrap: wrap;
      padding-bottom: 14px;
      border-bottom: 1px solid var(--border);
    }
    .panel-head h2 { margin: 0; font-size: 17px; font-weight: 600; letter-spacing: -0.02em; }
    .panel-count { font-weight: 400; font-size: 14px; color: var(--text-muted); }

    .panel-foot-link { padding-top: 12px; display: flex; justify-content: flex-end; }

    /* 首页精简文章行 */
    .compact-post-row {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 14px;
      padding: 13px 10px;
      margin: 0 -10px;
      border-bottom: 1px solid var(--border);
      border-radius: 12px;
      cursor: pointer;
      transition: background-color 140ms ease;
    }
    .compact-post-row:last-child { border-bottom: none; }
    .compact-post-row:hover { background: var(--surface-muted); }
    .compact-post-row.is-draft {
      border: 1px dashed var(--border-strong);
      margin: 6px -10px;
      background: var(--surface-muted);
    }

    .compact-post-main { display: flex; align-items: center; gap: 8px; min-width: 0; flex: 1; }
    .compact-post-main .post-title-btn {
      overflow: hidden;
      text-overflow: ellipsis;
      white-space: nowrap;
      font-size: 14.5px;
      font-weight: 500;
    }
    .compact-post-right {
      display: flex;
      align-items: center;
      gap: 10px;
      flex-shrink: 0;
      font-size: 13px;
      color: var(--text-muted);
    }

    /* 完整文章列表行 */
    .post-row {
      position: relative;
      padding: 16px 10px;
      margin: 0 -10px;
      border-bottom: 1px solid var(--border);
      border-radius: var(--radius-md);
      transition: background-color 150ms ease;
    }
    .post-row:last-child { border-bottom: none; }
    .post-row:hover { background: var(--surface-muted); }
    .post-row.is-draft {
      background: var(--surface-muted);
      border: 1px dashed var(--border-strong);
      margin: 8px -10px;
    }

    .post-title-line { display: flex; align-items: center; gap: 8px; flex-wrap: wrap; }
    .pin-dot { width: 6px; height: 6px; border-radius: 50%; background: var(--accent-pin); flex-shrink: 0; }

    .post-title-btn {
      padding: 0;
      border: none;
      background: transparent;
      text-align: left;
      font-size: 15.5px;
      font-weight: 600;
      color: var(--text);
      cursor: pointer;
      transition: color 140ms ease;
    }
    .post-title-btn:hover { color: var(--accent-blue); }

    .state-note { font-size: 13px; font-weight: 500; }
    .state-note.pin { color: var(--accent-pin); }
    .state-note.draft { color: var(--accent-amber); }

    .post-excerpt { margin: 5px 0 0; font-size: 14px; line-height: 1.6; color: var(--text-secondary); }

    .post-meta-bar {
      margin-top: 8px;
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 10px;
      flex-wrap: wrap;
      font-size: 13px;
      color: var(--text-muted);
    }
    .post-meta-left { display: flex; align-items: center; gap: 10px; flex-wrap: wrap; }

    .cat-python { color: var(--accent-blue); }
    .cat-reverse { color: var(--accent-pin); }
    .cat-dev { color: var(--text-secondary); }
    .cat-study { color: var(--accent-amber); }

    .row-actions { display: inline-flex; align-items: center; gap: 2px; opacity: 0.72; transition: opacity 140ms ease; }
    .post-row:hover .row-actions, .dynamic-item:hover .row-actions, .archive-item:hover .row-actions { opacity: 1; }

    body[data-mode="visitor"] .admin-only { display: none !important; }

    .mini-btn {
      height: 26px;
      padding: 0 8px;
      border: none;
      border-radius: 7px;
      background: transparent;
      color: var(--text-secondary);
      font-size: 13px;
      cursor: pointer;
      white-space: nowrap;
      text-decoration: none;
      transition: background-color 140ms ease, color 140ms ease;
    }
    .mini-btn:hover:not(:disabled) { background: var(--surface-hover); color: var(--text); text-decoration: none; }
    .mini-btn.danger:hover:not(:disabled) { color: var(--accent-pin); background: var(--accent-pin-soft); }
    .mini-btn.tall { height: 34px; padding: 0 12px; }

    /* 动态项 */
    .dynamic-item { padding: 13px 0; border-bottom: 1px solid var(--border); cursor: pointer; }
    .dynamic-item:last-child { border-bottom: none; padding-bottom: 2px; }
    .dynamic-text { margin: 0; font-size: 14px; line-height: 1.58; color: var(--text); }
    .dynamic-foot {
      margin-top: 6px;
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 8px;
      font-size: 13px;
      color: var(--text-muted);
    }

    /* 筛选栏与分页 */
    .posts-toolbar {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 10px;
      flex-wrap: wrap;
      padding: 14px 0 8px;
    }

    .cat-tabs { display: inline-flex; align-items: center; gap: 4px; flex-wrap: wrap; }
    .cat-tab {
      height: 30px;
      padding: 0 12px;
      border: 1px solid transparent;
      border-radius: 999px;
      background: transparent;
      color: var(--text-secondary);
      font-size: 13px;
      font-weight: 500;
      cursor: pointer;
    }
    .cat-tab:hover { background: var(--surface-hover); color: var(--text); }
    .cat-tab.active { background: var(--accent); color: var(--accent-ink); }

    .inline-search {
      flex: 1;
      min-width: 190px;
      max-width: 300px;
      height: 34px;
      padding: 0 12px;
      border-radius: 999px;
      border: 1px solid var(--border-strong);
      background: var(--surface-muted);
      color: var(--text);
      font-size: 13px;
      outline: none;
    }
    .inline-search:focus { border-color: var(--accent-blue); background: var(--surface); }

    .pagination-bar {
      margin-top: 14px;
      padding-top: 12px;
      border-top: 1px solid var(--border);
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 10px;
      font-size: 13px;
      color: var(--text-muted);
    }
    .pagination-btns { display: flex; gap: 6px; }

    .archive-year { margin: 20px 0 8px; font-size: 15px; font-weight: 600; }
    .archive-item {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 12px;
      padding: 10px 8px;
      margin: 0 -8px;
      border-bottom: 1px solid var(--border);
      border-radius: 9px;
    }
    .archive-item:hover { background: var(--surface-muted); }
    .archive-left { display: flex; align-items: center; gap: 10px; min-width: 0; }
    .archive-date { font-size: 13px; color: var(--text-muted); }
    .archive-title-btn { font-size: 14.5px; font-weight: 500; }

    /* 独立全宽编辑页（1:1 复刻 07xh_space.html） */
    .editor-page-head {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 12px;
      flex-wrap: wrap;
      margin-bottom: 16px;
    }
    .editor-head-group { display: flex; align-items: center; gap: 10px; flex-wrap: wrap; }
    .editor-meta-txt { font-size: 13px; color: var(--text-muted); }

    .editor-page-grid {
      display: grid;
      grid-template-columns: minmax(0, 1fr) 300px;
      gap: 16px;
      align-items: start;
    }

    .editor-canvas-card {
      padding: 26px 28px;
      display: flex;
      flex-direction: column;
      gap: 14px;
      min-width: 0;
    }

    .editor-title-input {
      width: 100%;
      border: none;
      background: transparent;
      outline: none;
      font-size: clamp(1.45rem, 2.4vw, 1.95rem);
      font-weight: 700;
      letter-spacing: -0.03em;
      color: var(--text);
      padding: 4px 0;
    }

    .editor-excerpt-input {
      width: 100%;
      border: none;
      border-bottom: 1px solid var(--border);
      background: transparent;
      outline: none;
      font-size: 14.5px;
      color: var(--text-secondary);
      padding: 4px 0 12px;
    }

    .editor-toolbar-row {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 10px;
      flex-wrap: wrap;
    }

    .snippet-bar { display: inline-flex; align-items: center; gap: 4px; flex-wrap: wrap; }

    .editor-stage { display: grid; grid-template-columns: 1fr; gap: 14px; min-height: 54vh; }
    .editor-stage.split { grid-template-columns: 1fr 1fr; }

    .editor-full-textarea {
      width: 100%;
      min-height: 54vh;
      max-height: 72vh;
      padding: 16px 18px;
      border-radius: 16px;
      border: 1px solid var(--border);
      background: var(--surface-muted);
      color: var(--text);
      font-family: var(--font-mono);
      font-size: 13.5px;
      line-height: 1.75;
      tab-size: 2;
      outline: none;
      resize: vertical;
    }
    .editor-full-textarea:focus { border-color: var(--accent-blue); background: var(--surface); }

    .editor-full-preview {
      min-height: 54vh;
      max-height: 72vh;
      padding: 16px 20px;
      border-radius: 16px;
      border: 1px solid var(--border);
      background: var(--surface-muted);
      font-size: 14.5px;
      line-height: 1.8;
      overflow-y: auto;
      overflow-wrap: anywhere;
    }
    .editor-full-preview :first-child { margin-top: 0; }
    .editor-full-preview code { font-family: var(--font-mono); font-size: 13px; padding: 1px 5px; border-radius: 5px; background: var(--surface-hover); }
    .editor-full-preview pre { padding: 12px 14px; border-radius: 10px; background: var(--surface); border: 1px solid var(--border); overflow-x: auto; white-space: pre-wrap; }
    .editor-full-preview pre code { background: transparent; padding: 0; }
    .editor-full-preview img { max-width: 100%; height: auto; border-radius: 10px; display: block; margin: 8px 0; }
    .editor-full-preview blockquote { border-left: 3px solid var(--accent-blue); padding-left: 12px; color: var(--text-secondary); margin: 8px 0; }

    .editor-side-card {
      padding: 20px 22px;
      display: flex;
      flex-direction: column;
      gap: 14px;
    }
    .side-title { font-size: 14px; font-weight: 600; padding-bottom: 10px; border-bottom: 1px solid var(--border); }

    .field { display: flex; flex-direction: column; gap: 6px; }
    .field label { font-size: 13px; font-weight: 500; color: var(--text-secondary); }
    .input, .select {
      width: 100%;
      padding: 9px 12px;
      border-radius: 10px;
      border: 1px solid var(--border-strong);
      background: var(--surface-muted);
      color: var(--text);
      font-size: 14px;
      outline: none;
    }
    .input:focus, .select:focus { border-color: var(--accent-blue); background: var(--surface); }
    .check-row { display: flex; align-items: center; gap: 8px; font-size: 14px; cursor: pointer; padding-top: 4px; }

    .status-box {
      margin: 0;
      padding: 10px 12px;
      border-radius: 12px;
      border: 1px solid var(--border);
      background: var(--surface-muted);
      font-size: 13px;
      color: var(--text-secondary);
      overflow-wrap: anywhere;
    }
    .status-box[data-error="true"] {
      background: var(--accent-pin-soft);
      border-color: rgba(214, 69, 58, 0.3);
      color: var(--accent-pin);
    }

    .segmented {
      display: inline-flex;
      padding: 2px;
      border-radius: 999px;
      background: var(--surface-muted);
      border: 1px solid var(--border);
    }
    .seg-btn {
      height: 28px;
      padding: 0 12px;
      border: none;
      border-radius: 999px;
      background: transparent;
      color: var(--text-secondary);
      font-size: 13px;
      font-weight: 500;
      cursor: pointer;
    }
    .seg-btn.active { background: var(--surface-solid); color: var(--text); box-shadow: 0 1px 3px rgba(0, 0, 0, 0.08); }

    /* 底部悬浮管理 Dock */
    .admin-dock-wrap {
      position: fixed;
      left: 50%;
      bottom: 20px;
      transform: translateX(-50%);
      z-index: 55;
      max-width: calc(100vw - 24px);
    }
    .admin-dock {
      display: flex;
      align-items: center;
      gap: 4px;
      padding: 7px;
      border-radius: 999px;
      background: var(--dock-bg);
      color: var(--dock-text);
      backdrop-filter: blur(28px) saturate(190%);
      -webkit-backdrop-filter: blur(28px) saturate(190%);
      box-shadow: var(--shadow-dock);
      border: 1px solid var(--dock-border);
      overflow-x: auto;
    }
    .dock-btn {
      display: inline-flex;
      align-items: center;
      gap: 5px;
      height: 34px;
      padding: 0 12px;
      border: none;
      border-radius: 999px;
      background: transparent;
      color: var(--dock-muted);
      font-size: 13px;
      font-weight: 500;
      cursor: pointer;
      white-space: nowrap;
      transition: background-color 140ms ease, color 140ms ease;
    }
    .dock-btn:hover { color: var(--dock-text); background: rgba(255, 255, 255, 0.10); }
    .dock-btn.active { background: rgba(255, 255, 255, 0.16); color: #ffffff; }
    .dock-btn.cta { background: rgba(255, 255, 255, 0.94); color: #111318; font-weight: 600; }
    .dock-btn.cta:hover { background: #e4e4e7; color: #18181b; }
    .dock-sep { width: 1px; height: 18px; background: rgba(255, 255, 255, 0.16); margin: 0 3px; flex-shrink: 0; }

    /* 访客视角返回浮标 */
    .visitor-return-pill {
      display: none;
      position: fixed;
      right: 20px;
      bottom: 20px;
      z-index: 55;
      height: 38px;
      padding: 0 15px;
      border: 1px solid var(--border-strong);
      border-radius: 999px;
      background: var(--glass);
      backdrop-filter: blur(16px);
      color: var(--text);
      font-size: 13px;
      font-weight: 500;
      cursor: pointer;
      box-shadow: var(--shadow-card-hover);
    }
    body[data-mode="visitor"] .admin-dock-wrap { display: none; }
    body[data-mode="visitor"] .visitor-return-pill { display: inline-flex; align-items: center; gap: 6px; }

    /* 抽屉与弹窗 */
    .overlay {
      position: fixed;
      inset: 0;
      z-index: 90;
      background: rgba(0, 0, 0, 0.30);
      backdrop-filter: blur(5px);
      display: none;
      justify-content: flex-end;
    }
    .overlay.open { display: flex; }
    .overlay.center { justify-content: center; align-items: center; padding: 20px; }

    .drawer {
      width: min(460px, 100vw);
      height: 100%;
      background: var(--surface-solid);
      backdrop-filter: blur(32px) saturate(180%);
      -webkit-backdrop-filter: blur(32px) saturate(180%);
      border-left: 1px solid var(--border);
      display: flex;
      flex-direction: column;
      box-shadow: var(--shadow-dock);
      animation: slideIn 220ms cubic-bezier(0.22, 1, 0.36, 1);
    }
    @keyframes slideIn { from { transform: translateX(24px); opacity: 0.7; } to { transform: translateX(0); opacity: 1; } }

    .drawer-head {
      padding: 18px 22px;
      border-bottom: 1px solid var(--border);
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 12px;
    }
    .drawer-title { margin: 0; font-size: 16px; font-weight: 600; }
    .drawer-sub { margin: 2px 0 0; font-size: 13px; color: var(--text-muted); font-family: var(--font-mono); }
    .drawer-body { flex: 1; overflow-y: auto; padding: 20px 22px; display: flex; flex-direction: column; gap: 14px; }
    .drawer-foot {
      padding: 14px 22px;
      border-top: 1px solid var(--border);
      background: var(--surface-muted);
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 12px;
    }

    .modal {
      width: min(560px, 100%);
      max-height: 85vh;
      background: var(--surface-solid);
      backdrop-filter: blur(32px) saturate(180%);
      -webkit-backdrop-filter: blur(32px) saturate(180%);
      border: 1px solid var(--border);
      border-radius: var(--radius-xl);
      box-shadow: var(--shadow-dock);
      display: flex;
      flex-direction: column;
      overflow: hidden;
    }
    .search-head { padding: 14px 18px; border-bottom: 1px solid var(--border); display: flex; align-items: center; gap: 10px; }
    .search-modal-input { flex: 1; border: none; background: transparent; outline: none; font-size: 15px; }
    .modal-body { padding: 10px; overflow-y: auto; }
    .search-item {
      width: 100%;
      padding: 10px 12px;
      border: none;
      border-radius: 10px;
      background: transparent;
      text-align: left;
      cursor: pointer;
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 10px;
    }
    .search-item:hover { background: var(--surface-muted); }

    .list-row {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 12px;
      padding: 10px 0;
      border-bottom: 1px solid var(--border);
      font-size: 14px;
    }
    .list-row:last-child { border-bottom: none; }

    .drop-zone {
      display: block;
      border: 1px dashed var(--border-strong);
      border-radius: 14px;
      padding: 24px 16px;
      text-align: center;
      color: var(--text-secondary);
      background: var(--surface-muted);
      cursor: pointer;
    }
    .drop-zone:hover { border-color: var(--accent-blue); }
    .drop-title { font-weight: 500; color: var(--text); }
    .drop-sub { font-size: 13px; margin-top: 4px; color: var(--text-muted); }

    .media-thumb { width: 42px; height: 42px; border-radius: 9px; object-fit: cover; border: 1px solid var(--border); flex-shrink: 0; }
    .media-left { display: flex; align-items: center; gap: 10px; min-width: 0; flex: 1; }
    .media-path { font-family: var(--font-mono); font-size: 12.5px; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }

    .empty-msg { padding: 20px 0; text-align: center; color: var(--text-muted); font-size: 14px; margin: 0; }
    .about-copy { font-size: 15px; line-height: 1.8; color: var(--text-secondary); margin-top: 16px; }
    .hint-small { margin: 0; font-size: 13px; color: var(--text-muted); line-height: 1.6; }

    .toast-wrap { position: fixed; right: 20px; bottom: 84px; z-index: 120; display: flex; flex-direction: column; gap: 8px; pointer-events: none; }
    .toast { padding: 10px 15px; border-radius: 12px; background: var(--dock-bg); color: #ffffff; box-shadow: var(--shadow-card-hover); font-size: 13px; }

    .site-footer {
      max-width: var(--max-w);
      margin: 28px auto 0;
      padding: 18px 4px 0;
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 12px;
      flex-wrap: wrap;
      font-size: 13px;
      color: var(--text-muted);
    }

    .sr-only {
      position: absolute;
      width: 1px;
      height: 1px;
      padding: 0;
      margin: -1px;
      overflow: hidden;
      clip: rect(0, 0, 0, 0);
      white-space: nowrap;
      border: 0;
    }

    @media (max-width: 960px) {
      .editor-page-grid, .editor-stage.split { grid-template-columns: 1fr; }
      .editor-canvas-card { padding: 20px 18px; }
    }
    @media (max-width: 900px) {
      .hero-bento, .projects-bento, .content-grid { grid-template-columns: 1fr; }
      .top-nav { flex-wrap: wrap; }
      .kbd { display: none; }
      .hero-card { padding: 24px 22px; }
    }
    @media (prefers-reduced-motion: reduce) {
      *, *::before, *::after { animation-duration: 0.01ms !important; transition-duration: 0.01ms !important; }
    }
  </style>
</head>
<body data-mode="admin">
  <!-- 悬浮三段胶囊导航 -->
  <div class="top-nav-wrap">
    <div class="top-nav">
      <button class="nav-pill brand-pill" type="button" id="brandHomeLink">
        <span class="brand-mark"></span>
        <span>07xh Space</span>
      </button>

      <nav class="nav-pill" aria-label="主导航">
        <button class="nav-link active" data-nav="home" type="button">首页</button>
        <div class="nav-dropdown-wrap">
          <button class="nav-link" id="articlesMenuBtn" type="button" aria-expanded="false">文章 ▾</button>
          <div class="nav-dropdown" id="articlesDropdown" role="menu">
            <button class="dropdown-item" data-nav="posts" type="button">全部文章</button>
            <button class="dropdown-item" data-nav="archive" type="button">时间归档</button>
            <button class="dropdown-item" data-nav="categories" type="button">文章分类</button>
          </div>
        </div>
        <button class="nav-link" data-nav="projects" type="button">项目</button>
        <button class="nav-link" data-nav="dynamic" type="button">动态</button>
        <button class="nav-link" data-nav="about" type="button">关于</button>
      </nav>

      <div class="nav-pill">
        <button class="icon-btn" id="btnSearch" type="button" aria-label="搜索">
          <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="11" cy="11" r="7"/><path d="M20 20l-3.5-3.5"/></svg>
          <span class="kbd">Ctrl K</span>
        </button>
        <button class="icon-btn" id="btnTheme" type="button" aria-label="切换明暗主题">
          <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M4.93 19.07l1.41-1.41M17.66 6.34l1.41-1.41"/></svg>
        </button>
        <button class="icon-btn danger" id="logout" type="button" __LOGOUT_HIDDEN__>退出</button>
      </div>
    </div>
  </div>

  <!-- 隐藏的原生表单状态容器（保持与 API / 测试兼容） -->
  <div class="sr-only" aria-hidden="true">
    <select id="kind"><option value="posts">posts</option><option value="dynamic">dynamic</option></select>
    <select id="files" size="12"></select>
    <span id="file-count"></span>
    <button id="load" type="button">打开</button>
  </div>

  <main class="main-container">
    <!-- 1:1 前台就地管理视图容器 -->
    <div id="appRoot"></div>

    <!-- 独立全宽编辑页（1:1 复刻 07xh_space.html 的编辑体验，直连真实 GitHub 内容） -->
    <section id="editorPage" hidden aria-label="文章与动态编辑器">
      <div class="editor-page-head">
        <div class="editor-head-group">
          <button class="btn-ghost btn-sm" type="button" id="epBackBtn">← 返回</button>
          <span class="editor-meta-txt mono" id="epFilePathLabel">src/content/posts/new-post.md</span>
          <span class="editor-meta-txt tabular" id="publish-state" aria-live="polite">当前状态：未打开内容</span>
        </div>
        <div class="editor-head-group">
          <button class="mini-btn danger tall" type="button" id="delete">删除</button>
          <button class="btn-ghost btn-sm" type="button" id="unpublish" hidden>撤回公开，改为草稿</button>
          <button class="btn-ghost btn-sm" type="button" id="save">保存修改</button>
          <button class="btn-primary btn-sm" type="button" id="publish">发布到预览站</button>
        </div>
      </div>

      <div class="editor-page-grid">
        <div class="card editor-canvas-card">
          <input class="editor-title-input" id="epTitle" type="text" placeholder="输入文章标题……">
          <input class="editor-excerpt-input" id="epExcerpt" type="text" placeholder="一句话摘要（用于列表与分享描述）">

          <div class="editor-toolbar-row">
            <div class="segmented" role="tablist">
              <button class="seg-btn active" type="button" data-edmode="split">分栏</button>
              <button class="seg-btn" type="button" data-edmode="edit">写作</button>
              <button class="seg-btn" type="button" id="toggle-preview" data-edmode="preview" aria-pressed="false">预览正文</button>
            </div>
            <div class="snippet-bar" aria-label="Markdown 快捷格式">
              <button class="mini-btn" type="button" data-format="heading">H2</button>
              <button class="mini-btn" type="button" data-format="bold">粗体</button>
              <button class="mini-btn" type="button" data-format="code">代码</button>
              <button class="mini-btn" type="button" data-format="list">列表</button>
              <button class="mini-btn" type="button" data-format="link">链接</button>
              <button class="mini-btn" type="button" id="btnEditorMedia">插图</button>
            </div>
          </div>

          <div id="editorStage" class="editor-stage split">
            <textarea class="editor-full-textarea" id="editor" spellcheck="false" aria-label="Markdown 文本编辑器" placeholder="在这里写 Frontmatter 与 Markdown 正文……"></textarea>
            <div class="editor-full-preview" id="preview-pane" role="region" aria-label="正文排版预览"></div>
          </div>
        </div>

        <aside class="card editor-side-card">
          <div class="side-title">文章属性</div>
          <div class="field">
            <label for="filename">文件路径</label>
            <input class="input mono" id="filename" type="text" readonly placeholder="src/content/posts/...">
          </div>
          <div class="field">
            <label for="epDate">发布日期</label>
            <input class="input" id="epDate" type="date">
          </div>
          <div class="field" id="epCategoryField">
            <label for="epCategory">分类</label>
            <input class="input" id="epCategory" type="text" placeholder="Python / 逆向学习 / 工程制图">
          </div>
          <div class="field" id="epTagsField">
            <label for="epTags">标签（逗号分隔）</label>
            <input class="input" id="epTags" type="text" placeholder="Python, 笔记">
          </div>
          <label class="check-row">
            <input type="checkbox" id="epPinned"> 置顶显示在列表顶部
          </label>
          <p id="status" class="status-box" role="status" aria-live="polite">已加载编辑器。管理员身份已验证。</p>
          <p id="deploy-status" class="hint-small" aria-live="polite">本次会话尚无待检查的 GitHub 提交。</p>
          <button class="btn-ghost btn-sm" id="check-deploy" type="button">检查上次提交的部署进度</button>
          <a id="deploy-link" class="mini-btn" target="_blank" rel="noopener noreferrer" hidden>查看对应 GitHub Actions ↗</a>
        </aside>
      </div>
    </section>
  </main>

  <!-- 底部悬浮管理 Dock（管理模式下显示，不占顶部空间） -->
  <div class="admin-dock-wrap" role="region" aria-label="就地管理快捷栏">
    <div class="admin-dock">
      <button class="dock-btn cta" id="new" type="button">+ 新建文章</button>
      <button class="dock-btn" id="btnNewDynamic" type="button">+ 动态</button>
      <span class="dock-sep"></span>
      <button class="dock-btn active" id="toggleShowDrafts" type="button">草稿可见</button>
      <button class="dock-btn" id="btnMediaDrawer" type="button">媒体库</button>
      <button class="dock-btn" id="btnDeployDrawer" type="button">部署</button>
      <button class="dock-btn" id="refresh" type="button">刷新</button>
      <span class="dock-sep"></span>
      <button class="dock-btn" id="btnToVisitor" type="button">访客视角</button>
    </div>
  </div>

  <button class="visitor-return-pill" id="btnToAdmin" type="button">
    <span class="live-dot"></span>
    返回管理模式
  </button>

  <!-- 媒体库抽屉 -->
  <div class="overlay" id="mediaDrawerOverlay" aria-hidden="true">
    <div class="drawer" role="dialog" aria-modal="true" aria-label="媒体库">
      <div class="drawer-head">
        <div>
          <h3 class="drawer-title">媒体库</h3>
          <p class="drawer-sub">/api/admin/upload · PNG/JPEG/WebP/GIF ≤ 4 MiB</p>
        </div>
        <button class="icon-btn" id="btnCloseMediaDrawer" type="button" aria-label="关闭">✕</button>
      </div>
      <div class="drawer-body">
        <label class="drop-zone" for="image-file">
          <div class="drop-title" id="selectedImageLabel">选择图片加入仓库</div>
          <div class="drop-sub">后端执行魔数校验并自动拒绝 SVG 文件</div>
          <input id="image-file" type="file" accept="image/png,image/jpeg,image/webp,image/gif" class="sr-only" aria-label="选择图片">
        </label>
        <button class="btn-primary btn-sm" id="upload" type="button">上传图片并插入 Markdown</button>
        <div id="mediaList"></div>
      </div>
    </div>
  </div>

  <!-- 部署抽屉 -->
  <div class="overlay" id="deployDrawerOverlay" aria-hidden="true">
    <div class="drawer" role="dialog" aria-modal="true" aria-label="部署状态">
      <div class="drawer-head">
        <div>
          <h3 class="drawer-title">部署与后端状态</h3>
          <p class="drawer-sub">/api/admin/deployment</p>
        </div>
        <button class="icon-btn" id="btnCloseDeployDrawer" type="button" aria-label="关闭">✕</button>
      </div>
      <div class="drawer-body">
        <div class="list-row"><span>鉴权 Cookie</span><span class="cat-python">HMAC-SHA256</span></div>
        <div class="list-row"><span>OAuth 锁死</span><span class="mono">07xh</span></div>
        <div class="list-row"><span>内容接口</span><span class="mono">/api/admin/content</span></div>
        <div class="list-row"><span>最近提交</span><span class="mono" id="drawerCommitLabel">暂无</span></div>
        <p class="status-box" id="drawerDeployText">本次会话尚无待检查的 GitHub 提交。</p>
        <a id="drawerDeployLink" class="btn-ghost btn-sm" target="_blank" rel="noopener noreferrer" hidden>查看对应 GitHub Actions ↗</a>
        <p class="hint-small">所有保存与发布均写入 07xh/space main 分支，由 GitHub Actions 自动完成 Astro 构建与 Cloudflare Workers 部署复测。</p>
      </div>
      <div class="drawer-foot">
        <a class="text-link" href="/" target="_blank" rel="noopener">打开线上站 ↗</a>
        <button class="btn-primary btn-sm" id="btnDrawerCheckDeploy" type="button">检查部署进度</button>
      </div>
    </div>
  </div>

  <!-- 搜索弹窗 -->
  <div class="overlay center" id="searchModalOverlay" aria-hidden="true">
    <div class="modal" role="dialog" aria-modal="true" aria-label="快捷搜索">
      <div class="search-head">
        <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="11" cy="11" r="7"/><path d="M20 20l-3.5-3.5"/></svg>
        <input id="file-search" class="search-modal-input" type="search" placeholder="搜索文章、草稿、文件名……" aria-label="搜索内容文件">
        <button class="icon-btn" id="btnCloseSearch" type="button" aria-label="关闭">✕</button>
      </div>
      <div class="modal-body" id="searchResults"></div>
    </div>
  </div>

  <div class="toast-wrap" id="toastWrap" aria-live="polite"></div>

<script nonce="__NONCE__">
(() => {
  "use strict";
  const get = (id) => document.getElementById(id);
  const appRoot = get("appRoot");
  const editorPage = get("editorPage");
  const kind = get("kind");
  const files = get("files");
  const fileSearch = get("file-search");
  const filename = get("filename");
  const editor = get("editor");
  const previewPane = get("preview-pane");
  const previewButton = get("toggle-preview");
  const editorStage = get("editorStage");
  const status = get("status");
  const publishState = get("publish-state");
  const deploymentStatus = get("deploy-status");
  const deploymentLink = get("deploy-link");
  const drawerDeployText = get("drawerDeployText");
  const drawerDeployLink = get("drawerDeployLink");
  const drawerCommitLabel = get("drawerCommitLabel");
  const imageInput = get("image-file");

  const PROJECTS = [
    {
      title: "学序 StudyFlow",
      desc: "把课程、章节和进度核验集中到一个 Windows 学习工作台。",
      stack: "Python · Desktop",
      status: "已开源",
      href: "/projects/studyflow/"
    },
    {
      title: "校园通 MCP",
      desc: "只读封装课表、作业与附件查询能力，方便在对话客户端里直接调用。",
      stack: "MCP · Workers",
      status: "维护中",
      href: "/projects/campus-connect/"
    },
    {
      title: "微信任务同步",
      desc: "将群聊与课程通知中的关键时间节点整理为可核对的待办清单。",
      stack: "Python · Sync",
      status: "迭代中",
      href: "/projects/wechat-task-sync/"
    }
  ];

  let mode = "admin";
  let showDrafts = true;
  let currentView = "home";
  let lastListView = "home";
  let statusFilter = "全部";
  let categoryFilter = "全部";
  let postQuery = "";
  let postPage = 1;
  const POSTS_PER_PAGE = 6;

  let listedItems = [];
  let postItems = [];
  let dynamicItems = [];
  let postMetaMap = new Map();
  let previewOpen = false;
  let editorMode = "split";
  let sha = "";
  let isNew = false;
  let isBusy = false;
  let cleanContent = "";
  let activeKind = kind.value;
  let lastCommit = "";
  let lastCommitIsPublic = false;
  const localImagePreviews = new Map();
  const mediaHistory = [];

  try {
    const savedTheme = localStorage.getItem("space_admin_theme");
    if (savedTheme === "dark" || savedTheme === "light") {
      document.documentElement.setAttribute("data-theme", savedTheme);
    }
  } catch (e) {}

  window.addEventListener("pagehide", () => {
    for (const blobUrl of localImagePreviews.values()) URL.revokeObjectURL(blobUrl);
    localImagePreviews.clear();
  });

  function showToast(msg) {
    const wrap = get("toastWrap");
    const el = document.createElement("div");
    el.className = "toast";
    el.textContent = msg;
    wrap.append(el);
    setTimeout(() => { el.remove(); }, 2600);
  }

  function hasUnsavedChanges() {
    return Boolean(filename.value) && editor.value !== cleanContent;
  }

  function confirmDiscard() {
    return !hasUnsavedChanges() || confirm("当前内容尚未保存。确定放弃修改？");
  }

  get("logout").addEventListener("click", async () => {
    if (!confirmDiscard()) return;
    try {
      const result = await fetch("/api/auth/logout", { method: "POST", headers: { "X-Requested-With": "Space-Admin" } });
      if (!result.ok) throw new Error("退出登录失败，请重试。");
      location.href = "/";
    } catch (error) { info(error.message, true); }
  });

  window.addEventListener("beforeunload", (event) => {
    if (!hasUnsavedChanges()) return;
    event.preventDefault();
    event.returnValue = "";
  });

  function formatDateMs(ms) {
    if (!ms) return "";
    const d = new Date(ms);
    if (Number.isNaN(d.getTime())) return "";
    return [d.getFullYear(), String(d.getMonth() + 1).padStart(2, "0"), String(d.getDate()).padStart(2, "0")].join("-");
  }

  function pathToSlug(path) {
    return String(path || "").replace(/^src\/content\/(?:posts|dynamic)\//, "").replace(/\.(?:md|mdx)$/i, "");
  }

  function catClass(cat) {
    if (cat === "Python") return "cat-python";
    if (cat === "逆向学习" || cat === "逆向与安全") return "cat-reverse";
    if (cat === "开发记录") return "cat-dev";
    return "cat-study";
  }

  function buildPostRecord(item) {
    const slug = pathToSlug(item.path);
    const meta = postMetaMap.get(slug) || postMetaMap.get(slug.split("/").pop());
    if (meta) {
      return {
        path: item.path,
        slug,
        sha: item.sha,
        size: item.size || 0,
        title: meta.title || slug,
        excerpt: meta.description || "",
        date: formatDateMs(meta.published) || "2026-12-01",
        category: meta.category || "未分类",
        draft: false,
        pinned: Boolean(meta.pinned)
      };
    }
    return {
      path: item.path,
      slug,
      sha: item.sha,
      size: item.size || 0,
      title: slug,
      excerpt: "草稿或未发布至静态索引，点击进入编辑器查看与发布。",
      date: "草稿",
      category: "未发布",
      draft: true,
      pinned: false
    };
  }

  function getPostRecords() {
    return postItems.map(buildPostRecord).sort((a, b) => {
      if (a.pinned !== b.pinned) return a.pinned ? -1 : 1;
      if (a.draft !== b.draft) return a.draft ? 1 : -1;
      return b.date.localeCompare(a.date);
    });
  }

  function visiblePosts(applyFilters) {
    const canDraft = mode === "admin" && showDrafts;
    const q = (applyFilters ? postQuery : "").trim().toLocaleLowerCase();
    return getPostRecords()
      .filter((p) => (canDraft ? true : !p.draft))
      .filter((p) => !applyFilters || statusFilter === "全部" || (statusFilter === "已发布" && !p.draft) || (statusFilter === "草稿" && p.draft))
      .filter((p) => !applyFilters || categoryFilter === "全部" || p.category === categoryFilter)
      .filter((p) => !q || p.title.toLocaleLowerCase().includes(q) || p.slug.toLocaleLowerCase().includes(q) || p.excerpt.toLocaleLowerCase().includes(q));
  }

  function updateChrome() {
    document.body.setAttribute("data-mode", mode);
    const dock = document.querySelector(".admin-dock-wrap");
    if (dock) dock.hidden = (currentView === "post-editor" || mode === "visitor");
    const dBtn = get("toggleShowDrafts");
    dBtn.classList.toggle("active", showDrafts);
    dBtn.textContent = showDrafts ? "草稿可见" : "隐藏草稿";
    document.querySelectorAll(".top-nav .nav-link").forEach((btn) => {
      const key = btn.getAttribute("data-nav");
      const active = key === currentView || (["posts", "archive", "categories"].includes(currentView) && btn.id === "articlesMenuBtn");
      btn.classList.toggle("active", active);
    });
  }

  function el(tag, cls, text) {
    const node = document.createElement(tag);
    if (cls) node.className = cls;
    if (text !== undefined) node.textContent = text;
    return node;
  }

  function makeCompactPostRow(p) {
    const row = el("div", "compact-post-row" + (p.draft ? " is-draft" : ""));
    const main = el("div", "compact-post-main");
    if (p.pinned) main.append(el("span", "pin-dot"));
    const titleBtn = el("button", "post-title-btn", p.title);
    titleBtn.type = "button";
    main.append(titleBtn);
    if (p.draft) main.append(el("span", "state-note draft", "草稿"));

    const right = el("div", "compact-post-right tabular");
    right.append(el("span", catClass(p.category), p.category));
    right.append(el("span", "", p.date.length >= 10 ? p.date.slice(5) : p.date));
    row.append(main, right);
    row.addEventListener("click", () => openRemoteFile("posts", p.path));
    return row;
  }

  function makeFullPostRow(p) {
    const art = el("article", "post-row" + (p.draft ? " is-draft" : ""));
    const titleLine = el("div", "post-title-line");
    if (p.pinned) titleLine.append(el("span", "pin-dot"));
    const titleBtn = el("button", "post-title-btn", p.title);
    titleBtn.type = "button";
    titleBtn.addEventListener("click", () => openRemoteFile("posts", p.path));
    titleLine.append(titleBtn);
    if (p.draft) titleLine.append(el("span", "state-note draft", "草稿"));
    art.append(titleLine);

    if (p.excerpt) art.append(el("p", "post-excerpt", p.excerpt));

    const metaBar = el("div", "post-meta-bar tabular");
    const left = el("div", "post-meta-left");
    left.append(el("span", "", p.date));
    left.append(el("span", catClass(p.category), p.category));
    if (p.size) left.append(el("span", "", Math.max(1, Math.round(p.size / 1024)) + " KB"));
    metaBar.append(left);

    const actions = el("div", "row-actions admin-only");
    const editBtn = el("button", "mini-btn", "编辑");
    editBtn.type = "button";
    editBtn.addEventListener("click", () => openRemoteFile("posts", p.path));
    actions.append(editBtn);
    metaBar.append(actions);

    art.append(metaBar);
    return art;
  }

  function makeProjectCard(proj) {
    const a = el("a", "card project-card");
    a.href = proj.href;
    a.target = "_blank";
    a.rel = "noopener";
    const top = el("div");
    const row = el("div", "project-title-row");
    row.append(el("h3", "project-title", proj.title), el("span", "project-state", proj.status));
    top.append(row, el("p", "project-desc", proj.desc));
    const foot = el("div", "project-foot");
    foot.append(el("span", "", proj.stack), el("span", "", "访问页面 ↗"));
    a.append(top, foot);
    return a;
  }

  function renderHomeView() {
    const frag = document.createDocumentFragment();
    const allPosts = getPostRecords();
    const pubCount = allPosts.filter((p) => !p.draft).length;
    const draftCount = allPosts.filter((p) => p.draft).length;
    const dynCount = dynamicItems.length;
    const vis = visiblePosts(false);

    /* Hero Bento */
    const heroBento = el("section", "hero-bento");
    const heroCard = el("div", "card hero-card");
    const heroTop = el("div");
    heroTop.append(el("h1", "", "你好，我是小慌。"));
    heroTop.append(el("p", "hero-bio", "学生，独立开发爱好者。写一些有用的软件，记录正在学习的东西，偶尔也分享生活里的小事。"));
    const heroActions = el("div", "hero-actions");
    const btnBrowse = el("button", "btn-primary", "管理 / 浏览文章");
    btnBrowse.type = "button";
    btnBrowse.addEventListener("click", () => navigate("posts"));
    const btnProj = el("button", "btn-ghost", "探索项目");
    btnProj.type = "button";
    btnProj.addEventListener("click", () => navigate("projects"));
    const btnLive = el("a", "btn-ghost", "线上站点 ↗");
    btnLive.href = "/";
    btnLive.target = "_blank";
    btnLive.rel = "noopener";
    heroActions.append(btnBrowse, btnProj, btnLive);
    heroCard.append(heroTop, heroActions);

    const statusCard = el("div", "card status-card");
    const sHead = el("div", "status-card-head");
    const sTitle = el("span", "status-card-title");
    const dirty = hasUnsavedChanges();
    sTitle.append(el("span", "live-dot" + (dirty ? " dirty" : "")));
    sTitle.append(el("span", "", mode === "admin"
      ? (dirty ? "有未保存修改" : lastCommit ? "已提交 " + lastCommit.slice(0, 7) : "工作区已同步")
      : "0701000.xyz"));
    const sDetail = el("button", "mini-btn admin-only", "详情");
    sDetail.type = "button";
    sDetail.addEventListener("click", () => openOverlay("deployDrawerOverlay"));
    sHead.append(sTitle, sDetail);

    const statRow = el("div", "stat-row tabular");
    const makeStat = (num, lbl, fn) => {
      const b = el("button", "stat-box");
      b.type = "button";
      b.append(el("div", "stat-num", String(num)), el("div", "stat-lbl", lbl));
      b.addEventListener("click", fn);
      return b;
    };
    statRow.append(
      makeStat(pubCount, "已发布 →", () => { statusFilter = "已发布"; categoryFilter = "全部"; postQuery = ""; postPage = 1; navigate("posts"); }),
      makeStat(draftCount, "草稿 →", () => { statusFilter = "草稿"; categoryFilter = "全部"; postQuery = ""; postPage = 1; navigate("posts"); }),
      makeStat(dynCount, "动态 →", () => navigate("dynamic"))
    );

    const sMeta = el("div", "status-meta tabular");
    sMeta.append(el("span", "mono", lastCommit ? "commit " + lastCommit.slice(0, 7) : "07xh/space · main"), el("span", "", "Astro · Workers"));
    statusCard.append(sHead, statRow, sMeta);
    heroBento.append(heroCard, statusCard);
    frag.append(heroBento);

    /* 主内容双栏：近期文章 + 最近动态 */
    const grid = el("section", "content-grid");
    const postsPanel = el("div", "card panel-card");
    const pHead = el("div", "panel-head");
    pHead.append(el("h2", "", "近期文章"));
    const allBtn = el("button", "text-link tabular", "全部 " + vis.length + " 篇 →");
    allBtn.type = "button";
    allBtn.addEventListener("click", () => navigate("posts"));
    pHead.append(allBtn);
    postsPanel.append(pHead);
    const slice = vis.slice(0, 4);
    if (slice.length) {
      slice.forEach((p) => postsPanel.append(makeCompactPostRow(p)));
    } else {
      postsPanel.append(el("p", "empty-msg", "正在同步仓库文章目录……"));
    }
    if (vis.length > 4) {
      const foot = el("div", "panel-foot-link");
      const more = el("button", "text-link tabular", "还有 " + (vis.length - 4) + " 篇，前往文章页检索与分页管理 →");
      more.type = "button";
      more.addEventListener("click", () => navigate("posts"));
      foot.append(more);
      postsPanel.append(foot);
    }

    const dynPanel = el("div", "card panel-card");
    const dHead = el("div", "panel-head");
    dHead.append(el("h2", "", "最近动态"));
    const moreDyn = el("button", "text-link", "更多 →");
    moreDyn.type = "button";
    moreDyn.addEventListener("click", () => navigate("dynamic"));
    dHead.append(moreDyn);
    dynPanel.append(dHead);
    if (dynamicItems.length) {
      dynamicItems.slice(0, 3).forEach((d) => {
        const item = el("div", "dynamic-item");
        item.append(el("p", "dynamic-text", pathToSlug(d.path)));
        const df = el("div", "dynamic-foot tabular");
        df.append(el("span", "", d.path), el("span", "admin-only", "点击编辑 →"));
        item.append(df);
        item.addEventListener("click", () => openRemoteFile("dynamic", d.path));
        dynPanel.append(item);
      });
    } else {
      dynPanel.append(el("p", "empty-msg", "暂无动态文件，可点击底部「+ 动态」发布。"));
    }
    grid.append(postsPanel, dynPanel);
    frag.append(grid);

    /* 精选项目 */
    const secHead = el("div", "section-head");
    secHead.append(el("h2", "", "精选项目"));
    const allProj = el("button", "text-link", "全部项目 →");
    allProj.type = "button";
    allProj.addEventListener("click", () => navigate("projects"));
    secHead.append(allProj);
    frag.append(secHead);

    const projGrid = el("section", "projects-bento");
    PROJECTS.forEach((proj) => projGrid.append(makeProjectCard(proj)));
    frag.append(projGrid);

    const footer = el("footer", "site-footer");
    footer.append(el("span", "", "© 2026 07xh Space · 小慌"), el("span", "", "1:1 前台就地管理 · 实时同步 07xh/space"));
    frag.append(footer);
    return frag;
  }

  function renderPostsView() {
    const card = el("div", "card panel-card");
    const list = visiblePosts(true);
    const totalPages = Math.max(1, Math.ceil(list.length / POSTS_PER_PAGE));
    if (postPage > totalPages) postPage = totalPages;
    const start = (postPage - 1) * POSTS_PER_PAGE;
    const pageItems = list.slice(start, start + POSTS_PER_PAGE);

    const head = el("div", "panel-head");
    const h2 = el("h2");
    h2.append(document.createTextNode("全部文章 "), el("span", "panel-count tabular", "(" + list.length + ")"));
    const seg = el("div", "segmented");
    seg.setAttribute("role", "tablist");
    ["全部", "已发布", "草稿"].forEach((st) => {
      const b = el("button", "seg-btn" + (statusFilter === st ? " active" : ""), st);
      b.type = "button";
      b.addEventListener("click", () => { statusFilter = st; postPage = 1; render(); });
      seg.append(b);
    });
    head.append(h2, seg);
    card.append(head);

    const toolbar = el("div", "posts-toolbar");
    const catSet = new Set(["全部"]);
    getPostRecords().forEach((p) => { if (p.category) catSet.add(p.category); });
    const tabs = el("div", "cat-tabs");
    for (const c of catSet) {
      const b = el("button", "cat-tab" + (categoryFilter === c ? " active" : ""), c);
      b.type = "button";
      b.addEventListener("click", () => { categoryFilter = c; postPage = 1; render(); });
      tabs.append(b);
    }
    const search = el("input", "inline-search");
    search.type = "text";
    search.value = postQuery;
    search.placeholder = "筛选标题或 slug……";
    search.addEventListener("input", (ev) => {
      postQuery = ev.target.value;
      postPage = 1;
      const pos = ev.target.selectionStart;
      render();
      const next = appRoot.querySelector(".inline-search");
      if (next) { next.focus(); try { next.setSelectionRange(pos, pos); } catch (e) {} }
    });
    toolbar.append(tabs, search);
    card.append(toolbar);

    if (pageItems.length) {
      pageItems.forEach((p) => card.append(makeFullPostRow(p)));
    } else {
      card.append(el("p", "empty-msg", "没有匹配的文章"));
    }

    const pager = el("div", "pagination-bar tabular");
    pager.append(el("span", "", "第 " + postPage + " / " + totalPages + " 页 · 每页 " + POSTS_PER_PAGE + " 篇"));
    const btns = el("div", "pagination-btns");
    const prev = el("button", "mini-btn", "上一页");
    prev.type = "button";
    prev.disabled = postPage <= 1;
    prev.addEventListener("click", () => { if (postPage > 1) { postPage -= 1; render(); } });
    const next = el("button", "mini-btn", "下一页");
    next.type = "button";
    next.disabled = postPage >= totalPages;
    next.addEventListener("click", () => { if (postPage < totalPages) { postPage += 1; render(); } });
    btns.append(prev, next);
    pager.append(btns);
    card.append(pager);
    return card;
  }

  function renderArchiveView() {
    const card = el("div", "card panel-card");
    const list = visiblePosts(false);
    const head = el("div", "panel-head");
    head.append(el("h2", "", "时间归档"), el("span", "editor-meta-txt tabular", list.length + " 篇"));
    card.append(head);
    const grouped = new Map();
    for (const p of list) {
      const y = /^\d{4}/.test(p.date) ? p.date.slice(0, 4) : "草稿";
      if (!grouped.has(y)) grouped.set(y, []);
      grouped.get(y).push(p);
    }
    for (const [y, items] of grouped.entries()) {
      card.append(el("h3", "archive-year tabular", y));
      for (const p of items) {
        const row = el("div", "archive-item");
        const left = el("div", "archive-left");
        left.append(el("span", "archive-date tabular", p.date.length >= 10 ? p.date.slice(5) : p.date));
        const btn = el("button", "post-title-btn archive-title-btn", p.title);
        btn.type = "button";
        btn.addEventListener("click", () => openRemoteFile("posts", p.path));
        left.append(btn);
        const actions = el("div", "row-actions admin-only");
        const ed = el("button", "mini-btn", "编辑");
        ed.type = "button";
        ed.addEventListener("click", () => openRemoteFile("posts", p.path));
        actions.append(ed);
        row.append(left, actions);
        card.append(row);
      }
    }
    return card;
  }

  function renderCategoriesView() {
    const grid = el("div", "projects-bento");
    const counts = new Map();
    visiblePosts(false).forEach((p) => { counts.set(p.category, (counts.get(p.category) || 0) + 1); });
    for (const [cat, n] of counts.entries()) {
      const btn = el("button", "card project-card");
      btn.type = "button";
      const row = el("div", "project-title-row");
      row.append(el("h3", "project-title", cat), el("span", "project-state tabular", n + " 篇"));
      btn.append(row, el("p", "project-desc", "筛选该分类下的全部文章"));
      btn.addEventListener("click", () => { categoryFilter = cat; statusFilter = "全部"; postPage = 1; navigate("posts"); });
      grid.append(btn);
    }
    return grid;
  }

  function renderProjectsView() {
    const frag = document.createDocumentFragment();
    const head = el("div", "section-head tight");
    head.append(el("h2", "", "全部项目"));
    frag.append(head);
    const grid = el("div", "projects-bento");
    PROJECTS.forEach((p) => grid.append(makeProjectCard(p)));
    frag.append(grid);
    return frag;
  }

  function renderDynamicsView() {
    const card = el("div", "card panel-card");
    const head = el("div", "panel-head");
    head.append(el("h2", "", "动态"));
    const addBtn = el("button", "mini-btn admin-only", "+ 发布");
    addBtn.type = "button";
    addBtn.addEventListener("click", () => create("dynamic"));
    head.append(addBtn);
    card.append(head);
    if (dynamicItems.length) {
      dynamicItems.forEach((d) => {
        const item = el("div", "dynamic-item");
        item.append(el("p", "dynamic-text", pathToSlug(d.path)));
        const foot = el("div", "dynamic-foot tabular");
        foot.append(el("span", "", d.path), el("span", "admin-only", "点击编辑 →"));
        item.append(foot);
        item.addEventListener("click", () => openRemoteFile("dynamic", d.path));
        card.append(item);
      });
    } else {
      card.append(el("p", "empty-msg", "仓库暂未包含动态文件，点击右上角「+ 发布」新建第一条动态。"));
    }
    return card;
  }

  function renderAboutView() {
    const card = el("div", "card panel-card narrow-panel");
    const head = el("div", "panel-head");
    head.append(el("h2", "", "关于 07xh Space"));
    card.append(head);
    card.append(el("p", "about-copy", "小慌的个人空间（0701000.xyz），基于 Astro 与 Cloudflare Workers 部署。后台采用 1:1 前台就地管理架构，复用 GitHub OAuth 鉴权与 /api/admin/* 接口，在同一套液态玻璃界面中完成浏览、写作与发布。"));
    return card;
  }

  function render() {
    updateChrome();
    if (currentView === "post-editor") {
      appRoot.hidden = true;
      editorPage.hidden = false;
      return;
    }
    editorPage.hidden = true;
    appRoot.hidden = false;
    appRoot.replaceChildren();
    if (currentView === "home") appRoot.append(renderHomeView());
    else if (currentView === "posts") appRoot.append(renderPostsView());
    else if (currentView === "archive") appRoot.append(renderArchiveView());
    else if (currentView === "categories") appRoot.append(renderCategoriesView());
    else if (currentView === "projects") appRoot.append(renderProjectsView());
    else if (currentView === "dynamic") appRoot.append(renderDynamicsView());
    else if (currentView === "about") appRoot.append(renderAboutView());
  }

  function navigate(view) {
    if (currentView === "post-editor" && view !== "post-editor") {
      if (!confirmDiscard()) return;
      if (hasUnsavedChanges()) editor.value = cleanContent;
    }
    currentView = view;
    get("articlesDropdown").classList.remove("open");
    get("articlesMenuBtn").setAttribute("aria-expanded", "false");
    render();
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  /* Frontmatter 双向同步辅助 */
  function readFrontmatterFields(text) {
    const m = text.match(/^---\r?\n([\s\S]*?)\r?\n---/);
    if (!m) return {};
    const front = m[1];
    const pick = (key) => {
      const r = front.match(new RegExp("^" + key + ":[ \\t]*(.*)$", "m"));
      return r ? r[1].trim().replace(/^["']|["']$/g, "") : "";
    };
    const tagsRaw = front.match(/^tags:[ \t]*\[(.*)\][ \t]*$/m);
    const tags = tagsRaw ? tagsRaw[1].split(",").map((s) => s.trim().replace(/^["']|["']$/g, "")).filter(Boolean).join(", ") : "";
    return {
      title: pick("title"),
      excerpt: pick("description"),
      date: pick("published").slice(0, 10),
      category: pick("category"),
      tags,
      pinned: /^pinned:\s*true\s*$/m.test(front)
    };
  }

  function upsertFrontmatterField(key, formattedValue) {
    const m = editor.value.match(/^---\r?\n([\s\S]*?)\r?\n---/);
    if (!m) return;
    const re = new RegExp("^" + key + ":[ \\t]*.*$", "m");
    const line = key + ": " + formattedValue;
    const nextFront = re.test(m[1]) ? m[1].replace(re, line) : m[1] + "\n" + line;
    editor.value = editor.value.replace(m[0], "---\n" + nextFront + "\n---");
    showState();
  }

  function syncFieldsFromEditor() {
    const isPosts = kind.value === "posts";
    get("epTitle").hidden = !isPosts;
    get("epExcerpt").hidden = !isPosts;
    get("epCategoryField").hidden = !isPosts;
    get("epTagsField").hidden = !isPosts;
    const f = readFrontmatterFields(editor.value);
    if (document.activeElement !== get("epTitle")) get("epTitle").value = f.title || "";
    if (document.activeElement !== get("epExcerpt")) get("epExcerpt").value = f.excerpt || "";
    if (document.activeElement !== get("epDate")) get("epDate").value = f.date || "";
    if (document.activeElement !== get("epCategory")) get("epCategory").value = f.category || "";
    if (document.activeElement !== get("epTags")) get("epTags").value = f.tags || "";
    get("epPinned").checked = Boolean(f.pinned);
    get("epFilePathLabel").textContent = filename.value || "未选择文件";
  }

  function setEditorMode(nextMode) {
    editorMode = nextMode;
    previewOpen = nextMode === "preview";
    editorStage.classList.toggle("split", nextMode === "split");
    editor.hidden = nextMode === "preview";
    previewPane.hidden = nextMode === "edit";
    document.querySelectorAll("[data-edmode]").forEach((b) => b.classList.toggle("active", b.dataset.edmode === nextMode));
    previewButton.textContent = previewOpen ? "返回编辑" : "预览正文";
    previewButton.setAttribute("aria-pressed", String(previewOpen));
    if (nextMode !== "edit") renderPreview();
    if (nextMode !== "preview") editor.focus();
  }

  function draftStatus(text) {
    const metadata = text.match(/^---\r?\n([\s\S]*?)\r?\n---/);
    if (!metadata) return "无有效 Frontmatter";
    return /^draft:\s*true\s*$/m.test(metadata[1]) ? "草稿（不公开）" : "已公开（保存会更新预览站）";
  }

  function showState() {
    const state = filename.value ? draftStatus(editor.value) : "未选择内容";
    publishState.textContent = "当前状态：" + state;
    get("unpublish").hidden = !filename.value || isNew || !state.startsWith("已公开");
    syncFieldsFromEditor();
    if (editorMode !== "edit") renderPreview();
  }

  function insertFormat(type) {
    if (isBusy || !filename.value) return info("请先新建或打开文章。", true);
    if (previewOpen) setEditorMode("split");
    let start = editor.selectionStart, end = editor.selectionEnd;
    // Toolbar actions must never overwrite YAML metadata. When the caret is
    // inside frontmatter, insert at the start of the Markdown body instead.
    const metadata = editor.value.match(/^---\r?\n[\s\S]*?\r?\n---(?:\r?\n|$)/);
    if (metadata && start < metadata[0].length) {
      start = end = metadata[0].length;
      editor.setSelectionRange(start, end);
    }
    const selected = editor.value.slice(start, end);
    let replacement;
    if (type === "bold") replacement = "**" + (selected || "加粗文字") + "**";
    else if (type === "heading") replacement = "## " + (selected || "二级标题");
    else if (type === "list") replacement = selected
      ? selected.split(/\r?\n/).map((line) => "- " + line).join("\n")
      : "- 列表项目";
    else if (type === "code") replacement = String.fromCharCode(96) +
      (selected || "代码") + String.fromCharCode(96);
    else if (type === "link") {
      const address = prompt("输入站内路径或 HTTPS 链接");
      if (!address) return;
      if (!/^https:\/\/[^\s]+$/i.test(address) && !/^\/(?!\/)[^\s]*$/.test(address)) {
        return info("仅支持 HTTPS 链接或站内路径。", true);
      }
      replacement = "[" + (selected || "链接文字") + "](" + address + ")";
    } else return;
    editor.setRangeText(replacement, start, end, "end");
    editor.focus();
    showState();
  }

  function appendInline(node, text) {
    const pattern = /!\[([^\]]*)\]\((https?:\/\/[^\s)]+|\/uploads\/[^\s)]+)\)|\[([^\]]+)\]\((https:\/\/[^\s)]+|\/(?!\/)[^\s)]+)\)|\*\*([^*]+)\*\*|\x60([^\x60]+)\x60/g;
    let cursor = 0, matched;
    while ((matched = pattern.exec(text))) {
      if (matched.index > cursor) node.append(document.createTextNode(text.slice(cursor, matched.index)));
      if (matched[2]) {
        const img = document.createElement("img");
        img.src = localImagePreviews.get(matched[2]) || matched[2];
        img.alt = matched[1] || "文章图片";
        img.loading = "lazy";
        img.referrerPolicy = "no-referrer";
        node.append(img);
      } else if (matched[4]) {
        const a = document.createElement("a");
        a.href = matched[4];
        a.textContent = matched[3];
        a.target = "_blank";
        a.rel = "noopener noreferrer";
        node.append(a);
      } else if (matched[5]) {
        const b = document.createElement("strong");
        b.textContent = matched[5];
        node.append(b);
      } else {
        const code = document.createElement("code");
        code.textContent = matched[6];
        node.append(code);
      }
      cursor = pattern.lastIndex;
    }
    node.append(document.createTextNode(text.slice(cursor)));
  }

  function renderPreview() {
    previewPane.replaceChildren();
    const source = editor.value.replace(/^---\r?\n[\s\S]*?\r?\n---(?:\r?\n)?/, "");
    const lines = source.split(/\r?\n/);
    let list = null;
    const tick = String.fromCharCode(96);
    for (let i = 0; i < lines.length; i++) {
      const line = lines[i], trimmed = line.trim();
      if (!trimmed) { list = null; continue; }
      if (trimmed.startsWith(tick.repeat(3)) || trimmed.startsWith("~~~")) {
        const marker = trimmed.slice(0, 3), codeLines = [];
        while (++i < lines.length && !lines[i].trim().startsWith(marker)) codeLines.push(lines[i]);
        const pre = document.createElement("pre"), code = document.createElement("code");
        code.textContent = codeLines.join("\n");
        pre.append(code);
        previewPane.append(pre);
        list = null;
        continue;
      }
      const heading = line.match(/^\s{0,3}(#{1,6})\s+(.+)$/);
      if (heading) {
        const title = document.createElement("h" + heading[1].length);
        appendInline(title, heading[2]);
        previewPane.append(title);
        list = null;
        continue;
      }
      const bullet = line.match(/^\s*(?:[-*+]\s+|\d+\.\s+)(.*)$/);
      if (bullet) {
        const type = /^\s*\d+\./.test(line) ? "ol" : "ul";
        if (!list || list.tagName.toLowerCase() !== type) {
          list = document.createElement(type);
          previewPane.append(list);
        }
        const item = document.createElement("li");
        appendInline(item, bullet[1]);
        list.append(item);
        continue;
      }
      list = null;
      const quote = line.match(/^\s*>\s?(.*)$/);
      const p = document.createElement(quote ? "blockquote" : "p");
      appendInline(p, quote ? quote[1] : line);
      previewPane.append(p);
    }
    if (!previewPane.childNodes.length) {
      const p = document.createElement("p");
      p.textContent = "正文为空。";
      previewPane.append(p);
    }
  }

  function togglePreview() {
    if (isBusy) return;
    setEditorMode(previewOpen ? "split" : "preview");
  }

  function setDraft(text, isDraft) {
    const match = text.match(/^---\r?\n([\s\S]*?)\r?\n---/);
    if (!match) throw new Error("缺少合法 Frontmatter，无法发布。");
    const draftLine = "draft: " + String(isDraft);
    const front = /^draft:\s*(?:true|false)\s*$/m.test(match[1])
      ? match[1].replace(/^draft:\s*(?:true|false)\s*$/m, draftLine)
      : match[1] + "\n" + draftLine;
    return text.replace(match[0], "---\n" + front + "\n---");
  }

  function syncDeployUI(msg, url) {
    deploymentStatus.textContent = msg;
    drawerDeployText.textContent = msg;
    if (url) {
      deploymentLink.href = url;
      deploymentLink.hidden = false;
      drawerDeployLink.href = url;
      drawerDeployLink.hidden = false;
    } else {
      deploymentLink.hidden = true;
      deploymentLink.removeAttribute("href");
      drawerDeployLink.hidden = true;
      drawerDeployLink.removeAttribute("href");
    }
  }

  function trackCommit(commit, isPublic = false) {
    if (!/^[a-f0-9]{40}$/i.test(String(commit || ""))) return;
    lastCommit = String(commit).toLowerCase();
    lastCommitIsPublic = isPublic;
    drawerCommitLabel.textContent = lastCommit.slice(0, 12);
    syncDeployUI(
      "提交 " + lastCommit.slice(0, 8) + " 已写入 GitHub（" +
      (isPublic ? "公开内容" : "草稿或附件") + "）；点击按钮核对 Actions 及预览站部署。",
      ""
    );
  }

  async function checkDeploy() {
    if (isBusy) return;
    if (!lastCommit) {
      syncDeployUI("请先保存文章、动态或上传图片，获取提交编号后再检查。", "");
      return;
    }
    busy(true);
    syncDeployUI("正在查询提交 " + lastCommit.slice(0, 8) + " 的 GitHub Actions 状态…", "");
    try {
      const response = await fetch("/api/admin/deployment?commit=" + encodeURIComponent(lastCommit), {
        credentials: "same-origin",
        headers: { "X-Requested-With": "Space-Admin" },
      });
      const result = await response.json().catch(() => ({}));
      if (!response.ok) throw new Error(result.error || "HTTP " + response.status);
      const messages = {
        not_found: "尚未找到这次提交的部署记录（也可能已超出最近 100 条运行记录）。",
        queued: "GitHub Actions 已触发，目前排队中。",
        deploying: "GitHub Actions 正在构建或上传。",
        deploy_failed: "构建或 Wrangler 部署未成功，请查看对应运行记录。",
        deployed: "GitHub Actions 已完成 Wrangler 上传；线上页面复测还未确认。",
        verifying: "Wrangler 上传成功，页面回归测试仍在运行。",
        verified: lastCommitIsPublic
          ? "Wrangler 上传及页面回归测试均成功；此次公开内容已进入部署产物。"
          : "Wrangler 上传及页面回归测试均成功；此次是草稿或附件提交，不代表正文已公开。",
        verification_failed: "Wrangler 上传成功，但部署后的页面回归测试未通过。",
      };
      const run = result.verify || result.deploy;
      const validUrl = run && /^https:\/\/github\.com\/07xh\/space\/actions\/runs\/\d+$/.test(run.url) ? run.url : "";
      syncDeployUI("提交 " + lastCommit.slice(0, 8) + "：" + (messages[result.phase] || "状态无法识别，请打开 Actions 检查。"), validUrl);
    } catch (error) {
      syncDeployUI("部署结果查询失败：" + error.message, "");
    } finally {
      busy(false);
    }
  }

  function info(message, isError = false) {
    status.textContent = message;
    status.dataset.error = String(isError);
    if (isError) showToast(message);
  }

  function busy(next) {
    isBusy = next;
    for (const id of [
      "kind","files","file-search","refresh","new","load",
      "save","publish","unpublish","delete","upload","image-file",
      "check-deploy","editor","toggle-preview","btnDrawerCheckDeploy"
    ]) {
      const node = get(id);
      if (node) node.disabled = next;
    }
  }

  async function request(method, path, body, overrideKind) {
    const k = overrideKind || kind.value;
    const options = { method, credentials: "same-origin", headers: { "X-Requested-With": "Space-Admin" } };
    if (body) {
      options.headers["Content-Type"] = "application/json";
      options.body = JSON.stringify(body);
    }
    const response = await fetch("/api/admin/content?kind=" + encodeURIComponent(k) +
      (path ? "&path=" + encodeURIComponent(path) : ""), options);
    const data = await response.json().catch(() => ({}));
    if (!response.ok) throw new Error(data.error || "HTTP " + response.status);
    return data;
  }

  function renderSearchResults() {
    const wrap = get("searchResults");
    wrap.replaceChildren();
    const q = fileSearch.value.trim().toLocaleLowerCase();
    const matches = visiblePosts(false).filter((p) =>
      !q || p.title.toLocaleLowerCase().includes(q) || p.slug.toLocaleLowerCase().includes(q) || p.excerpt.toLocaleLowerCase().includes(q)
    ).slice(0, 18);
    if (!matches.length) {
      wrap.append(el("div", "empty-msg", "无匹配结果"));
      return;
    }
    for (const p of matches) {
      const btn = el("button", "search-item");
      btn.type = "button";
      btn.append(el("span", "", p.title), el("span", "editor-meta-txt", p.category));
      btn.addEventListener("click", () => {
        closeOverlay("searchModalOverlay");
        openRemoteFile("posts", p.path);
      });
      wrap.append(btn);
    }
  }

  function populateFiles(items, selectedPath = "") {
    listedItems = items;
    if (kind.value === "posts") postItems = items;
    else dynamicItems = items;
    const prefix = "src/content/" + kind.value + "/";
    const term = fileSearch.value.trim().toLocaleLowerCase();
    const keepPath = selectedPath || files.value;
    files.replaceChildren();
    for (const item of items) {
      const label = item.path.startsWith(prefix) ? item.path.slice(prefix.length) : item.path;
      if (term && !label.toLocaleLowerCase().includes(term)) continue;
      files.add(new Option(label, item.path));
    }
    if (keepPath) files.value = keepPath;
    else files.selectedIndex = -1;
    get("file-count").textContent = "显示 " + files.options.length + " / " + items.length + " 个文件";
    renderSearchResults();
    if (currentView !== "post-editor") render();
  }

  async function loadPublicMeta() {
    try {
      const resp = await fetch("/api/allPostMeta.json", { credentials: "same-origin" });
      if (!resp.ok) return;
      const arr = await resp.json();
      if (Array.isArray(arr)) {
        postMetaMap = new Map();
        for (const item of arr) {
          if (item && item.id) postMetaMap.set(String(item.id), item);
        }
      }
    } catch (e) {}
  }

  async function refresh() {
    if (isBusy) return;
    busy(true);
    try {
      const [postsData, dynData] = await Promise.all([
        request("GET", "", null, "posts"),
        request("GET", "", null, "dynamic").catch(() => ({ items: [] })),
        loadPublicMeta()
      ]);
      postItems = postsData.items || [];
      dynamicItems = dynData.items || [];
      populateFiles(kind.value === "posts" ? postItems : dynamicItems, filename.value);
      info("目录已更新，共 " + postItems.length + " 篇文章、" + dynamicItems.length + " 条动态。");
    } catch (error) { info(error.message, true); }
    finally { busy(false); }
  }

  async function openRemoteFile(targetKind, targetPath) {
    if (isBusy || !targetPath || !confirmDiscard()) return;
    if (currentView !== "post-editor") lastListView = currentView;
    kind.value = targetKind;
    activeKind = targetKind;
    busy(true);
    try {
      const result = await request("GET", targetPath, null, targetKind);
      filename.value = result.path;
      editor.value = result.content;
      cleanContent = editor.value;
      sha = result.sha;
      isNew = false;
      currentView = "post-editor";
      render();
      showState();
      info("已打开 " + result.path + "；当前版本已记录，保存会检查并发修改。");
    } catch (error) { info(error.message, true); }
    finally { busy(false); }
  }

  async function load() {
    if (!files.value) return;
    await openRemoteFile(kind.value, files.value);
  }

  function create(targetKind) {
    if (isBusy || !confirmDiscard()) return;
    const k = typeof targetKind === "string" ? targetKind : "posts";
    const name = prompt("输入文件名（仅字母、数字、连字符、下划线，不含扩展名）");
    if (!name) return;
    const slug = name.trim();
    if (!/^[A-Za-z0-9][A-Za-z0-9_-]{0,70}$/.test(slug)) {
      info("文件名格式不正确。", true);
      return;
    }
    if (currentView !== "post-editor") lastListView = currentView;
    kind.value = k;
    activeKind = k;
    const now = new Date();
    const today = [now.getFullYear(), String(now.getMonth() + 1).padStart(2, "0"),
      String(now.getDate()).padStart(2, "0")].join("-");
    filename.value = "src/content/" + k + "/" + slug + ".md";
    editor.value = k === "posts"
      ? "---\ntitle: \"新文章\"\npublished: " + today +
        "\ndescription: \"\"\ndraft: true\ncategory: \"\"\ntags: []\n---\n\n在这里编写正文。\n"
      : "---\npublished: " + today + "\ndraft: true\npinned: false\n---\n\n在这里编写动态。\n";
    sha = "";
    cleanContent = "";
    isNew = true;
    currentView = "post-editor";
    render();
    showState();
    info("已创建本地草稿，尚未写入 GitHub；保存后才会触发预览站部署。");
  }

  async function save(saveMode = "keep") {
    if (isBusy || !filename.value) return info("请先打开文件或新建草稿。", true);
    const publish = saveMode === "publish";
    const unpublish = saveMode === "unpublish";
    if (unpublish && (isNew || !draftStatus(editor.value).startsWith("已公开"))) {
      return info("当前文件尚未公开，无需撤回。", true);
    }
    let content;
    try {
      content = publish ? setDraft(editor.value, false)
        : unpublish ? setDraft(editor.value, true) : editor.value;
    } catch (error) { return info(error.message, true); }
    const publicNow = draftStatus(content).startsWith("已公开");
    if (publish) {
      if (!confirm("确认将此内容公开发布到独立预览站？保存后会提交 GitHub 并触发部署。")) return;
    } else if (unpublish) {
      if (!confirm("确认撤回公开内容？GitHub 提交并部署完成后，访客将无法继续从新站查看它。")) return;
    } else if (publicNow) {
      if (!confirm("此内容已公开。保存修改会更新预览站上的公开内容，确定继续？")) return;
    }
    const method = isNew ? "POST" : "PUT";
    busy(true);
    try {
      const body = { kind: kind.value, path: filename.value, content };
      if (!isNew) body.sha = sha;
      const result = await request(method, "", body);
      editor.value = content;
      cleanContent = editor.value;
      isNew = false;
      sha = result.sha || "";
      trackCommit(result.commit, publicNow);
      showState();
      showToast(unpublish ? "已撤回为草稿" : (publicNow ? "已发布到 GitHub" : "已保存草稿"));
      info("已提交 GitHub：" + (result.commit || "成功") +
        "。" + (unpublish ? "撤回公开已提交，" : "当前是" + (publicNow ? "公开内容" : "草稿") + "，") +
        "预览站仍需等待自动部署完成。");
      const current = filename.value;
      try {
        const data = await request("GET");
        populateFiles(data.items, current);
      } catch (error) {
        info("GitHub 提交已经成功（" + (result.commit || "已提交") +
          "），但文件列表刷新失败：" + error.message +
          "。请勿重复提交；可单独点击刷新，或检查部署进度。", true);
      }
    } catch (error) {
      info("保存请求未确认成功：" + error.message +
        "。请先刷新并检查 GitHub 文件状态，避免重复提交。", true);
    } finally { busy(false); }
  }

  function renderMediaList() {
    const wrap = get("mediaList");
    wrap.replaceChildren();
    if (!mediaHistory.length) {
      wrap.append(el("p", "empty-msg", "暂无本次会话上传的图片"));
      return;
    }
    for (const m of mediaHistory) {
      const row = el("div", "list-row");
      const left = el("div", "media-left");
      const img = el("img", "media-thumb");
      img.src = m.blobUrl || m.url;
      img.alt = "图片";
      left.append(img, el("div", "media-path", m.url));
      const cp = el("button", "mini-btn", "复制");
      cp.type = "button";
      cp.addEventListener("click", () => {
        if (navigator.clipboard && navigator.clipboard.writeText) {
          navigator.clipboard.writeText(m.url).then(() => showToast("已复制：" + m.url));
        }
      });
      row.append(left, cp);
      wrap.append(row);
    }
  }

  async function upload() {
    if (isBusy || !filename.value) return info("请先新建或打开内容，再上传图片。", true);
    const image = imageInput.files?.[0];
    if (!image) return info("请先选择一张图片。", true);
    if (image.size > 4 * 1024 * 1024) return info("图片不能超过 4 MiB。", true);
    busy(true);
    try {
      const data = new FormData();
      data.append("file", image);
      const response = await fetch("/api/admin/upload", {
        method: "POST", credentials: "same-origin",
        headers: { "X-Requested-With": "Space-Admin" }, body: data,
      });
      const result = await response.json().catch(() => ({}));
      if (!response.ok) throw new Error(result.error || "图片上传失败（HTTP " + response.status + "）");
      const markdown = "![图片](" + result.imageUrl + ")";
      let blobUrl = "";
      if (/^\/uploads\/[A-Za-z0-9_-]+\.(png|jpe?g|webp|gif)$/.test(result.imageUrl)) {
        const previous = localImagePreviews.get(result.imageUrl);
        if (previous) URL.revokeObjectURL(previous);
        if (localImagePreviews.size >= 16) {
          const oldest = localImagePreviews.keys().next().value;
          URL.revokeObjectURL(localImagePreviews.get(oldest));
          localImagePreviews.delete(oldest);
        }
        blobUrl = URL.createObjectURL(image);
        localImagePreviews.set(result.imageUrl, blobUrl);
      }
      mediaHistory.unshift({ url: result.imageUrl, blobUrl });
      renderMediaList();
      editor.setRangeText(markdown, editor.selectionStart, editor.selectionEnd, "end");
      if (!previewOpen) editor.focus();
      imageInput.value = "";
      get("selectedImageLabel").textContent = "选择图片加入仓库";
      showState();
      trackCommit(result.commit, false);
      closeOverlay("mediaDrawerOverlay");
      showToast("图片已上传并插入 Markdown");
      info("图片已保存到 07xh/space：" + result.imageUrl +
        "。Markdown 已插入；预览站部署完成后图片才可访问。请保存正文。");
    } catch (error) { info(error.message, true); }
    finally { busy(false); }
  }

  async function remove() {
    if (isBusy || isNew || !filename.value || !sha) return;
    if (!confirm("确定永久删除 " + filename.value + "？此操作会提交到新博客仓库。")) return;
    busy(true);
    try {
      const result = await request("DELETE", "", { kind: kind.value, path: filename.value, sha });
      filename.value = "";
      editor.value = "";
      cleanContent = "";
      sha = "";
      trackCommit(result.commit, false);
      showState();
      currentView = lastListView || "posts";
      render();
      showToast("已删除文件");
      info("GitHub 已确认删除：" + (result.commit || "成功") + "；可检查该次部署。");
      try {
        const data = await request("GET");
        populateFiles(data.items);
      } catch (error) {
        info("GitHub 已确认删除（" + (result.commit || "已提交") +
          "），但文件列表刷新失败：" + error.message + "。请勿重复删除，可单独刷新。", true);
      }
    } catch (error) {
      info("删除请求未确认成功：" + error.message +
        "。请先检查 GitHub 文件状态，避免重复操作。", true);
    } finally { busy(false); }
  }

  function openOverlay(id) {
    const node = get(id);
    node.classList.add("open");
    node.setAttribute("aria-hidden", "false");
  }

  function closeOverlay(id) {
    const node = get(id);
    node.classList.remove("open");
    node.setAttribute("aria-hidden", "true");
  }

  /* 事件绑定 */
  editor.addEventListener("input", showState);
  get("epTitle").addEventListener("input", (e) => upsertFrontmatterField("title", JSON.stringify(e.target.value)));
  get("epExcerpt").addEventListener("input", (e) => upsertFrontmatterField("description", JSON.stringify(e.target.value)));
  get("epDate").addEventListener("change", (e) => { if (e.target.value) upsertFrontmatterField("published", e.target.value); });
  get("epCategory").addEventListener("input", (e) => upsertFrontmatterField("category", JSON.stringify(e.target.value)));
  get("epTags").addEventListener("input", (e) => {
    const list = e.target.value.split(/[,，]/).map((s) => s.trim()).filter(Boolean);
    upsertFrontmatterField("tags", "[" + list.map((s) => JSON.stringify(s)).join(", ") + "]");
  });
  get("epPinned").addEventListener("change", (e) => upsertFrontmatterField("pinned", String(e.target.checked)));

  previewButton.addEventListener("click", togglePreview);
  document.querySelectorAll("[data-edmode]").forEach((btn) => {
    if (btn === previewButton) return;
    btn.addEventListener("click", () => { if (!isBusy) setEditorMode(btn.dataset.edmode); });
  });
  for (const control of document.querySelectorAll("[data-format]")) {
    control.addEventListener("click", () => insertFormat(control.dataset.format));
  }

  fileSearch.addEventListener("input", () => populateFiles(listedItems));
  get("refresh").addEventListener("click", refresh);
  get("new").addEventListener("click", () => create("posts"));
  get("btnNewDynamic").addEventListener("click", () => create("dynamic"));
  get("load").addEventListener("click", load);
  get("upload").addEventListener("click", upload);
  get("save").addEventListener("click", () => save("keep"));
  get("publish").addEventListener("click", () => save("publish"));
  get("unpublish").addEventListener("click", () => save("unpublish"));
  get("delete").addEventListener("click", remove);
  get("check-deploy").addEventListener("click", checkDeploy);
  get("btnDrawerCheckDeploy").addEventListener("click", checkDeploy);
  get("epBackBtn").addEventListener("click", () => navigate(lastListView || "home"));

  get("btnToVisitor").addEventListener("click", () => { mode = "visitor"; render(); });
  get("btnToAdmin").addEventListener("click", () => { mode = "admin"; render(); });
  get("toggleShowDrafts").addEventListener("click", () => { showDrafts = !showDrafts; render(); });
  get("btnMediaDrawer").addEventListener("click", () => { renderMediaList(); openOverlay("mediaDrawerOverlay"); });
  get("btnEditorMedia").addEventListener("click", () => { renderMediaList(); openOverlay("mediaDrawerOverlay"); });
  get("btnCloseMediaDrawer").addEventListener("click", () => closeOverlay("mediaDrawerOverlay"));
  get("btnDeployDrawer").addEventListener("click", () => openOverlay("deployDrawerOverlay"));
  get("btnCloseDeployDrawer").addEventListener("click", () => closeOverlay("deployDrawerOverlay"));
  get("btnSearch").addEventListener("click", () => { openOverlay("searchModalOverlay"); renderSearchResults(); setTimeout(() => fileSearch.focus(), 40); });
  get("btnCloseSearch").addEventListener("click", () => closeOverlay("searchModalOverlay"));
  get("brandHomeLink").addEventListener("click", () => navigate("home"));

  get("btnTheme").addEventListener("click", () => {
    const cur = document.documentElement.getAttribute("data-theme");
    const next = cur === "dark" ? "light" : "dark";
    document.documentElement.setAttribute("data-theme", next);
    try { localStorage.setItem("space_admin_theme", next); } catch (e) {}
  });

  const artBtn = get("articlesMenuBtn");
  const artDrop = get("articlesDropdown");
  artBtn.addEventListener("click", (e) => {
    e.stopPropagation();
    const isOpen = artDrop.classList.toggle("open");
    artBtn.setAttribute("aria-expanded", String(isOpen));
  });
  document.addEventListener("click", () => {
    artDrop.classList.remove("open");
    artBtn.setAttribute("aria-expanded", "false");
  });

  document.querySelectorAll("[data-nav]").forEach((btn) => {
    btn.addEventListener("click", () => navigate(btn.getAttribute("data-nav")));
  });

  imageInput.addEventListener("change", () => {
    const f = imageInput.files?.[0];
    get("selectedImageLabel").textContent = f ? f.name : "选择图片加入仓库";
  });

  document.querySelectorAll(".overlay").forEach((ov) => {
    ov.addEventListener("click", (e) => { if (e.target === ov) closeOverlay(ov.id); });
  });

  editor.addEventListener("keydown", (event) => {
    if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === "s") {
      event.preventDefault();
      if (!isBusy && filename.value) save("keep");
    }
  });

  document.addEventListener("keydown", (e) => {
    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
      e.preventDefault();
      openOverlay("searchModalOverlay");
      renderSearchResults();
      setTimeout(() => fileSearch.focus(), 40);
    } else if (e.key === "Escape") {
      document.querySelectorAll(".overlay.open").forEach((ov) => closeOverlay(ov.id));
    }
  });

  kind.addEventListener("change", () => {
    if (!confirmDiscard()) {
      kind.value = activeKind;
      return;
    }
    activeKind = kind.value;
    fileSearch.value = "";
    listedItems = [];
    sha = "";
    isNew = false;
    filename.value = "";
    editor.value = "";
    cleanContent = "";
    showState();
    refresh();
  });

  setEditorMode("split");
  render();
  refresh();
})();
</script>
</body></html>`;

export async function onRequestGet({ request, env }) {
  const denied = await requirePreviewAdmin(request, env);
  if (denied?.status === 401 && usesGitHubLogin(env)) {
    return new Response(null, { status: 302, headers: { location: "/api/auth/login", "cache-control": "private, no-store" } });
  }
  if (denied) return denied;
  if (!String(env.SPACE_GITHUB_CONTENTS_TOKEN || "").trim()) {
    return privateJson({ error: "预览站后台密钥尚未配置，页面保持禁用。" }, 503);
  }
  const renewedCookie = usesGitHubLogin(env) ? await refreshTrustedSessionCookie(request, env) : null;
  const nonce = crypto.randomUUID().replace(/-/g, "");
  const html = HTML.replaceAll("__NONCE__", nonce).replace("__LOGOUT_HIDDEN__", usesGitHubLogin(env) ? "" : "hidden");
  return new Response(html, {
    status: 200,
    headers: {
      "content-type": "text/html; charset=utf-8",
      "cache-control": "private, no-store",
      ...(renewedCookie ? { "set-cookie": renewedCookie } : {}),
      "x-content-type-options": "nosniff",
      "x-frame-options": "DENY",
      "content-security-policy": "default-src 'none'; style-src 'nonce-" + nonce +
        "'; script-src 'nonce-" + nonce +
        "'; connect-src 'self'; img-src 'self' data: blob: https:; base-uri 'none'; form-action 'none'; frame-ancestors 'none'",
    },
  });
}
