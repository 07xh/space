import { adminClient } from "../src/lib/adminClient.js";
import { adminStyles } from "../src/lib/adminStyles.js";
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
  <style nonce="__NONCE__">${adminStyles}</style>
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

<script nonce="__NONCE__">${adminClient}</script>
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
