/** 仅处理带原始行号的双栏文稿。保留原代码 DOM，原文复制与静态页面不变。 */
export function layoutAnnotatedText(section: HTMLElement) {
	for (const pre of section.querySelectorAll<HTMLPreElement>(
		"pre:not(.reading-split)",
	)) {
		const rows = readColumns(pre);
		if (!rows?.length) continue;

		const sheet = document.createElement("span");
		sheet.className = "reading-lines";
		sheet.setAttribute("role", "table");
		sheet.setAttribute("aria-label", "原文与注释对照");
		sheet.append(makeRow(["行号", "代码", "注释"], true));
		for (const row of rows) sheet.append(makeRow(row));
		pre.append(sheet);
		pre.classList.add("reading-split");
	}
}

function readColumns(pre: HTMLElement) {
	const rows: string[][] = [];
	for (const line of pre.querySelectorAll(":scope > code > .ec-line > .code")) {
		const text = line.textContent;
		const divider = text.indexOf("│");
		const left = (divider < 0 ? text : text.slice(0, divider)).trimEnd();
		const note = divider < 0 ? "" : text.slice(divider + 1).trim();
		const match = /^\s*(\d+)\s*\| ?(.*)$/.exec(left);
		if (match) {
			rows.push([match[1], match[2], note]);
		} else {
			const last = rows.at(-1);
			if (!last || left || !note) return;
			last[2] += note;
		}
	}
	return rows;
}

function makeRow(values: string[], heading = false) {
	const row = document.createElement("span");
	row.setAttribute("role", "row");
	for (const text of values) {
		const cell = document.createElement("span");
		cell.setAttribute("role", heading ? "columnheader" : "cell");
		cell.textContent = text;
		row.append(cell);
	}
	return row;
}
