import fs from "node:fs";
import path from "node:path";
import { live2dModelConfig, spineModelConfig } from "../src/config/pioConfig";
import { siteConfig } from "../src/config/siteConfig";

const DIST_DIR = path.resolve("dist");

function getDirectorySize(target: string): number {
	const stats = fs.statSync(target);
	if (!stats.isDirectory()) return stats.size;
	return fs.readdirSync(target, { withFileTypes: true }).reduce(
		(total, entry) => total + getDirectorySize(path.join(target, entry.name)),
		0,
	);
}

function removeDisabledDirectory(
	relativePath: string,
	enabled: boolean,
	featureName: string,
): number {
	if (enabled) return 0;

	const target = path.resolve(DIST_DIR, relativePath);
	const resolvedRelativePath = path.relative(DIST_DIR, target);
	if (
		!resolvedRelativePath ||
		resolvedRelativePath === ".." ||
		resolvedRelativePath.startsWith(".." + path.sep) ||
		path.isAbsolute(resolvedRelativePath)
	) {
		throw new Error(`Refusing to prune a path outside dist/: ${relativePath}`);
	}
	if (!fs.existsSync(target)) return 0;

	const bytes = getDirectorySize(target);
	fs.rmSync(target, { recursive: true, force: true });
	console.info(
		`[prune-disabled-assets] ${featureName}: removed ${relativePath}/ (${(bytes / 1048576).toFixed(2)} MiB from dist/)`,
	);
	return bytes;
}

if (!fs.existsSync(DIST_DIR)) {
	throw new Error("dist/ does not exist; run this script after astro build.");
}

const removedBytes =
	removeDisabledDirectory("gallery", siteConfig.pages.gallery, "Gallery") +
	removeDisabledDirectory("friends", siteConfig.pages.friends, "Friends") +
	removeDisabledDirectory("sponsor", siteConfig.pages.sponsor, "Sponsor") +
	removeDisabledDirectory("guestbook", siteConfig.pages.guestbook, "Guestbook") +
	removeDisabledDirectory("collections", siteConfig.pages.collections, "Collections") +
	removeDisabledDirectory("list", siteConfig.pages.postList, "PostList") +
	removeDisabledDirectory("archive", siteConfig.pages.archive, "Archive") +
	removeDisabledDirectory("about", siteConfig.pages.about, "About") +
	removeDisabledDirectory("categories", siteConfig.pages.categories, "Categories") +
	removeDisabledDirectory(
		"pio",
		spineModelConfig.enable || live2dModelConfig.enable,
		"Spine / Live2D",
	);

console.info(
	`[prune-disabled-assets] total removed: ${(removedBytes / 1048576).toFixed(2)} MiB; source assets are untouched.`,
);
