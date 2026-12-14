/**
 * 文章关系图谱数据构建器。
 *
 * 画布只展示两类节点：分类与文章。
 * 标签是筛选维度，不是图谱节点；H2 小标题不进入全局画布。
 * 分类归属来自文章 frontmatter.category；系列连线来自 series + seriesOrder。
 * 不使用标签共现推测文章之间的依赖关系。
 */

export type GraphTier = "category" | "tag" | "post" | "heading";
export type KGLinkKind = "category-post" | "series-post";

export type KGInputPost = {
  id: string;
  title: string;
  description?: string;
  url: string;
  published: Date | string;
  category: string | null | undefined;
  tags: string[];
  series?: string | null;
  seriesOrder?: number | null;
};

export type KGNode = {
  id: string;
  tier: GraphTier;
  name: string;
  description: string;
  url: string;
  colorIndex: number;
  categoryId: string;
  value: number;
  publishedAt: number;
  tags: string[];
  series: string;
  seriesOrder?: number;
  postId?: string;
};

export type KGLink = {
  source: string;
  target: string;
  kind: KGLinkKind;
  value: number;
};

export type KGCategoryMeta = {
  id: string;
  name: string;
  url: string;
  colorIndex: number;
  postCount: number;
  tagCount: number;
};

export type KGTagMeta = {
  name: string;
  count: number;
};

export type KGMeta = {
  version: 2;
  categories: KGCategoryMeta[];
  tags: KGTagMeta[];
  counts: Record<GraphTier, number>;
  timeRange: { from: number; to: number };
  headingDepth: 0;
};

export type KGData = {
  nodes: KGNode[];
  links: KGLink[];
  meta: KGMeta;
};

export type BuildKnowledgeGraphOptions = {
  uncategorizedName: string;
  categoryUrl: (name: string) => string;
  siteStartDate?: Date | string;
};

type NormalizedPost = {
  source: KGInputPost;
  category: string;
  tags: string[];
  series: string;
  seriesOrder: number | null;
  publishedAt: number;
};

const PREFIX = {
  category: "c:",
  post: "p:",
} as const;

function toTimestamp(value: Date | string): number {
  const timestamp = value instanceof Date ? value.getTime() : new Date(value).getTime();
  return Number.isFinite(timestamp) ? timestamp : 0;
}

function normalizeTags(tags: string[] | undefined): string[] {
  const seen = new Set<string>();
  for (const tag of tags ?? []) {
    const name = tag.trim();
    if (name) seen.add(name);
  }
  return [...seen].sort((a, b) => a.localeCompare(b, "zh-CN"));
}

function categoryNodeId(name: string): string {
  return `${PREFIX.category}${name}`;
}

function postNodeId(id: string): string {
  return `${PREFIX.post}${id}`;
}

export function buildKnowledgeGraphData(
  posts: KGInputPost[],
  options: BuildKnowledgeGraphOptions,
): KGData {
  const { uncategorizedName, categoryUrl, siteStartDate } = options;
  const normalized: NormalizedPost[] = posts.map((post) => ({
    source: post,
    category: post.category?.trim() || uncategorizedName,
    tags: normalizeTags(post.tags),
    series: post.series?.trim() || "",
    seriesOrder:
      typeof post.seriesOrder === "number" && Number.isFinite(post.seriesOrder)
        ? post.seriesOrder
        : null,
    publishedAt: toTimestamp(post.published),
  }));

  const categoryStats = new Map<
    string,
    { postCount: number; tags: Set<string>; earliest: number }
  >();
  const tagCounts = new Map<string, number>();

  for (const post of normalized) {
    const stat = categoryStats.get(post.category) ?? {
      postCount: 0,
      tags: new Set<string>(),
      earliest: Number.POSITIVE_INFINITY,
    };
    stat.postCount++;
    stat.earliest = Math.min(stat.earliest, post.publishedAt);
    for (const tag of post.tags) {
      stat.tags.add(tag);
      tagCounts.set(tag, (tagCounts.get(tag) ?? 0) + 1);
    }
    categoryStats.set(post.category, stat);
  }

  const categoryOrder = [...categoryStats.keys()].sort(
    (a, b) =>
      (categoryStats.get(b)?.postCount ?? 0) -
        (categoryStats.get(a)?.postCount ?? 0) ||
      a.toLowerCase().localeCompare(b.toLowerCase()),
  );
  const colorIndexOf = new Map<string, number>();
  categoryOrder.forEach((name, index) => colorIndexOf.set(name, index));

  const nodes: KGNode[] = [];
  for (const name of categoryOrder) {
    const stat = categoryStats.get(name);
    if (!stat) continue;
    nodes.push({
      id: categoryNodeId(name),
      tier: "category",
      name,
      description: "",
      url: categoryUrl(name),
      colorIndex: colorIndexOf.get(name) ?? -1,
      categoryId: categoryNodeId(name),
      value: stat.postCount,
      publishedAt: stat.earliest,
      tags: [],
      series: "",
    });
  }

  const postOrder = [...normalized].sort(
    (a, b) =>
      b.publishedAt - a.publishedAt ||
      a.source.id.localeCompare(b.source.id),
  );
  for (const post of postOrder) {
    const categoryId = categoryNodeId(post.category);
    nodes.push({
      id: postNodeId(post.source.id),
      tier: "post",
      name: post.source.title,
      description: post.source.description?.trim() ?? "",
      url: post.source.url,
      colorIndex: colorIndexOf.get(post.category) ?? -1,
      categoryId,
      value: 1,
      publishedAt: post.publishedAt,
      tags: post.tags,
      series: post.series,
      ...(post.seriesOrder === null ? {} : { seriesOrder: post.seriesOrder }),
      postId: post.source.id,
    });
  }

  const links: KGLink[] = [];
  for (const post of postOrder) {
    links.push({
      source: categoryNodeId(post.category),
      target: postNodeId(post.source.id),
      kind: "category-post",
      value: 1,
    });
  }

  // A series is an authored relationship. Connect adjacent entries in series order
  // rather than creating a dense all-to-all clique.
  const seriesGroups = new Map<string, NormalizedPost[]>();
  for (const post of normalized) {
    if (!post.series) continue;
    const group = seriesGroups.get(post.series) ?? [];
    group.push(post);
    seriesGroups.set(post.series, group);
  }
  for (const group of seriesGroups.values()) {
    group.sort((a, b) => {
      if (a.seriesOrder !== null || b.seriesOrder !== null) {
        const orderA = a.seriesOrder ?? Number.POSITIVE_INFINITY;
        const orderB = b.seriesOrder ?? Number.POSITIVE_INFINITY;
        if (orderA !== orderB) return orderA - orderB;
      }
      return (
        a.publishedAt - b.publishedAt ||
        a.source.id.localeCompare(b.source.id)
      );
    });
    for (let index = 1; index < group.length; index++) {
      const previous = group[index - 1];
      const current = group[index];
      if (!previous || !current) continue;
      links.push({
        source: postNodeId(previous.source.id),
        target: postNodeId(current.source.id),
        kind: "series-post",
        value: 1,
      });
    }
  }

  const counts: Record<GraphTier, number> = {
    category: 0,
    tag: 0,
    post: 0,
    heading: 0,
  };
  for (const node of nodes) counts[node.tier]++;

  const categories: KGCategoryMeta[] = categoryOrder.map((name) => {
    const stat = categoryStats.get(name);
    return {
      id: categoryNodeId(name),
      name,
      url: categoryUrl(name),
      colorIndex: colorIndexOf.get(name) ?? -1,
      postCount: stat?.postCount ?? 0,
      tagCount: stat?.tags.size ?? 0,
    };
  });

  const tags: KGTagMeta[] = [...tagCounts.entries()]
    .map(([name, count]) => ({ name, count }))
    .sort(
      (a, b) =>
        b.count - a.count ||
        a.name.toLowerCase().localeCompare(b.name.toLowerCase()),
    );

  const stamps = normalized
    .map((post) => post.publishedAt)
    .filter(Number.isFinite);
  const now = Date.now();
  const earliest = stamps.length > 0 ? Math.min(...stamps) : now;
  const latest = stamps.length > 0 ? Math.max(...stamps) : now;
  const siteStart = siteStartDate ? toTimestamp(siteStartDate) : Number.NaN;

  return {
    nodes,
    links,
    meta: {
      version: 2,
      categories,
      tags,
      counts,
      timeRange: {
        from: Number.isFinite(siteStart) ? Math.min(siteStart, earliest) : earliest,
        to: latest,
      },
      headingDepth: 0,
    },
  };
}
