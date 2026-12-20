export const adminClient = String.raw`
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
`;
