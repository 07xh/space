import { getIconSvg, hasIcon } from "@/constants/icons";

export interface IconSpriteMeta {
	symbolId: string;
	viewBox: string;
	innerHtml: string;
}

const parsedIconCache = new Map<string, IconSpriteMeta | null>();

function toSymbolId(name: string): string {
	return `ic-${name.replace(/[^a-zA-Z0-9_-]/g, "-")}`;
}

function parseIconMeta(name: string): IconSpriteMeta | null {
	if (parsedIconCache.has(name)) {
		return parsedIconCache.get(name) ?? null;
	}
	if (!hasIcon(name)) {
		parsedIconCache.set(name, null);
		return null;
	}
	const svg = getIconSvg(name);
	const viewBoxMatch = svg.match(/viewBox="([^"]+)"/i);
	const innerMatch = svg.match(/<svg[^>]*>([\s\S]*?)<\/svg>/i);
	if (!innerMatch) {
		parsedIconCache.set(name, null);
		return null;
	}
	const meta: IconSpriteMeta = {
		symbolId: toSymbolId(name),
		viewBox: viewBoxMatch?.[1] || "0 0 24 24",
		innerHtml: innerMatch[1],
	};
	parsedIconCache.set(name, meta);
	return meta;
}

const ICON_SET_KEY = "__iconSpriteSet";

function getLocalsIconSet(locals: Record<string, unknown>): Set<string> {
	let set = locals[ICON_SET_KEY] as Set<string> | undefined;
	if (!set) {
		set = new Set<string>();
		locals[ICON_SET_KEY] = set;
	}
	return set;
}

/**
 * 在当前页面渲染周期登记一个图标，返回其 symbol 引用元数据。
 * 若该图标未收录在预生成的 icons.ts 中，返回 null（调用方回退内联渲染）。
 */
export function registerPageIcon(
	locals: Record<string, unknown>,
	name: string,
): IconSpriteMeta | null {
	const meta = parseIconMeta(name);
	if (!meta) return null;
	getLocalsIconSet(locals).add(name);
	return meta;
}

/** 布局、异步内容的图标可能晚于精灵渲染，先在对应页面的 frontmatter 登记。 */
export function registerPageIcons(
	locals: unknown,
	names: readonly string[],
): void {
	if (typeof locals !== "object" || locals === null) return;
	for (const name of names) {
		registerPageIcon(locals as Record<string, unknown>, name);
	}
}

/**
 * 获取当前页面已登记的全部唯一图标 symbol，供页面底部 <IconSprite /> 一次性输出。
 */
export function getPageIconSymbols(
	locals: Record<string, unknown>,
): IconSpriteMeta[] {
	const set = locals[ICON_SET_KEY] as Set<string> | undefined;
	if (!set || set.size === 0) return [];
	const symbols: IconSpriteMeta[] = [];
	for (const name of set) {
		const meta = parseIconMeta(name);
		if (meta) symbols.push(meta);
	}
	return symbols;
}
