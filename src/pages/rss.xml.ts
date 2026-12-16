import rss, { type RSSFeedItem } from "@astrojs/rss";
import I18nKey from "@i18n/i18nKey";
import { i18n } from "@i18n/translation";
import { getSortedPosts } from "@utils/content-utils";
import { formatDateI18nWithTime } from "@utils/date-utils";
import { url } from "@utils/url-utils";
import type { APIContext } from "astro";
import { siteConfig } from "@/config";
import pkg from "../../package.json";

const MAX_RSS_ITEMS = 15;
const MAX_EXCERPT_LENGTH = 280;

function stripInvalidXmlChars(str: string): string {
	return str.replace(
		// biome-ignore lint/suspicious/noControlCharactersInRegex: https://www.w3.org/TR/xml/#charsets
		/[\x00-\x08\x0B\x0C\x0E-\x1F\x7F-\x9F\uFDD0-\uFDEF\uFFFE\uFFFF]/g,
		"",
	);
}

function escapeHtml(text: string): string {
	return text
		.replaceAll("&", "&amp;")
		.replaceAll("<", "&lt;")
		.replaceAll(">", "&gt;")
		.replaceAll('"', "&quot;");
}

function buildExcerpt(description: string | undefined, body: string): string {
	const cleanedDesc = stripInvalidXmlChars((description ?? "").trim());
	if (cleanedDesc) return cleanedDesc;

	const plain = stripInvalidXmlChars(
		body
			.replace(/```[\s\S]*?```/g, " ")
			.replace(/!\[[^\]]*\]\([^)]*\)/g, " ")
			.replace(/\[([^\]]+)\]\([^)]*\)/g, "$1")
			.replace(/^#+\s+/gm, "")
			.replace(/[*_`~>|]/g, " ")
			.replace(/\s+/g, " ")
			.trim(),
	);
	if (plain.length <= MAX_EXCERPT_LENGTH) return plain;
	return `${plain.slice(0, MAX_EXCERPT_LENGTH).trimEnd()}…`;
}

function wrapContentInCdata(xml: string, contents: string[]): string {
	let index = 0;
	return xml.replace(/<content:encoded>[\s\S]*?<\/content:encoded>/g, () => {
		const content = contents[index++] ?? "";
		const cdataSafeContent = content.replaceAll("]]>", "]]]]><![CDATA[>");
		return `<content:encoded><![CDATA[${cdataSafeContent}]]></content:encoded>`;
	});
}

export async function GET(context: APIContext): Promise<Response> {
	const blog = (await getSortedPosts()).slice(0, MAX_RSS_ITEMS);
	const site = new URL(context.site ?? siteConfig.site_url);
	const feedItems: RSSFeedItem[] = [];
	for (const post of blog) {
		const postUrl = new URL(url(`/posts/${post.id}/`), site);
		if (post.data.password) {
			feedItems.push({
				title: post.data.title,
				pubDate: post.data.published,
				description: post.data.description || "",
				link: postUrl.toString(),
				content: i18n(I18nKey.passwordProtectedRss),
			});
			continue;
		}
		const excerpt = buildExcerpt(post.data.description, post.body ?? "");
		const summaryHtml = excerpt
			? `<p>${escapeHtml(excerpt)}</p><p><a href="${escapeHtml(postUrl.toString())}">阅读全文 →</a></p>`
			: `<p><a href="${escapeHtml(postUrl.toString())}">阅读全文 →</a></p>`;
		feedItems.push({
			title: post.data.title,
			pubDate: post.data.published,
			description: excerpt,
			link: postUrl.toString(),
			content: summaryHtml,
		});
	}
	const response = await rss({
		title: siteConfig.title,
		description: siteConfig.description || siteConfig.title,
		site,
		customData: `<templateTheme>Firefly</templateTheme>
		<templateThemeVersion>${pkg.version}</templateThemeVersion>
		<templateThemeUrl>https://github.com/CuteLeaf/Firefly</templateThemeUrl>
		<lastBuildDate>${formatDateI18nWithTime(new Date())}</lastBuildDate>`,
		items: feedItems,
	});
	const headers = new Headers(response.headers);
	headers.set(
		"Cache-Control",
		"public, max-age=3600, stale-while-revalidate=86400",
	);
	const xml = wrapContentInCdata(
		await response.text(),
		feedItems.map((item) => item.content ?? ""),
	);
	return new Response(xml, {
		status: response.status,
		statusText: response.statusText,
		headers,
	});
}
