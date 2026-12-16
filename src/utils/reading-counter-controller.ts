/** 只增强文章中的计数器。静态 HTML 已包含第一轮计算，离线阅读时仍可对照。 */
export function mountReadingCounter(): (() => void) | undefined {
	const root = document.querySelector<HTMLElement>("#mt-compare");
	if (!root) return;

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
