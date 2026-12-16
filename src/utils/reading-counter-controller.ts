import { layoutAnnotatedText } from "./annotated-text-controller";

/** 只为长表保留一份数据，窄屏时以列标题作为字段名。 */
function labelReadingTables(article: HTMLElement) {
	for (const table of article.querySelectorAll("table")) {
		const head = table.tHead?.rows[0];
		if (!head || head.cells.length <= 3) continue;
		const names = Array.from(head.cells, (cell) => cell.textContent.trim());
		const rows = Array.from(table.tBodies[0]?.rows ?? []);
		if (
			!rows.some((row) =>
				Array.from(row.cells).some(
					(cell) => Array.from(cell.textContent.trim()).length > 30,
				),
			)
		)
			continue;
		if (rows.some((row) => row.cells.length !== names.length)) continue;
		for (const row of rows) {
			for (const cell of row.cells) {
				cell.dataset.mtLabel = names[cell.cellIndex];
			}
		}
		table.classList.add("mt-fields");
	}
}

/** 只增强文章中的计数器。静态 HTML 已包含第一轮计算，离线阅读时仍可对照。 */
export function mountReadingCounter(): (() => void) | undefined {
	const root = document.querySelector<HTMLElement>("#mt-compare");
	if (!root) return;
	const article = root.closest<HTMLElement>(".markdown-content");
	if (article) {
		labelReadingTables(article);
		const appendix = article
			.querySelector<HTMLElement>("[id='10-附录-c-代码对照']")
			?.closest("section");
		if (appendix) layoutAnnotatedText(appendix);
	}

	const start = root.querySelector<HTMLInputElement>("#mt-number");
	const next = root.querySelector<HTMLButtonElement>("#mt-next");
	const reset = root.querySelector<HTMLButtonElement>("#mt-reset");
	if (!start || !next || !reset) return;

	const controls = root.querySelectorAll<HTMLElement>(".mt-controls");
	const fields = root.querySelectorAll<HTMLElement>("[data-count]");
	let turn = 1;
	function render(initial: number) {
		const a = initial + turn - 1;
		const b = initial + 2 * (turn - 1);
		const values: Record<string, number> = {
			start: initial,
			turn,
			Ain: a,
			Bin: b,
			Aout: a + 1,
			Bout: b + 2,
		};
		for (const field of fields) {
			const key = field.dataset.count;
			if (key && Object.hasOwn(values, key)) {
				field.textContent = String(values[key]);
			}
		}
	}

	const events = new AbortController();
	const options = { signal: events.signal };
	const restart = () => {
		turn = 1;
		render(start.valueAsNumber);
	};
	start.addEventListener("input", restart, options);
	reset.addEventListener("click", restart, options);
	next.addEventListener(
		"click",
		() => {
			turn++;
			render(start.valueAsNumber);
		},
		options,
	);
	restart();
	for (const element of controls) element.hidden = false;

	return () => {
		events.abort();
		for (const element of controls) element.hidden = true;
	};
}
