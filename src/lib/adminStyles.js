export const adminStyles = String.raw`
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
  `;
