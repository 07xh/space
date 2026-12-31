// 详情页是独立静态文档，与博客共用显式设置的主题。
(() => {
	const root = document.documentElement;
	const system = matchMedia("(prefers-color-scheme: dark)");
	let preference;
	function apply(mode) {
		preference = mode;
		const dark = mode === "dark" || (mode === "system" && system.matches);
		root.classList.toggle("dark", dark);
		document.querySelector('meta[name="theme-color"]').content = dark
			? "#101113"
			: "#ffffff";
	}
	function readTheme() {
		try {
			apply(localStorage.getItem("theme") || "light");
		} catch {
			apply("system");
		}
	}
	readTheme();
	system.addEventListener("change", () => {
		if (preference === "system") apply(preference);
	});
	window.addEventListener("pageshow", (event) => {
		if (event.persisted) readTheme();
	});
	window.addEventListener("storage", (event) => {
		if (event.key === "theme") readTheme();
	});

	document.addEventListener("click", (event) => {
		const button = event.target.closest("button");
		if (!button) return;
		if (button.matches(".theme")) {
			apply(root.classList.contains("dark") ? "light" : "dark");
			try {
				localStorage.setItem("theme", preference);
			} catch {
				// 禁用存储时仍保留本页选择。
			}
		}
		const group = button.closest("[data-filter]");
		const value = button.dataset.pick;
		if (!group || !value) return;
		for (const option of group.querySelectorAll("[data-pick]")) {
			option.setAttribute("aria-pressed", String(option === button));
		}
		for (const item of group.querySelectorAll("[data-show]")) {
			item.hidden = value !== "all" && item.dataset.show !== value;
		}
	});
})();
