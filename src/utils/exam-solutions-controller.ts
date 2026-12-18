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
	toolbar.hidden = false;
	toolbar.addEventListener("click", apply);
	return () => {
		toolbar.removeEventListener("click", apply);
		toolbar.hidden = true;
	};
}

