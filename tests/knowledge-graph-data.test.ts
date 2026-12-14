import assert from "node:assert/strict";
import test from "node:test";
import { buildKnowledgeGraphData } from "../src/utils/knowledge-graph-data";
import { computeMindmapLayout } from "../src/utils/graph/mindmap";
import type { SceneNode } from "../src/utils/graph/types";

const options = {
  uncategorizedName: "Uncategorized",
  categoryUrl: (name: string) => `/categories/${encodeURIComponent(name)}/`,
  siteStartDate: "2026-01-01",
};

test("tags remain filter metadata and never become graph nodes", () => {
  const graph = buildKnowledgeGraphData(
    [
      {
        id: "python-basics",
        title: "Python 基础",
        description: "变量与输入",
        url: "/posts/python-basics/",
        published: "2026-01-02",
        category: "Python",
        tags: ["Python", " 入门 ", "Python"],
        series: "Python 入门系列",
        seriesOrder: 1,
      },
      {
        id: "python-loops",
        title: "Python 循环",
        description: "for 与 while",
        url: "/posts/python-loops/",
        published: "2026-01-03",
        category: "Python",
        tags: ["Python", "循环"],
        series: "Python 入门系列",
        seriesOrder: 2,
      },
      {
        id: "drawing-basics",
        title: "三视图基础",
        url: "/posts/drawing-basics/",
        published: "2026-01-04",
        category: "工程制图",
        tags: ["工程制图"],
      },
    ],
    options,
  );

  assert.equal(graph.nodes.filter((node) => node.tier === "tag").length, 0);
  assert.equal(graph.nodes.filter((node) => node.tier === "heading").length, 0);
  assert.equal(graph.meta.counts.tag, 0);
  assert.equal(graph.meta.counts.heading, 0);
  assert.equal(graph.meta.counts.category, 2);
  assert.equal(graph.meta.counts.post, 3);
  assert.equal(graph.meta.tags.find((tag) => tag.name === "Python")?.count, 2);
  assert.equal(graph.meta.tags.length, 4);
});

test("series edges follow explicit seriesOrder and do not create a clique", () => {
  const graph = buildKnowledgeGraphData(
    [
      {
        id: "part-3",
        title: "Part 3",
        url: "/posts/part-3/",
        published: "2026-01-03",
        category: "Python",
        tags: [],
        series: "Series A",
        seriesOrder: 3,
      },
      {
        id: "part-1",
        title: "Part 1",
        url: "/posts/part-1/",
        published: "2026-01-01",
        category: "Python",
        tags: [],
        series: "Series A",
        seriesOrder: 1,
      },
      {
        id: "part-2",
        title: "Part 2",
        url: "/posts/part-2/",
        published: "2026-01-02",
        category: "Python",
        tags: [],
        series: "Series A",
        seriesOrder: 2,
      },
    ],
    options,
  );

  const seriesEdges = graph.links.filter((link) => link.kind === "series-post");
  assert.deepEqual(
    seriesEdges.map((link) => [link.source, link.target]),
    [["p:part-1", "p:part-2"], ["p:part-2", "p:part-3"]],
  );
  assert.equal(seriesEdges.length, 2);
});

test("every generated edge references existing nodes", () => {
  const graph = buildKnowledgeGraphData(
    [
      {
        id: "a",
        title: "A",
        url: "/posts/a/",
        published: "2026-01-01",
        category: "Python",
        tags: [],
      },
      {
        id: "b",
        title: "B",
        url: "/posts/b/",
        published: "2026-01-02",
        category: "Python",
        tags: [],
      },
    ],
    options,
  );
  const nodeIds = new Set(graph.nodes.map((node) => node.id));
  for (const link of graph.links) {
    assert.ok(nodeIds.has(link.source), `missing source node: ${link.source}`);
    assert.ok(nodeIds.has(link.target), `missing target node: ${link.target}`);
  }
});


test("category-cluster layout spreads articles in two dimensions, not a stack", () => {
  const category = {
    data: { id: "c:Python", name: "Python" },
    filtered: true,
  } as unknown as SceneNode;
  const posts = ["a", "b", "c", "d"].map((id, index) => ({
    data: {
      id: `p:${id}`,
      name: id,
      categoryId: "c:Python",
      publishedAt: index,
    },
    filtered: true,
  })) as unknown as SceneNode[];

  const scene = {
    width: 1000,
    height: 600,
    byTier: { category: [category], post: posts, tag: [], heading: [] },
  } as unknown as Parameters<typeof computeMindmapLayout>[0];
  const positions = computeMindmapLayout(scene);
  const articlePositions = posts.map((post) => positions.get(post.data.id));

  assert.ok(articlePositions.every(Boolean));
  assert.ok(new Set(articlePositions.map((point) => point?.x)).size > 1);
  assert.ok(new Set(articlePositions.map((point) => point?.y)).size > 1);
  const center = positions.get("c:Python");
  assert.ok(center);
  const first = positions.get("p:a");
  assert.ok(first);
  assert.ok(Math.hypot(first.x - center.x, first.y - center.y) > 80);
});

test("cluster layout keeps article coordinates when category hubs are hidden", () => {
  const category = {
    data: { id: "c:Python", name: "Python" },
    filtered: false,
  } as unknown as SceneNode;
  const post = {
    data: {
      id: "p:python-basics",
      name: "Python basics",
      categoryId: "c:Python",
      publishedAt: 1,
    },
    filtered: true,
  } as unknown as SceneNode;
  const scene = {
    width: 800,
    height: 500,
    byTier: { category: [category], post: [post], tag: [], heading: [] },
  } as unknown as Parameters<typeof computeMindmapLayout>[0];

  const positions = computeMindmapLayout(scene);
  assert.ok(positions.has("p:python-basics"));
  assert.equal(positions.has("c:Python"), false);
});
