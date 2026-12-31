import { initHomeHeroLiveMedia } from "@/utils/home-hero-live-media";

export function mountHomeAlbum(): (() => void) | undefined {
	const cover = document.querySelector<HTMLElement>(".home-cover");
	const button = cover?.querySelector<HTMLButtonElement>("[data-live-toggle]");
	if (!cover || !button || !cover.querySelector("[data-hero-live]")) return;
	const media = initHomeHeroLiveMedia(cover);
	const controller = new AbortController();
	const { signal } = controller;
	let visible = false;
	let paused = false;
	const sync = () => {
		const play = !paused && visible && !document.hidden;
		media.sync(play, play);
	};
	const observer = new IntersectionObserver(([entry]) => {
		if (signal.aborted) return;
		visible = entry.isIntersecting;
		sync();
	});
	observer.observe(cover);
	button.hidden = false;
	button.addEventListener(
		"click",
		() => {
			paused = !paused;
			button.toggleAttribute("data-paused", paused);
			button.ariaLabel =
				(paused ? button.dataset.play : button.dataset.pause) ?? "";
			sync();
		},
		{ signal },
	);
	document.addEventListener("visibilitychange", sync, { signal });
	return () => {
		controller.abort();
		observer.disconnect();
		media.destroy();
		button.hidden = true;
		button.removeAttribute("data-paused");
		button.ariaLabel = button.dataset.pause ?? "";
	};
}
