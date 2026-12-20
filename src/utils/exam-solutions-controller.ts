export function mountExamSolutions(scope: ParentNode = document) {
	const root = scope.querySelector<HTMLElement>("[data-exam-solutions-root]");
	const toolbar = root?.querySelector<HTMLElement>("[data-exam-toolbar]");
	if (!root || !toolbar) return;
	const panels = [...root.querySelectorAll<HTMLDetailsElement>("details.jnu-exam-solution")];
	if (!panels.length) return;
	const status = toolbar.querySelector<HTMLElement>("[data-exam-status]");
	function apply(event: MouseEvent) {
		const target = event.target as Element | null;
		const button = target?.closest<HTMLButtonElement>("[data-exam-batch]");
		const mode = button?.dataset.examBatch;
		if (mode !== "open" && mode !== "close") return;
		for (const panel of panels) panel.open = mode === "open";
		if (status) status.textContent = mode === "open"
			? `已展开 ${panels.length} 道题的解析。`
			: `已折叠 ${panels.length} 道题的解析。`;
	}
	// Only open the targeted answer. Preserve all existing states across printing.
	function revealTarget() {
		const target = document.getElementById(location.hash.slice(1));
		const panel = target?.closest<HTMLDetailsElement>("details.jnu-exam-solution");
		if (!panel || !panels.includes(panel)) return;
		panel.open = true;
		target?.scrollIntoView({ block: "nearest" });
	}
	let saved: boolean[] | undefined;
	function beforePrint() {
		saved ??= panels.map(panel => panel.open);
		for (const panel of panels) panel.open = true;
	}
	function afterPrint() {
		if (!saved) return;
		panels.forEach((panel, i) => { panel.open = !!saved?.[i]; });
		saved = undefined;
	}
	window.addEventListener("hashchange", revealTarget);
	window.addEventListener("beforeprint", beforePrint);
	window.addEventListener("afterprint", afterPrint);
	revealTarget();
	toolbar.hidden = false;
	toolbar.addEventListener("click", apply);
	return () => {
		toolbar.removeEventListener("click", apply);
		window.removeEventListener("hashchange", revealTarget);
		window.removeEventListener("beforeprint", beforePrint);
		window.removeEventListener("afterprint", afterPrint);
		afterPrint();
		toolbar.hidden = true;
	};
}

