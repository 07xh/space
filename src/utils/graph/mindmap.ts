import type { Point } from "./geometry";
import type { Scene } from "./scene";
import type { KGLinkKind, SceneNode } from "./types";

const GOLDEN_ANGLE = Math.PI * (3 - Math.sqrt(5));
const PAD = 64;

/**
 * Category-cluster layout:
 * - category anchors occupy a responsive grid;
 * - articles spread around their own category anchor on a golden-angle spiral;
 * - no tag column, heading column, or vertical article stack.
 */
export function computeMindmapLayout(scene: Scene): Map<string, Point> {
  const positions = new Map<string, Point>();
  const posts = scene.byTier.post.filter((node) => node.filtered);
  const categories = scene.byTier.category.filter(
    (category) =>
      category.filtered ||
      posts.some((post) => post.data.categoryId === category.data.id),
  );
  if (categories.length === 0) return positions;

  const width = Math.max(1, scene.width);
  const height = Math.max(1, scene.height);
  const columns = width < 640 ? 1 : Math.max(1, Math.ceil(Math.sqrt(categories.length)));
  const rows = Math.ceil(categories.length / columns);
  const cellWidth = (width - PAD * 2) / columns;
  const cellHeight = (height - PAD * 2) / rows;
  const categoryCenters = new Map<string, Point>();
  const postsByCategory = new Map<string, SceneNode[]>();

  for (const post of posts) {
    const list = postsByCategory.get(post.data.categoryId) ?? [];
    list.push(post);
    postsByCategory.set(post.data.categoryId, list);
  }

  categories.forEach((category, index) => {
    const column = index % columns;
    const row = Math.floor(index / columns);
    const center = {
      x: PAD + (column + 0.5) * cellWidth,
      y: PAD + (row + 0.5) * cellHeight,
    };
    categoryCenters.set(category.data.id, center);
    if (category.filtered) positions.set(category.data.id, center);

    const members = postsByCategory.get(category.data.id) ?? [];
    members.sort(
      (a, b) =>
        b.data.publishedAt - a.data.publishedAt ||
        a.data.name.localeCompare(b.data.name),
    );
    const maxRadius =
      categories.length === 1
        ? Math.min(width, height) * 0.42
        : Math.max(38, Math.min(cellWidth, cellHeight) * 0.4);

    members.forEach((post, postIndex) => {
      const angle = postIndex * GOLDEN_ANGLE;
      const radius = Math.min(maxRadius, 68 + Math.sqrt(postIndex + 1) * 34);
      positions.set(post.data.id, {
        x: center.x + Math.cos(angle) * radius,
        y: center.y + Math.sin(angle) * radius * 0.82,
      });
    });
  });

  // If a category is filtered out while its articles remain visible, keep those
  // articles in a stable fallback cluster instead of collapsing them at (0, 0).
  for (const post of posts) {
    if (positions.has(post.data.id)) continue;
    const fallback = categoryCenters.get(post.data.categoryId) ?? {
      x: width / 2,
      y: height / 2,
    };
    const peers = posts.filter(
      (candidate) => candidate.data.categoryId === post.data.categoryId,
    );
    const index = peers.findIndex((candidate) => candidate.data.id === post.data.id);
    const angle = Math.max(0, index) * GOLDEN_ANGLE;
    const radius = Math.min(
      Math.min(width, height) * 0.42,
      68 + Math.sqrt(Math.max(0, index) + 1) * 34,
    );
    positions.set(post.data.id, {
      x: fallback.x + Math.cos(angle) * radius,
      y: fallback.y + Math.sin(angle) * radius * 0.82,
    });
  }

  return positions;
}

/** Category membership draws first; authored series relationships draw second. */
const LINK_STAGE: Record<KGLinkKind, number> = {
  "category-post": 0,
  "series-post": 1,
};

export const MINDMAP_LINE_PHASES = 2;

export function mindmapLinkGrow(progress: number, kind: KGLinkKind): number {
  const phase = progress * MINDMAP_LINE_PHASES - LINK_STAGE[kind];
  return phase <= 0 ? 0 : phase >= 1 ? 1 : phase;
}
