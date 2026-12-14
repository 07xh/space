import {
	forceCollide,
	forceLink,
	forceManyBody,
	forceRadial,
	forceSimulation,
	type Simulation,
} from "d3";
import { type Scene, TIER_RING } from "./scene";
import type { KGLinkKind, SceneLink, SceneNode } from "./types";

const LINK_DISTANCE: Record<KGLinkKind, number> = {
	"category-post": 128,
	"series-post": 88,
};

const LINK_STRENGTH: Record<KGLinkKind, number> = {
	"category-post": 0.28,
	"series-post": 0.18,
};

/** 斥力按层分档：标题最多，斥力本应最小，但它们共享同一个父节点，
    太小会整摞重叠，所以标题层反而要给足斥力 */
const CHARGE: Record<string, number> = {
	category: -900,
	tag: -320,
	post: -180,
	heading: -190,
};

/** 碰撞附加间距：标题层挤在同一篇文章周围，需要更宽的缓冲 */
const COLLIDE_PAD: Record<string, number> = {
	category: 4,
	tag: 4,
	post: 4,
	heading: 9,
};

const RADIAL_STRENGTH: Record<string, number> = {
	category: 0.22,
	tag: 0.13,
	post: 0.09,
	heading: 0.08,
};

const active = (node: SceneNode): boolean => node.filtered && node.revealed;

/**
 * 分类节点占据各自扇区，文章在所属分类的扇区内均匀展开。
 * 不再经过标签中间层，避免同一分类的文章挤在同一条径向线上。
 */
function computePetalTargets(scene: Scene): Map<string, number> {
  const targets = new Map<string, number>();
  const sectorWidth = (Math.PI * 2) / Math.max(1, scene.categoryIds.length);
  const postsByCategory = new Map<string, SceneNode[]>();

  for (const category of scene.byTier.category) {
    const sector = scene.sectorAngle.get(category.data.id);
    if (sector !== undefined) targets.set(category.data.id, sector);
  }
  for (const post of scene.byTier.post) {
    const list = postsByCategory.get(post.data.categoryId) ?? [];
    list.push(post);
    postsByCategory.set(post.data.categoryId, list);
  }

  for (const [categoryId, posts] of postsByCategory) {
    const sector = scene.sectorAngle.get(categoryId);
    if (sector === undefined) continue;
    const arc = Math.min(
      sectorWidth * 0.84,
      Math.max(0.42, Math.sqrt(posts.length) * 0.18),
    );
    posts.forEach((post, index) => {
      const offset =
        posts.length === 1
          ? 0
          : (index / (posts.length - 1) - 0.5) * arc;
      targets.set(post.data.id, sector + offset);
    });
  }
  return targets;
}

/**
 * 扇区牵引力：把节点沿圆周扫向各自的花瓣角。
 * 与 forceRadial 组合出「有机感的花朵」—— 半径由层级决定、角度由花瓣
 * 槽位决定，但具体位置仍交给物理，不是刻板的同心圆。
 */
function forceSector(scene: Scene, strength: number) {
	let nodes: SceneNode[] = [];
	const targets = computePetalTargets(scene);
	const force = (alpha: number): void => {
		const cx = scene.width / 2;
		const cy = scene.height / 2;
		for (const node of nodes) {
			if (!active(node)) continue;
			const target = targets.get(node.data.id);
			if (target === undefined) continue;
			const dx = (node.x ?? 0) - cx;
			const dy = (node.y ?? 0) - cy;
			const r = Math.hypot(dx, dy) || 1;
			let delta = target - Math.atan2(dy, dx);
			while (delta > Math.PI) delta -= Math.PI * 2;
			while (delta < -Math.PI) delta += Math.PI * 2;
			// 切向加速度，把节点沿圆周扫向目标角
			const k = strength * alpha * delta * r;
			node.vx = (node.vx ?? 0) + (-dy / r) * k;
			node.vy = (node.vy ?? 0) + (dx / r) * k;
		}
	};
	force.initialize = (input: SceneNode[]): void => {
		nodes = input;
	};
	return force;
}

export type GraphSimulation = {
	sim: Simulation<SceneNode, SceneLink>;
	reheat(alpha?: number): void;
	resize(): void;
	/** 拖拽开始：用 alphaTarget 保温，否则 alpha 衰减到阈值后整图冻结，
	    被拖的节点跟着鼠标走但其余节点毫无反应（对齐旧控制器的 0.22） */
	startDrag(): void;
	/** 拖拽结束：撤掉保温目标，让布局自然收敛 */
	endDrag(): void;
	/** 可见集变化后重算连线强度（d3 在 initialize 时缓存，不会每帧重读） */
	refreshLinks(): void;
	destroy(): void;
};

export function createSimulation(scene: Scene): GraphSimulation {
	const radiusFor = (node: SceneNode): number => {
		const R = Math.min(scene.width, scene.height) * 0.42;
		return TIER_RING[node.tier] * R;
	};

	// 不可见边强度归零：节点留在原地不参与布局，但保留坐标
	const linkStrength = (link: SceneLink): number =>
		link.visible ? LINK_STRENGTH[link.kind] : 0;

	const linkForce = forceLink<SceneNode, SceneLink>(scene.links)
		.id((node) => node.data.id)
		.distance((link) => LINK_DISTANCE[link.kind])
		.strength(linkStrength);

	const sim = forceSimulation<SceneNode, SceneLink>(scene.nodes)
		.force("link", linkForce)
		.force(
			"charge",
			forceManyBody<SceneNode>()
				.strength((node) => (active(node) ? CHARGE[node.tier] : 0))
				.distanceMax(420)
				.theta(1.1),
		)
		.force(
			"collide",
			forceCollide<SceneNode>()
				.radius((node) =>
					active(node) ? node.radius + COLLIDE_PAD[node.tier] : 0,
				)
				// 节点数比旧图翻 6 倍，碰撞是最大单项开销，1 次迭代足够
				.iterations(1)
				.strength(0.86),
		)
		.force(
			"radial",
			forceRadial<SceneNode>(
				radiusFor,
				scene.width / 2,
				scene.height / 2,
			).strength((node) => (active(node) ? RADIAL_STRENGTH[node.tier] : 0)),
		)
		.force("sector", forceSector(scene, 0.06))
		.alphaDecay(0.035)
		.velocityDecay(0.42);

	return {
		sim,
		reheat(alpha = 0.25) {
			// 用下限而不是固定值，避免把已收敛的图打回混沌
			sim.alpha(Math.max(sim.alpha(), alpha)).restart();
		},
		resize() {
			const radial = sim.force("radial") as ReturnType<
				typeof forceRadial<SceneNode>
			> | null;
			radial
				?.x(scene.width / 2)
				.y(scene.height / 2)
				.radius(radiusFor);
			sim.alpha(Math.max(sim.alpha(), 0.2)).restart();
		},
		startDrag() {
			sim.alphaTarget(0.22).restart();
		},
		endDrag() {
			sim.alphaTarget(0);
		},
		refreshLinks() {
			// 重新赋同一个 accessor 即可触发 d3 内部的 initializeStrength()
			linkForce.strength(linkStrength);
		},
		destroy() {
			sim.stop();
		},
	};
}
