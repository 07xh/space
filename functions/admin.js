// Private publishing workspace for 07xh/space with Apple liquid-glass UI.
// Reuses /api/admin/content, /api/admin/upload, /api/admin/deployment and GitHub OAuth.
import { privateJson, requirePreviewAdmin } from "../src/lib/preview-admin-auth.js";
import { usesGitHubLogin, refreshTrustedSessionCookie } from "../src/lib/github-admin-auth.js";

const HTML = String.raw`<!doctype html>
<html lang="zh-CN" data-theme="light">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width,initial-scale=1">
  <meta name="robots" content="noindex,nofollow">
  <title>07xh Space · 内容管理后台</title>
  <style nonce="__NONCE__">
    :root {
      color-scheme: light;
      --canvas: #eaf0f8;
      --surface: rgba(255, 255, 255, 0.62);
      --surface-solid: rgba(252, 253, 255, 0.92);
      --surface-muted: rgba(255, 255, 255, 0.52);
      --surface-hover: rgba(255, 255, 255, 0.82);
      --glass: rgba(255, 255, 255, 0.66);
      --glass-highlight: rgba(255, 255, 255, 0.88);
      --dock-bg: rgba(28, 30, 38, 0.78);
      --dock-text: #f5f7fa;
      --dock-muted: rgba(245, 247, 250, 0.72);
      --dock-border: rgba(255, 255, 255, 0.22);

      --border: rgba(255, 255, 255, 0.72);
      --border-outer: rgba(20, 34, 58, 0.08);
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
      --accent-green: #16794b;
      --accent-green-soft: rgba(22, 121, 75, 0.11);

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
      --max-w: 1120px;
      --font-sans: -apple-system, BlinkMacSystemFont, "SF Pro Display", "SF Pro Text", "Inter", "PingFang SC", "Hiragino Sans GB", "Microsoft YaHei", sans-serif;
      --font-mono: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace;
    }

    html[data-theme="dark"] {
      color-scheme: dark;
      --canvas: #090d16;
      --surface: rgba(24, 29, 42, 0.56);
      --surface-solid: rgba(22, 26, 36, 0.94);
      --surface-muted: rgba(255, 255, 255, 0.05);
      --surface-hover: rgba(255, 255, 255, 0.10);
      --glass: rgba(24, 29, 42, 0.64);
      --glass-highlight: rgba(255, 255, 255, 0.14);
      --dock-bg: rgba(34, 38, 52, 0.82);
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
      --accent-green: #4ade80;
      --accent-green-soft: rgba(74, 222, 128, 0.15);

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

    *, *::before, *::after {
      box-sizing: border-box;
    }

    [hidden] {
      display: none !important;
    }

    :focus-visible {
      outline: 2px solid var(--accent-blue);
      outline-offset: 2px;
    }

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

    button, input, textarea, select {
      font-family: inherit;
      font-size: inherit;
      color: inherit;
    }

    button:disabled, input:disabled, textarea:disabled, select:disabled {
      opacity: 0.55;
      cursor: not-allowed;
    }

    a {
      color: var(--accent-blue);
      text-decoration: none;
    }

    a:hover {
      text-decoration: underline;
    }

    .tabular {
      font-variant-numeric: tabular-nums;
    }

    .mono {
      font-family: var(--font-mono);
    }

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
      flex-shrink: 0;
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

    .nav-link:hover {
      color: var(--text);
      background: var(--surface-hover);
    }

    .nav-link.active {
      background: var(--surface);
      color: var(--text);
      box-shadow: 0 1px 3px rgba(0, 0, 0, 0.06);
    }

    html[data-theme="dark"] .nav-link.active {
      background: var(--surface-hover);
      box-shadow: none;
    }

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
      white-space: nowrap;
      text-decoration: none;
      transition: background-color 150ms ease, color 150ms ease;
    }

    .icon-btn:hover {
      background: var(--surface-hover);
      color: var(--text);
      text-decoration: none;
    }

    .icon-btn.danger:hover {
      color: var(--accent-pin);
      background: var(--accent-pin-soft);
    }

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
      padding: 28px 32px;
      display: flex;
      flex-direction: column;
      justify-content: space-between;
      gap: 20px;
    }

    .hero-card h1 {
      margin: 0;
      font-size: clamp(1.75rem, 3.2vw, 2.35rem);
      font-weight: 700;
      line-height: 1.16;
      letter-spacing: -0.035em;
      color: var(--text);
    }

    .hero-bio {
      margin: 10px 0 0;
      max-width: 52ch;
      font-size: 14.5px;
      line-height: 1.68;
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
      height: 36px;
      padding: 0 16px;
      border: none;
      border-radius: 999px;
      background: var(--accent);
      color: var(--accent-ink);
      font-size: 13.5px;
      font-weight: 500;
      cursor: pointer;
      white-space: nowrap;
      text-decoration: none;
      transition: opacity 150ms ease, transform 150ms ease;
    }

    .btn-primary:hover:not(:disabled) {
      opacity: 0.88;
      transform: translateY(-1px);
      text-decoration: none;
    }

    .btn-ghost {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      gap: 6px;
      height: 36px;
      padding: 0 15px;
      border: 1px solid var(--border-strong);
      border-radius: 999px;
      background: transparent;
      color: var(--text);
      font-size: 13.5px;
      font-weight: 500;
      cursor: pointer;
      white-space: nowrap;
      text-decoration: none;
      transition: background-color 150ms ease;
    }

    .btn-ghost:hover:not(:disabled) {
      background: var(--surface-hover);
      text-decoration: none;
    }

    .btn-danger {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      gap: 6px;
      height: 36px;
      padding: 0 14px;
      border: 1px solid rgba(214, 69, 58, 0.30);
      border-radius: 999px;
      background: transparent;
      color: var(--accent-pin);
      font-size: 13.5px;
      font-weight: 500;
      cursor: pointer;
      white-space: nowrap;
      transition: background-color 150ms ease;
    }

    .btn-danger:hover:not(:disabled) {
      background: var(--accent-pin-soft);
    }

    .mini-btn {
      height: 28px;
      padding: 0 10px;
      border: none;
      border-radius: 8px;
      background: transparent;
      color: var(--text-secondary);
      font-size: 13px;
      font-weight: 500;
      cursor: pointer;
      white-space: nowrap;
      transition: background-color 140ms ease, color 140ms ease;
    }

    .mini-btn:hover:not(:disabled) {
      background: var(--surface-hover);
      color: var(--text);
    }

    .mini-btn.active {
      background: var(--accent-blue-soft);
      color: var(--accent-blue);
    }

    .mini-btn.danger:hover:not(:disabled) {
      color: var(--accent-pin);
      background: var(--accent-pin-soft);
    }

    /* 状态卡 */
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
      width: 8px;
      height: 8px;
      border-radius: 50%;
      background: var(--accent-blue);
      flex-shrink: 0;
    }

    .live-dot.dirty {
      background: var(--accent-amber);
    }

    .live-dot.ok {
      background: var(--accent-green);
    }

    .live-dot.err {
      background: var(--accent-pin);
    }

    .stat-row {
      display: grid;
      grid-template-columns: repeat(3, minmax(0, 1fr));
      gap: 10px;
    }

    .stat-box {
      padding: 13px 12px;
      border-radius: 18px;
      background: var(--surface-muted);
      border: 1px solid var(--border);
      box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.45);
      width: 100%;
      text-align: left;
      cursor: pointer;
      transition: transform 150ms cubic-bezier(0.22, 1, 0.36, 1), background-color 150ms ease, border-color 150ms ease;
    }

    .stat-box:hover {
      background: var(--surface-hover);
      border-color: var(--border-strong);
      transform: translateY(-2px);
    }

    .stat-num {
      font-size: 20px;
      font-weight: 700;
      letter-spacing: -0.03em;
      line-height: 1.15;
      color: var(--text);
      overflow: hidden;
      text-overflow: ellipsis;
      white-space: nowrap;
    }

    .stat-lbl {
      margin-top: 4px;
      font-size: 12.5px;
      color: var(--text-muted);
    }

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

    /* 内容列表面板 */
    .panel-card {
      padding: 22px 26px;
    }

    .panel-head {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 12px;
      flex-wrap: wrap;
      padding-bottom: 14px;
      border-bottom: 1px solid var(--border);
    }

    .panel-head h2 {
      margin: 0;
      font-size: 17px;
      font-weight: 600;
      letter-spacing: -0.02em;
      display: inline-flex;
      align-items: center;
      gap: 8px;
    }

    .count-muted {
      font-weight: 400;
      font-size: 13.5px;
      color: var(--text-muted);
    }

    .posts-toolbar {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 10px;
      flex-wrap: wrap;
      padding: 14px 0 10px;
    }

    .toolbar-left,
    .toolbar-right {
      display: flex;
      align-items: center;
      gap: 8px;
      flex-wrap: wrap;
    }

    .inline-search {
      min-width: 220px;
      max-width: 340px;
      flex: 1;
      height: 36px;
      padding: 0 14px;
      border-radius: 999px;
      border: 1px solid var(--border-strong);
      background: var(--surface-muted);
      color: var(--text);
      font-size: 13.5px;
      outline: none;
    }

    .inline-search:focus {
      border-color: var(--accent-blue);
      background: var(--surface);
    }

    .pill-select {
      height: 36px;
      padding: 0 14px;
      border-radius: 999px;
      border: 1px solid var(--border-strong);
      background: var(--surface-muted);
      color: var(--text);
      font-size: 13.5px;
      font-weight: 500;
      outline: none;
      cursor: pointer;
    }

    .pill-select:focus {
      border-color: var(--accent-blue);
    }

    .file-list {
      display: flex;
      flex-direction: column;
    }

    .file-row {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 14px;
      width: 100%;
      padding: 13px 12px;
      margin: 0 -12px;
      border: none;
      border-bottom: 1px solid var(--border);
      border-radius: 14px;
      background: transparent;
      text-align: left;
      cursor: pointer;
      transition: background-color 140ms ease;
    }

    .file-row:last-child {
      border-bottom: none;
    }

    .file-row:hover {
      background: var(--surface-muted);
    }

    .file-row.active {
      background: var(--accent-blue-soft);
    }

    .file-row-main {
      display: flex;
      align-items: center;
      gap: 10px;
      min-width: 0;
      flex: 1;
    }

    .file-name {
      font-size: 14.5px;
      font-weight: 500;
      color: var(--text);
      overflow: hidden;
      text-overflow: ellipsis;
      white-space: nowrap;
    }

    .file-dir {
      font-size: 12px;
      padding: 2px 8px;
      border-radius: 999px;
      background: var(--surface-muted);
      border: 1px solid var(--border);
      color: var(--text-muted);
      flex-shrink: 0;
    }

    .file-row-right {
      display: flex;
      align-items: center;
      gap: 12px;
      flex-shrink: 0;
      font-size: 13px;
      color: var(--text-muted);
    }

    .file-open-hint {
      color: var(--accent-blue);
      font-weight: 500;
    }

    .empty-state {
      padding: 36px 16px;
      text-align: center;
      color: var(--text-muted);
      font-size: 14px;
    }

    /* 独立全宽编辑页 */
    .editor-page-head {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 12px;
      flex-wrap: wrap;
      margin-bottom: 14px;
    }

    .editor-head-left,
    .editor-head-right {
      display: flex;
      align-items: center;
      gap: 8px;
      flex-wrap: wrap;
      min-width: 0;
    }

    .filename-pill {
      height: 36px;
      min-width: 240px;
      max-width: 420px;
      padding: 0 14px;
      border-radius: 999px;
      border: 1px solid var(--border);
      background: var(--surface);
      color: var(--text-secondary);
      font-family: var(--font-mono);
      font-size: 13px;
      outline: none;
    }

    .state-badge {
      display: inline-flex;
      align-items: center;
      gap: 6px;
      height: 30px;
      padding: 0 12px;
      border-radius: 999px;
      font-size: 12.5px;
      font-weight: 500;
      background: var(--surface);
      border: 1px solid var(--border);
      color: var(--text-secondary);
    }

    .state-badge.draft {
      color: var(--accent-amber);
      background: var(--accent-amber-soft);
      border-color: transparent;
    }

    .state-badge.public {
      color: var(--accent-green);
      background: var(--accent-green-soft);
      border-color: transparent;
    }

    .editor-page-grid {
      display: grid;
      grid-template-columns: minmax(0, 1fr) 310px;
      gap: 16px;
      align-items: start;
    }

    .editor-canvas-card {
      padding: 20px 22px;
      display: flex;
      flex-direction: column;
      gap: 12px;
      min-width: 0;
    }

    .editor-toolbar-row {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 10px;
      flex-wrap: wrap;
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

    .seg-btn.active {
      background: var(--surface-solid);
      color: var(--text);
      box-shadow: 0 1px 3px rgba(0, 0, 0, 0.08);
    }

    .snippet-bar {
      display: inline-flex;
      align-items: center;
      gap: 4px;
      flex-wrap: wrap;
    }

    .editor-stage {
      display: grid;
      grid-template-columns: 1fr;
      gap: 12px;
      min-height: 58vh;
    }

    .editor-stage.split {
      grid-template-columns: 1fr 1fr;
    }

    .editor-full-textarea {
      width: 100%;
      min-height: 58vh;
      max-height: 74vh;
      padding: 16px 18px;
      border-radius: 16px;
      border: 1px solid var(--border-strong);
      background: var(--surface-muted);
      color: var(--text);
      font-family: var(--font-mono);
      font-size: 13.5px;
      line-height: 1.75;
      tab-size: 2;
      outline: none;
      resize: vertical;
    }

    .editor-full-textarea:focus {
      border-color: var(--accent-blue);
      background: var(--surface-solid);
    }

    .preview-pane {
      min-height: 58vh;
      max-height: 74vh;
      padding: 16px 20px;
      border-radius: 16px;
      border: 1px solid var(--border);
      background: var(--surface-muted);
      font-size: 14.5px;
      line-height: 1.82;
      overflow-y: auto;
      overflow-wrap: anywhere;
    }

    .preview-pane :first-child {
      margin-top: 0;
    }

    .preview-pane h1,
    .preview-pane h2,
    .preview-pane h3,
    .preview-pane h4 {
      line-height: 1.38;
      margin: 18px 0 8px;
      letter-spacing: -0.02em;
    }

    .preview-pane p,
    .preview-pane ul,
    .preview-pane ol,
    .preview-pane blockquote {
      margin: 8px 0 14px;
    }

    .preview-pane pre {
      white-space: pre-wrap;
      overflow-wrap: anywhere;
      background: var(--surface-solid);
      border: 1px solid var(--border);
      padding: 12px 14px;
      border-radius: 12px;
      font: 13px/1.6 var(--font-mono);
    }

    .preview-pane code {
      font-family: var(--font-mono);
      font-size: 13px;
      background: var(--surface-hover);
      padding: 1px 5px;
      border-radius: 5px;
    }

    .preview-pane pre code {
      background: transparent;
      padding: 0;
    }

    .preview-pane img {
      max-width: 100%;
      height: auto;
      border-radius: 12px;
      display: block;
      margin: 10px 0;
    }

    .preview-pane blockquote {
      border-left: 3px solid var(--accent-blue);
      padding-left: 12px;
      color: var(--text-secondary);
    }

    .editor-side-card {
      padding: 20px 22px;
      display: flex;
      flex-direction: column;
      gap: 14px;
    }

    .side-section-title {
      font-size: 14px;
      font-weight: 600;
      padding-bottom: 10px;
      border-bottom: 1px solid var(--border);
    }

    .meta-kv {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 8px;
      font-size: 13px;
      color: var(--text-secondary);
    }

    .meta-val {
      color: var(--text);
      font-weight: 500;
      overflow: hidden;
      text-overflow: ellipsis;
      white-space: nowrap;
      max-width: 180px;
    }

    .status-banner {
      padding: 12px 14px;
      border-radius: 14px;
      border: 1px solid var(--border);
      background: var(--surface-muted);
      font-size: 13px;
      line-height: 1.6;
      color: var(--text-secondary);
      overflow-wrap: anywhere;
      margin: 0;
    }

    .status-banner[data-error="true"] {
      background: var(--accent-pin-soft);
      border-color: rgba(214, 69, 58, 0.30);
      color: var(--accent-pin);
    }

    .hint-text {
      margin: 0;
      font-size: 12.5px;
      line-height: 1.6;
      color: var(--text-muted);
    }

    .side-actions {
      display: flex;
      flex-direction: column;
      gap: 8px;
    }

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
      padding: 0 13px;
      border: none;
      border-radius: 999px;
      background: transparent;
      color: var(--dock-muted);
      font-size: 13px;
      font-weight: 500;
      cursor: pointer;
      white-space: nowrap;
      text-decoration: none;
      transition: background-color 140ms ease, color 140ms ease;
    }

    .dock-btn:hover {
      color: var(--dock-text);
      background: rgba(255, 255, 255, 0.10);
      text-decoration: none;
    }

    .dock-btn.active {
      background: rgba(255, 255, 255, 0.16);
      color: #ffffff;
    }

    .dock-btn.cta {
      background: rgba(255, 255, 255, 0.94);
      color: #111318;
      font-weight: 600;
    }

    .dock-btn.cta:hover {
      background: #e4e4e7;
      color: #18181b;
    }

    .dock-sep {
      width: 1px;
      height: 18px;
      background: rgba(255, 255, 255, 0.16);
      margin: 0 3px;
      flex-shrink: 0;
    }

    /* 抽屉与弹窗 */
    .overlay {
      position: fixed;
      inset: 0;
      z-index: 90;
      background: rgba(8, 12, 22, 0.34);
      backdrop-filter: blur(6px);
      -webkit-backdrop-filter: blur(6px);
      display: none;
      justify-content: flex-end;
    }

    .overlay.open {
      display: flex;
    }

    .overlay.center {
      justify-content: center;
      align-items: center;
      padding: 20px;
    }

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

    @keyframes slideIn {
      from { transform: translateX(24px); opacity: 0.7; }
      to { transform: translateX(0); opacity: 1; }
    }

    .drawer-head {
      padding: 18px 22px;
      border-bottom: 1px solid var(--border);
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 12px;
    }

    .drawer-title {
      margin: 0;
      font-size: 16px;
      font-weight: 600;
    }

    .drawer-sub {
      margin: 2px 0 0;
      font-size: 12.5px;
      color: var(--text-muted);
      font-family: var(--font-mono);
    }

    .drawer-body {
      flex: 1;
      overflow-y: auto;
      padding: 20px 22px;
      display: flex;
      flex-direction: column;
      gap: 14px;
    }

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
      max-height: 82vh;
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

    .search-head {
      padding: 14px 18px;
      border-bottom: 1px solid var(--border);
      display: flex;
      align-items: center;
      gap: 10px;
    }

    .search-modal-input {
      flex: 1;
      border: none;
      background: transparent;
      outline: none;
      font-size: 15px;
      color: var(--text);
    }

    .modal-body {
      padding: 10px;
      overflow-y: auto;
    }

    .search-item {
      width: 100%;
      padding: 10px 12px;
      border: none;
      border-radius: 12px;
      background: transparent;
      text-align: left;
      cursor: pointer;
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 10px;
      color: var(--text);
    }

    .search-item:hover {
      background: var(--surface-muted);
    }

    .list-row {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 12px;
      padding: 10px 0;
      border-bottom: 1px solid var(--border);
      font-size: 13.5px;
    }

    .list-row:last-child {
      border-bottom: none;
    }

    .drop-zone {
      display: block;
      border: 1px dashed var(--border-strong);
      border-radius: 16px;
      padding: 22px 16px;
      text-align: center;
      color: var(--text-secondary);
      background: var(--surface-muted);
      cursor: pointer;
      transition: border-color 150ms ease, background-color 150ms ease;
    }

    .drop-zone:hover {
      border-color: var(--accent-blue);
      background: var(--surface-hover);
    }

    .drop-title {
      font-weight: 600;
      color: var(--text);
    }

    .drop-sub {
      font-size: 12.5px;
      color: var(--text-muted);
      margin-top: 4px;
    }

    .media-thumb {
      width: 44px;
      height: 44px;
      border-radius: 10px;
      object-fit: cover;
      border: 1px solid var(--border);
      flex-shrink: 0;
    }

    .media-row-left {
      display: flex;
      align-items: center;
      gap: 10px;
      min-width: 0;
      flex: 1;
    }

    .media-meta {
      min-width: 0;
      flex: 1;
    }

    .media-url {
      font-family: var(--font-mono);
      font-size: 12.5px;
      color: var(--text);
      overflow: hidden;
      text-overflow: ellipsis;
      white-space: nowrap;
    }

    .toast-wrap {
      position: fixed;
      right: 20px;
      bottom: 84px;
      z-index: 120;
      display: flex;
      flex-direction: column;
      gap: 8px;
      pointer-events: none;
    }

    .toast {
      padding: 10px 15px;
      border-radius: 12px;
      background: var(--dock-bg);
      color: #ffffff;
      box-shadow: var(--shadow-card-hover);
      font-size: 13px;
    }

    .site-footer {
      margin-top: 24px;
      padding: 14px 4px 0;
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 12px;
      flex-wrap: wrap;
      font-size: 13px;
      color: var(--text-muted);
    }

    .sr-only-select {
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
      .hero-bento,
      .editor-page-grid,
      .editor-stage.split {
        grid-template-columns: 1fr;
      }
      .top-nav {
        flex-wrap: wrap;
      }
      .kbd {
        display: none;
      }
      .hero-card {
        padding: 22px 20px;
      }
      .panel-card,
      .editor-canvas-card {
        padding: 18px 16px;
      }
      .filename-pill {
        min-width: 0;
        width: 100%;
        max-width: 100%;
      }
    }

    @media (prefers-reduced-motion: reduce) {
      *, *::before, *::after {
        animation-duration: 0.01ms !important;
        transition-duration: 0.01ms !important;
      }
    }
  </style>
</head>
<body>
  <!-- 悬浮三段胶囊导航 -->
  <div class="top-nav-wrap">
    <div class="top-nav">
      <button class="nav-pill brand-pill" type="button" id="brandHomeBtn">
        <span class="brand-mark"></span>
        <span>07xh Space</span>
      </button>

      <nav class="nav-pill" aria-label="后台导航">
        <button class="nav-link active" type="button" data-view="list" data-kind="posts">文章</button>
        <button class="nav-link" type="button" data-view="list" data-kind="dynamic">动态</button>
        <button class="nav-link" type="button" data-view="editor">编辑器</button>
      </nav>

      <div class="nav-pill">
        <button class="icon-btn" id="btnQuickSearch" type="button" aria-label="快捷搜索">
          <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="11" cy="11" r="7"/><path d="M20 20l-3.5-3.5"/></svg>
          <span class="kbd">Ctrl K</span>
        </button>
        <button class="icon-btn" id="btnTheme" type="button" aria-label="切换明暗主题">
          <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M4.93 19.07l1.41-1.41M17.66 6.34l1.41-1.41"/></svg>
        </button>
        <a class="icon-btn" href="/" target="_blank" rel="noopener">预览站 ↗</a>
        <button class="icon-btn danger" id="logout" type="button" __LOGOUT_HIDDEN__>退出</button>
      </div>
    </div>
  </div>

  <main class="main-container">
    <!-- 列表与概览视图 -->
    <section id="listView" aria-label="内容管理概览">
      <div class="hero-bento">
        <div class="card hero-card">
          <div>
            <h1>小慌 · 内容管理</h1>
            <p class="hero-bio">0701000.xyz 私有发布台。所有保存、发布与删除操作均直接提交至 07xh/space 主分支，并由 GitHub Actions 自动构建部署至 Cloudflare Workers。</p>
          </div>
          <div class="hero-actions">
            <button class="btn-primary" id="new" type="button">+ 新建草稿</button>
            <button class="btn-ghost" id="refresh" type="button">刷新目录</button>
            <button class="btn-ghost" id="btnOpenDeployHero" type="button">部署进度</button>
          </div>
        </div>

        <div class="card status-card">
          <div class="status-card-head">
            <span class="status-card-title">
              <span class="live-dot" id="workspaceDot"></span>
              <span id="workspaceStateLabel">工作区已就绪</span>
            </span>
            <button class="mini-btn" id="btnOpenDeployCard" type="button">详情</button>
          </div>
          <div class="stat-row tabular">
            <button class="stat-box" type="button" id="statPostsBtn">
              <div class="stat-num" id="statCurrentCount">-</div>
              <div class="stat-lbl" id="statCurrentLabel">当前目录 →</div>
            </button>
            <button class="stat-box" type="button" id="statEditorBtn">
              <div class="stat-num" id="statOpenFile">未打开</div>
              <div class="stat-lbl">编辑中 →</div>
            </button>
            <button class="stat-box" type="button" id="statCommitBtn">
              <div class="stat-num mono" id="statCommitShort">--</div>
              <div class="stat-lbl">最近提交 →</div>
            </button>
          </div>
          <div class="status-meta tabular">
            <span class="mono">07xh/space · main</span>
            <span>Astro · Workers</span>
          </div>
        </div>
      </div>

      <div class="card panel-card">
        <div class="panel-head">
          <h2>
            <span id="collectionHeading">文章目录</span>
            <span id="file-count" class="count-muted tabular" aria-live="polite">读取文件列表中…</span>
          </h2>
          <div class="toolbar-right">
            <select id="kind" class="pill-select" aria-label="内容类型">
              <option value="posts">文章 (posts)</option>
              <option value="dynamic">动态 (dynamic)</option>
            </select>
            <button class="btn-ghost" id="load" type="button">打开所选</button>
          </div>
        </div>

        <div class="posts-toolbar">
          <input id="file-search" class="inline-search" type="search" placeholder="筛选文章或动态文件名……" aria-label="搜索内容文件">
          <div class="toolbar-right">
            <a class="mini-btn" href="https://github.com/07xh/space/actions" target="_blank" rel="noopener">GitHub Actions ↗</a>
          </div>
        </div>

        <select id="files" size="12" class="sr-only-select" aria-label="选择文章或动态文件"></select>
        <div id="fileListView" class="file-list" role="list"></div>
      </div>

      <footer class="site-footer">
        <span>© 07xh Space · 私有内容工作台</span>
        <span>发布方式：写入 main 分支后由 GitHub Actions 自动构建并复测</span>
      </footer>
    </section>

    <!-- 全宽 Markdown 编辑器视图 -->
    <section id="editorView" aria-label="内容编辑" hidden>
      <div class="editor-page-head">
        <div class="editor-head-left">
          <button class="btn-ghost" id="btnBackToList" type="button">← 返回列表</button>
          <input id="filename" class="filename-pill" readonly placeholder="先选择文件或新建草稿" aria-label="当前文件路径">
          <span id="publish-state" class="state-badge" aria-live="polite">当前状态：未打开内容</span>
        </div>
        <div class="editor-head-right">
          <button class="btn-danger" id="delete" type="button">删除当前文件</button>
          <button class="btn-ghost" id="unpublish" type="button" hidden>撤回公开，改为草稿</button>
          <button class="btn-ghost" id="save" type="button">保存修改</button>
          <button class="btn-primary" id="publish" type="button">发布到预览站</button>
        </div>
      </div>

      <div class="editor-page-grid">
        <div class="card editor-canvas-card">
          <div class="editor-toolbar-row">
            <div class="segmented" role="tablist" aria-label="编辑器视图模式">
              <button class="seg-btn active" type="button" data-edmode="split">分栏</button>
              <button class="seg-btn" type="button" data-edmode="edit">写作</button>
              <button class="seg-btn" type="button" id="toggle-preview" data-edmode="preview" aria-pressed="false">预览正文</button>
            </div>
            <div class="snippet-bar" aria-label="Markdown 快捷格式">
              <button class="mini-btn" type="button" data-format="heading">H2</button>
              <button class="mini-btn" type="button" data-format="bold">加粗</button>
              <button class="mini-btn" type="button" data-format="list">列表</button>
              <button class="mini-btn" type="button" data-format="code">代码</button>
              <button class="mini-btn" type="button" data-format="link">链接</button>
              <button class="mini-btn" type="button" id="btnOpenMediaEditor">插图</button>
            </div>
          </div>

          <div id="editorStage" class="editor-stage split">
            <textarea id="editor" class="editor-full-textarea" spellcheck="false" aria-label="Markdown 文本编辑器" placeholder="先从列表打开文件或点击新建草稿……"></textarea>
            <div id="preview-pane" class="preview-pane" role="region" aria-label="正文排版预览"></div>
          </div>
          <p class="hint-text">快捷键：Ctrl / Cmd + S 保存修改。预览只展示常用 Markdown 格式，不执行 HTML；正式样式以 Astro 部署后为准。</p>
        </div>

        <aside class="card editor-side-card">
          <div class="side-section-title">文档与状态</div>
          <div class="meta-kv">
            <span>版本 SHA</span>
            <span class="meta-val mono" id="metaSha">未同步</span>
          </div>
          <div class="meta-kv">
            <span>字符数</span>
            <span class="meta-val tabular" id="metaWords">0</span>
          </div>
          <div class="meta-kv">
            <span>工作区变更</span>
            <span class="meta-val" id="metaDirty">无未保存修改</span>
          </div>

          <p id="status" class="status-banner" role="status" aria-live="polite">已加载编辑器。管理员身份已验证。</p>

          <div class="side-section-title">部署核对</div>
          <p id="deploy-status" class="hint-text" aria-live="polite">本次会话尚无待检查的 GitHub 提交。</p>
          <div class="side-actions">
            <button class="btn-ghost" id="check-deploy" type="button">检查上次提交的部署进度</button>
            <a id="deploy-link" class="mini-btn" target="_blank" rel="noopener noreferrer" hidden>查看对应 GitHub Actions ↗</a>
          </div>
        </aside>
      </div>
    </section>
  </main>

  <!-- 底部悬浮管理 Dock -->
  <div class="admin-dock-wrap" role="region" aria-label="后台快捷栏">
    <div class="admin-dock">
      <button class="dock-btn cta" id="dockNew" type="button">+ 新建草稿</button>
      <span class="dock-sep"></span>
      <button class="dock-btn active" id="dockPosts" type="button">文章</button>
      <button class="dock-btn" id="dockDynamic" type="button">动态</button>
      <button class="dock-btn" id="dockEditor" type="button">编辑器</button>
      <span class="dock-sep"></span>
      <button class="dock-btn" id="dockMedia" type="button">媒体库</button>
      <button class="dock-btn" id="dockDeploy" type="button">部署</button>
    </div>
  </div>

  <!-- 媒体上传抽屉 -->
  <div class="overlay" id="mediaDrawerOverlay" aria-hidden="true">
    <div class="drawer" role="dialog" aria-modal="true" aria-label="媒体库与图片上传">
      <div class="drawer-head">
        <div>
          <h3 class="drawer-title">媒体上传</h3>
          <p class="drawer-sub">/api/admin/upload · PNG/JPEG/WebP/GIF ≤ 4 MiB</p>
        </div>
        <button class="icon-btn" id="btnCloseMediaDrawer" type="button" aria-label="关闭">✕</button>
      </div>
      <div class="drawer-body">
        <label class="drop-zone" for="image-file">
          <div class="drop-title" id="selectedImageName">点击选择图片文件</div>
          <div class="drop-sub">后端执行文件魔数校验并自动拒绝 SVG；上传后直接插入 Markdown</div>
          <input id="image-file" type="file" accept="image/png,image/jpeg,image/webp,image/gif" class="sr-only-select" aria-label="选择图片">
        </label>
        <button class="btn-primary" id="upload" type="button">上传图片并插入 Markdown</button>
        <div class="side-section-title">本次会话已上传</div>
        <div id="uploadedMediaList">
          <p class="hint-text">暂无本次会话上传的图片。</p>
        </div>
      </div>
    </div>
  </div>

  <!-- 部署抽屉 -->
  <div class="overlay" id="deployDrawerOverlay" aria-hidden="true">
    <div class="drawer" role="dialog" aria-modal="true" aria-label="部署与后端状态">
      <div class="drawer-head">
        <div>
          <h3 class="drawer-title">部署与后端状态</h3>
          <p class="drawer-sub">/api/admin/deployment</p>
        </div>
        <button class="icon-btn" id="btnCloseDeployDrawer" type="button" aria-label="关闭">✕</button>
      </div>
      <div class="drawer-body">
        <div class="list-row"><span>目标仓库</span><span class="mono">07xh/space (main)</span></div>
        <div class="list-row"><span>鉴权方式</span><span>GitHub OAuth / Access</span></div>
        <div class="list-row"><span>内容接口</span><span class="mono">/api/admin/content</span></div>
        <div class="list-row"><span>最近提交</span><span class="mono" id="drawerCommitSha">暂无</span></div>
        <p class="status-banner" id="drawerDeployStatus">本次会话尚无待检查的 GitHub 提交。</p>
        <a id="drawerDeployLink" class="btn-ghost" target="_blank" rel="noopener noreferrer" hidden>在 GitHub Actions 中查看 ↗</a>
      </div>
      <div class="drawer-foot">
        <span class="hint-text">自动构建含上线冒烟复测</span>
        <button class="btn-primary" id="btnDrawerCheckDeploy" type="button">检查部署进度</button>
      </div>
    </div>
  </div>

  <!-- 快捷搜索弹窗 -->
  <div class="overlay center" id="searchModalOverlay" aria-hidden="true">
    <div class="modal" role="dialog" aria-modal="true" aria-label="快捷搜索文件">
      <div class="search-head">
        <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="11" cy="11" r="7"/><path d="M20 20l-3.5-3.5"/></svg>
        <input id="quickSearchInput" class="search-modal-input" type="text" placeholder="搜索当前目录文件名，回车或点击打开……">
        <button class="icon-btn" id="btnCloseSearch" type="button" aria-label="关闭">✕</button>
      </div>
      <div class="modal-body" id="quickSearchResults"></div>
    </div>
  </div>

  <div class="toast-wrap" id="toastWrap" aria-live="polite"></div>

<script nonce="__NONCE__">
(() => {
  "use strict";
  const get = (id) => document.getElementById(id);
  const kind = get("kind");
  const files = get("files");
  const fileSearch = get("file-search");
  const fileListView = get("fileListView");
  const listView = get("listView");
  const editorView = get("editorView");
  const editorStage = get("editorStage");
  const filename = get("filename");
  const editor = get("editor");
  const previewPane = get("preview-pane");
  const previewButton = get("toggle-preview");
  const status = get("status");
  const publishState = get("publish-state");
  const deploymentStatus = get("deploy-status");
  const deploymentLink = get("deploy-link");
  const drawerDeployStatus = get("drawerDeployStatus");
  const drawerDeployLink = get("drawerDeployLink");
  const drawerCommitSha = get("drawerCommitSha");
  const imageInput = get("image-file");
  const selectedImageName = get("selectedImageName");
  const uploadedMediaList = get("uploadedMediaList");

  let listedItems = [];
  let previewOpen = false;
  let editorMode = "split";
  let currentView = "list";
  let sha = "";
  let isNew = false;
  let isBusy = false;
  let cleanContent = "";
  let activeKind = kind.value;
  let lastCommit = "";
  let lastCommitIsPublic = false;
  const localImagePreviews = new Map();
  const uploadedHistory = [];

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
    setTimeout(() => { el.remove(); }, 2800);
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
      const result = await fetch("/api/auth/logout", {
        method: "POST",
        headers: { "X-Requested-With": "Space-Admin" },
      });
      if (!result.ok) throw new Error("退出登录失败，请重试。");
      location.href = "/";
    } catch (error) {
      info(error.message, true);
    }
  });

  window.addEventListener("beforeunload", (event) => {
    if (!hasUnsavedChanges()) return;
    event.preventDefault();
    event.returnValue = "";
  });

  function setView(next) {
    currentView = next;
    listView.hidden = next !== "list";
    editorView.hidden = next !== "editor";
    document.querySelectorAll(".top-nav .nav-link").forEach((btn) => {
      const v = btn.dataset.view;
      const k = btn.dataset.kind;
      const active = v === "editor"
        ? next === "editor"
        : (next === "list" && k === kind.value);
      btn.classList.toggle("active", active);
    });
    get("dockPosts").classList.toggle("active", next === "list" && kind.value === "posts");
    get("dockDynamic").classList.toggle("active", next === "list" && kind.value === "dynamic");
    get("dockEditor").classList.toggle("active", next === "editor");
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function setEditorMode(mode) {
    editorMode = mode;
    previewOpen = mode === "preview";
    editorStage.classList.toggle("split", mode === "split");
    editor.hidden = mode === "preview";
    previewPane.hidden = mode === "edit";
    document.querySelectorAll("[data-edmode]").forEach((btn) => {
      btn.classList.toggle("active", btn.dataset.edmode === mode);
    });
    previewButton.textContent = previewOpen ? "返回编辑" : "预览正文";
    previewButton.setAttribute("aria-pressed", String(previewOpen));
    if (mode !== "edit") renderPreview();
    if (mode !== "preview") editor.focus();
  }

  function openOverlay(id) {
    const el = get(id);
    el.classList.add("open");
    el.setAttribute("aria-hidden", "false");
  }

  function closeOverlay(id) {
    const el = get(id);
    el.classList.remove("open");
    el.setAttribute("aria-hidden", "true");
  }

  function draftStatus(text) {
    const metadata = text.match(/^---\r?\n([\s\S]*?)\r?\n---/);
    if (!metadata) return "无有效 Frontmatter";
    return /^draft:\s*true\s*$/m.test(metadata[1]) ? "草稿（不公开）" : "已公开（保存会更新预览站）";
  }

  function updateWorkspaceSummary() {
    const dirty = hasUnsavedChanges();
    const dot = get("workspaceDot");
    const label = get("workspaceStateLabel");
    dot.className = "live-dot" + (dirty ? " dirty" : lastCommit ? " ok" : "");
    label.textContent = dirty ? "有未保存修改" : lastCommit ? "最近提交 " + lastCommit.slice(0, 7) : "工作区已就绪";
    get("statCurrentCount").textContent = String(listedItems.length);
    get("statCurrentLabel").textContent = kind.value === "posts" ? "文章文件 →" : "动态文件 →";
    get("collectionHeading").textContent = kind.value === "posts" ? "文章目录" : "动态目录";
    const shortName = filename.value ? filename.value.split("/").pop() : "未打开";
    get("statOpenFile").textContent = shortName;
    get("statCommitShort").textContent = lastCommit ? lastCommit.slice(0, 7) : "--";
    get("metaSha").textContent = sha ? sha.slice(0, 10) : (isNew ? "新建未提交" : "未打开");
    get("metaWords").textContent = String(editor.value.length);
    get("metaDirty").textContent = dirty ? "已修改（未保存）" : "已与当前版本同步";
  }

  function showState() {
    const state = filename.value ? draftStatus(editor.value) : "未选择内容";
    publishState.textContent = "当前状态：" + state;
    publishState.className = "state-badge" +
      (state.startsWith("草稿") ? " draft" : state.startsWith("已公开") ? " public" : "");
    get("unpublish").hidden = !filename.value || isNew || !state.startsWith("已公开");
    updateWorkspaceSummary();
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

  function syncDeployText(text, url) {
    deploymentStatus.textContent = text;
    drawerDeployStatus.textContent = text;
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
    drawerCommitSha.textContent = lastCommit.slice(0, 12);
    syncDeployText(
      "提交 " + lastCommit.slice(0, 8) + " 已写入 GitHub（" +
      (isPublic ? "公开内容" : "草稿或附件") + "）；点击按钮核对 Actions 及预览站部署。",
      ""
    );
    updateWorkspaceSummary();
  }

  async function checkDeploy() {
    if (isBusy) return;
    if (!lastCommit) {
      syncDeployText("请先保存文章、动态或上传图片，获取提交编号后再检查。", "");
      return;
    }
    busy(true);
    syncDeployText("正在查询提交 " + lastCommit.slice(0, 8) + " 的 GitHub Actions 状态…", "");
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
      const text = "提交 " + lastCommit.slice(0, 8) + "：" +
        (messages[result.phase] || "状态无法识别，请打开 Actions 检查。");
      const run = result.verify || result.deploy;
      const validUrl = run && /^https:\/\/github\.com\/07xh\/space\/actions\/runs\/\d+$/.test(run.url)
        ? run.url : "";
      syncDeployText(text, validUrl);
      showToast("部署状态已更新");
    } catch (error) {
      syncDeployText("部署结果查询失败：" + error.message, "");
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
      const el = get(id);
      if (el) el.disabled = next;
    }
  }

  async function request(method, path, body) {
    const options = { method, credentials: "same-origin", headers: { "X-Requested-With": "Space-Admin" } };
    if (body) {
      options.headers["Content-Type"] = "application/json";
      options.body = JSON.stringify(body);
    }
    const response = await fetch("/api/admin/content?kind=" + encodeURIComponent(kind.value) +
      (path ? "&path=" + encodeURIComponent(path) : ""), options);
    const data = await response.json().catch(() => ({}));
    if (!response.ok) throw new Error(data.error || "HTTP " + response.status);
    return data;
  }

  function formatSize(bytes) {
    if (!Number.isFinite(bytes)) return "";
    if (bytes < 1024) return bytes + " B";
    return (bytes / 1024).toFixed(1) + " KB";
  }

  function renderFileListRows(filtered, prefix, keepPath) {
    fileListView.replaceChildren();
    if (!filtered.length) {
      const empty = document.createElement("div");
      empty.className = "empty-state";
      empty.textContent = listedItems.length ? "没有匹配的文件名" : "当前目录暂无文件，点击上方「+ 新建草稿」开始写作";
      fileListView.append(empty);
      return;
    }
    for (const item of filtered) {
      const label = item.path.startsWith(prefix) ? item.path.slice(prefix.length) : item.path;
      const slash = label.lastIndexOf("/");
      const dir = slash >= 0 ? label.slice(0, slash) : "";
      const base = slash >= 0 ? label.slice(slash + 1) : label;

      const row = document.createElement("button");
      row.type = "button";
      row.className = "file-row" + (item.path === keepPath ? " active" : "");
      row.setAttribute("role", "listitem");

      const main = document.createElement("span");
      main.className = "file-row-main";
      if (dir) {
        const badge = document.createElement("span");
        badge.className = "file-dir";
        badge.textContent = dir;
        main.append(badge);
      }
      const nameEl = document.createElement("span");
      nameEl.className = "file-name";
      nameEl.textContent = base;
      main.append(nameEl);

      const right = document.createElement("span");
      right.className = "file-row-right tabular";
      const sizeEl = document.createElement("span");
      sizeEl.textContent = formatSize(item.size);
      const hintEl = document.createElement("span");
      hintEl.className = "file-open-hint";
      hintEl.textContent = item.path === filename.value ? "编辑中 →" : "打开 →";
      right.append(sizeEl, hintEl);

      row.append(main, right);
      row.addEventListener("click", () => {
        files.value = item.path;
        load();
      });
      fileListView.append(row);
    }
  }

  function populateFiles(items, selectedPath = "") {
    listedItems = items;
    const prefix = "src/content/" + kind.value + "/";
    const term = fileSearch.value.trim().toLocaleLowerCase();
    const keepPath = selectedPath || files.value;
    files.replaceChildren();
    const filtered = [];
    for (const item of items) {
      const label = item.path.startsWith(prefix) ? item.path.slice(prefix.length) : item.path;
      if (term && !label.toLocaleLowerCase().includes(term)) continue;
      files.add(new Option(label, item.path));
      filtered.push(item);
    }
    if (keepPath) files.value = keepPath;
    else files.selectedIndex = -1;
    get("file-count").textContent = "显示 " + files.options.length + " / " + items.length + " 个文件";
    renderFileListRows(filtered, prefix, keepPath);
    updateWorkspaceSummary();
  }

  async function refresh() {
    if (isBusy) return;
    busy(true);
    try {
      const data = await request("GET");
      populateFiles(data.items, filename.value);
      info("目录已更新，共 " + data.items.length + " 个文件。");
    } catch (error) {
      info(error.message, true);
    } finally {
      busy(false);
    }
  }

  async function load() {
    if (isBusy || !files.value || !confirmDiscard()) return;
    busy(true);
    try {
      const result = await request("GET", files.value);
      filename.value = result.path;
      editor.value = result.content;
      cleanContent = result.content;
      sha = result.sha;
      isNew = false;
      showState();
      populateFiles(listedItems, result.path);
      setView("editor");
      info("已打开 " + result.path + "；当前版本已记录，保存会检查并发修改。");
    } catch (error) {
      info(error.message, true);
    } finally {
      busy(false);
    }
  }

  function create() {
    if (isBusy || !confirmDiscard()) return;
    const name = prompt("输入文件名（仅字母、数字、连字符、下划线，不含扩展名）");
    if (!name) return;
    const slug = name.trim();
    if (!/^[A-Za-z0-9][A-Za-z0-9_-]{0,70}$/.test(slug)) {
      info("文件名格式不正确。", true);
      return;
    }
    const now = new Date();
    // Use the author's browser-local calendar date, not UTC (which can be
    // yesterday during early morning hours in Asia/Tokyo).
    const today = [now.getFullYear(), String(now.getMonth() + 1).padStart(2, "0"),
      String(now.getDate()).padStart(2, "0")].join("-");
    filename.value = "src/content/" + kind.value + "/" + slug + ".md";
    editor.value = kind.value === "posts"
      ? "---\ntitle: \"新文章\"\npublished: " + today +
        "\ndescription: \"\"\ndraft: true\ncategory: \"\"\ntags: []\n---\n\n在这里编写正文。\n"
      : "---\npublished: " + today + "\ndraft: true\npinned: false\n---\n\n在这里编写动态。\n";
    sha = "";
    cleanContent = "";
    isNew = true;
    showState();
    setView("editor");
    info("已创建本地草稿，尚未写入 GitHub；保存后才会触发预览站部署。");
  }

  async function save(mode = "keep") {
    if (isBusy || !filename.value) return info("请先打开文件或新建草稿。", true);
    const publish = mode === "publish";
    const unpublish = mode === "unpublish";
    if (unpublish && (isNew || !draftStatus(editor.value).startsWith("已公开"))) {
      return info("当前文件尚未公开，无需撤回。", true);
    }
    let content;
    try {
      content = publish ? setDraft(editor.value, false)
        : unpublish ? setDraft(editor.value, true) : editor.value;
    } catch (error) {
      return info(error.message, true);
    }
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
      cleanContent = content;
      isNew = false;
      sha = result.sha || "";
      trackCommit(result.commit, publicNow);
      showState();
      showToast(unpublish ? "已撤回为草稿并提交" : (publicNow ? "已发布提交到 GitHub" : "草稿已保存到 GitHub"));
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
    } finally {
      busy(false);
    }
  }

  function renderUploadedMedia() {
    uploadedMediaList.replaceChildren();
    if (!uploadedHistory.length) {
      const p = document.createElement("p");
      p.className = "hint-text";
      p.textContent = "暂无本次会话上传的图片。";
      uploadedMediaList.append(p);
      return;
    }
    for (const item of uploadedHistory) {
      const row = document.createElement("div");
      row.className = "list-row";
      const left = document.createElement("div");
      left.className = "media-row-left";
      const thumb = document.createElement("img");
      thumb.className = "media-thumb";
      thumb.src = item.blobUrl || item.url;
      thumb.alt = "已上传图片";
      const meta = document.createElement("div");
      meta.className = "media-meta";
      const urlEl = document.createElement("div");
      urlEl.className = "media-url";
      urlEl.textContent = item.url;
      meta.append(urlEl);
      left.append(thumb, meta);

      const copyBtn = document.createElement("button");
      copyBtn.type = "button";
      copyBtn.className = "mini-btn";
      copyBtn.textContent = "复制";
      copyBtn.addEventListener("click", () => {
        if (navigator.clipboard && navigator.clipboard.writeText) {
          navigator.clipboard.writeText(item.url).then(() => showToast("已复制图片路径"));
        }
      });
      row.append(left, copyBtn);
      uploadedMediaList.append(row);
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
        method: "POST",
        credentials: "same-origin",
        headers: { "X-Requested-With": "Space-Admin" },
        body: data,
      });
      const result = await response.json().catch(() => ({}));
      if (!response.ok) throw new Error(result.error || "图片上传失败（HTTP " + response.status + "）");
      const markdown = "![图片](" + result.imageUrl + ")";
      let blobUrl = "";
      // Before Pages deploys /uploads/, the editor can display the selected
      // local image without waiting for GitHub Actions or changing the URL.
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
      uploadedHistory.unshift({ url: result.imageUrl, blobUrl });
      renderUploadedMedia();
      editor.setRangeText(markdown, editor.selectionStart, editor.selectionEnd, "end");
      if (!previewOpen) editor.focus();
      imageInput.value = "";
      selectedImageName.textContent = "点击选择图片文件";
      showState();
      trackCommit(result.commit, false);
      closeOverlay("mediaDrawerOverlay");
      showToast("图片已上传并插入 Markdown");
      info("图片已保存到 07xh/space：" + result.imageUrl +
        "。Markdown 已插入；预览站部署完成后图片才可访问。请保存正文。");
    } catch (error) {
      info(error.message, true);
    } finally {
      busy(false);
    }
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
      setView("list");
      showToast("已从 GitHub 删除文件");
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
    } finally {
      busy(false);
    }
  }

  function switchKind(nextKind) {
    if (kind.value === nextKind) {
      setView("list");
      return;
    }
    if (!confirmDiscard()) return;
    kind.value = nextKind;
    activeKind = nextKind;
    fileSearch.value = "";
    listedItems = [];
    sha = "";
    isNew = false;
    filename.value = "";
    editor.value = "";
    cleanContent = "";
    showState();
    setView("list");
    refresh();
  }

  function renderQuickSearch(query) {
    const wrap = get("quickSearchResults");
    wrap.replaceChildren();
    const prefix = "src/content/" + kind.value + "/";
    const q = query.trim().toLocaleLowerCase();
    const matches = listedItems.filter((item) => {
      const label = item.path.startsWith(prefix) ? item.path.slice(prefix.length) : item.path;
      return !q || label.toLocaleLowerCase().includes(q);
    }).slice(0, 20);
    if (!matches.length) {
      const empty = document.createElement("div");
      empty.className = "empty-state";
      empty.textContent = "无匹配文件";
      wrap.append(empty);
      return;
    }
    for (const item of matches) {
      const label = item.path.startsWith(prefix) ? item.path.slice(prefix.length) : item.path;
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "search-item";
      const left = document.createElement("span");
      left.textContent = label;
      const right = document.createElement("span");
      right.className = "count-muted tabular";
      right.textContent = formatSize(item.size);
      btn.append(left, right);
      btn.addEventListener("click", () => {
        closeOverlay("searchModalOverlay");
        files.value = item.path;
        load();
      });
      wrap.append(btn);
    }
  }

  function openQuickSearch() {
    openOverlay("searchModalOverlay");
    const input = get("quickSearchInput");
    input.value = "";
    renderQuickSearch("");
    setTimeout(() => input.focus(), 40);
  }

  /* 事件绑定 */
  editor.addEventListener("input", showState);
  previewButton.addEventListener("click", togglePreview);
  document.querySelectorAll("[data-edmode]").forEach((btn) => {
    if (btn === previewButton) return;
    btn.addEventListener("click", () => {
      if (!isBusy) setEditorMode(btn.dataset.edmode);
    });
  });
  for (const control of document.querySelectorAll("[data-format]")) {
    control.addEventListener("click", () => insertFormat(control.dataset.format));
  }
  get("refresh").addEventListener("click", refresh);
  fileSearch.addEventListener("input", () => populateFiles(listedItems));
  get("check-deploy").addEventListener("click", checkDeploy);
  get("btnDrawerCheckDeploy").addEventListener("click", checkDeploy);
  get("new").addEventListener("click", create);
  get("dockNew").addEventListener("click", create);
  get("load").addEventListener("click", load);
  get("upload").addEventListener("click", upload);
  get("save").addEventListener("click", () => save("keep"));
  get("publish").addEventListener("click", () => save("publish"));
  get("unpublish").addEventListener("click", () => save("unpublish"));
  get("delete").addEventListener("click", remove);
  get("btnBackToList").addEventListener("click", () => setView("list"));
  get("brandHomeBtn").addEventListener("click", () => setView("list"));
  get("statPostsBtn").addEventListener("click", () => fileSearch.focus());
  get("statEditorBtn").addEventListener("click", () => setView("editor"));
  get("statCommitBtn").addEventListener("click", () => openOverlay("deployDrawerOverlay"));
  get("btnOpenDeployHero").addEventListener("click", () => openOverlay("deployDrawerOverlay"));
  get("btnOpenDeployCard").addEventListener("click", () => openOverlay("deployDrawerOverlay"));
  get("dockDeploy").addEventListener("click", () => openOverlay("deployDrawerOverlay"));
  get("btnCloseDeployDrawer").addEventListener("click", () => closeOverlay("deployDrawerOverlay"));
  get("dockMedia").addEventListener("click", () => openOverlay("mediaDrawerOverlay"));
  get("btnOpenMediaEditor").addEventListener("click", () => openOverlay("mediaDrawerOverlay"));
  get("btnCloseMediaDrawer").addEventListener("click", () => closeOverlay("mediaDrawerOverlay"));
  get("btnQuickSearch").addEventListener("click", openQuickSearch);
  get("btnCloseSearch").addEventListener("click", () => closeOverlay("searchModalOverlay"));
  get("quickSearchInput").addEventListener("input", (event) => renderQuickSearch(event.target.value));

  get("btnTheme").addEventListener("click", () => {
    const cur = document.documentElement.getAttribute("data-theme");
    const next = cur === "dark" ? "light" : "dark";
    document.documentElement.setAttribute("data-theme", next);
    try { localStorage.setItem("space_admin_theme", next); } catch (e) {}
  });

  imageInput.addEventListener("change", () => {
    const f = imageInput.files?.[0];
    selectedImageName.textContent = f ? (f.name + " (" + formatSize(f.size) + ")") : "点击选择图片文件";
  });

  document.querySelectorAll(".top-nav .nav-link").forEach((btn) => {
    btn.addEventListener("click", () => {
      if (btn.dataset.view === "editor") setView("editor");
      else switchKind(btn.dataset.kind);
    });
  });
  get("dockPosts").addEventListener("click", () => switchKind("posts"));
  get("dockDynamic").addEventListener("click", () => switchKind("dynamic"));
  get("dockEditor").addEventListener("click", () => setView("editor"));

  document.querySelectorAll(".overlay").forEach((ov) => {
    ov.addEventListener("click", (event) => {
      if (event.target === ov) closeOverlay(ov.id);
    });
  });

  editor.addEventListener("keydown", (event) => {
    if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === "s") {
      event.preventDefault();
      if (!isBusy && filename.value) save("keep");
    }
  });

  document.addEventListener("keydown", (event) => {
    if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === "k") {
      event.preventDefault();
      openQuickSearch();
    } else if (event.key === "Escape") {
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
    setView("list");
    refresh();
  });

  setEditorMode("split");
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
