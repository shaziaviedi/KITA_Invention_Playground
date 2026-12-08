import { createRef, useEffect, useMemo, useRef } from "react";
import { useReducedMotion } from "../../utils/useReducedMotion";
import { scrollProgress, strokeProgress } from "./scrollProgress";

export const sceneIds = [
  "opening",
  "voyage",
  "imagine",
  "build",
  "test",
  "improve",
  "invitation",
] as const;
export type HomeSceneId = (typeof sceneIds)[number];
export type HomeMotion = {
  progress: Record<HomeSceneId, number>;
  visible: Set<HomeSceneId>;
  pointer: { x: number; y: number };
  tabVisible: boolean;
  treasureActive: boolean;
  bounds: Partial<Record<HomeSceneId, DOMRectReadOnly>>;
};
export function useHomeScroll() {
  const root = useRef<HTMLDivElement>(null);
  const reduced = useReducedMotion();
  const slots = useMemo(
    () =>
      Object.fromEntries(
        sceneIds.map((id) => [id, createRef<HTMLDivElement>()]),
      ) as Record<HomeSceneId, ReturnType<typeof createRef<HTMLDivElement>>>,
    [],
  );
  const motion = useRef<HomeMotion>({
    progress: Object.fromEntries(
      sceneIds.map((id) => [id, 1]),
    ) as HomeMotion["progress"],
    visible: new Set(),
    pointer: { x: 0, y: 0 },
    tabVisible: true,
    treasureActive: false,
    bounds: {},
  });
  useEffect(() => {
    const element = root.current;
    if (!element) return;
    const sections = [
      ...element.querySelectorAll<HTMLElement>("[data-home-section]"),
    ];
    const drawings = sections.map((section) =>
      [...section.querySelectorAll<SVGPathElement>("[data-draw]")].map(
        (path) => ({ path, length: path.getTotalLength() }),
      ),
    );
    let frame = 0;
    function update() {
      frame = 0;
      motion.current.visible.clear();
      motion.current.tabVisible = !document.hidden;
      sections.forEach((section, index) => {
        const rect = section.getBoundingClientRect();
        const id = section.dataset.homeSection as HomeSceneId;
        const progress = reduced
          ? 1
          : scrollProgress(rect.top, rect.height, window.innerHeight);
        motion.current.progress[id] = progress;
        section.style.setProperty(
          "--reveal",
          String(reduced ? 1 : Math.min(1, progress * 2.5)),
        );
        section.style.setProperty(
          "--environment",
          String(
            reduced
              ? 1
              : Math.max(
                  0,
                  Math.min(
                    1,
                    (window.innerHeight - rect.top) /
                      (window.innerHeight * 0.5),
                    rect.bottom / (window.innerHeight * 0.4),
                  ),
                ),
          ),
        );
        if (id === "opening")
          section.style.setProperty(
            "--wordmark-play",
            motion.current.tabVisible &&
              rect.bottom > 0 &&
              rect.top < window.innerHeight
              ? "running"
              : "paused",
          );
        drawings[index].forEach(({ path, length }, order, all) => {
          const drawn = strokeProgress(progress, order, all.length);
          path.style.strokeDasharray =
            drawn >= 0.999 ? "none" : `${length} ${length}`;
          path.style.strokeDashoffset = String(length * (1 - drawn));
        });
      });
      for (const id of sceneIds) {
        const rect = slots[id].current?.getBoundingClientRect();
        if (rect) motion.current.bounds[id] = rect;
        if (rect && rect.bottom > -96 && rect.top < window.innerHeight + 96)
          motion.current.visible.add(id);
      }
      window.dispatchEvent(new Event("kita-home-frame"));
    }
    const schedule = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };
    update();
    document.addEventListener("scroll", schedule, {
      passive: true,
      capture: true,
    });
    window.addEventListener("hashchange", schedule);
    window.addEventListener("pageshow", schedule);
    window.visualViewport?.addEventListener("scroll", schedule);
    window.addEventListener("resize", schedule);
    document.addEventListener("visibilitychange", schedule);
    const resize = new ResizeObserver(schedule);
    resize.observe(element);
    return () => {
      cancelAnimationFrame(frame);
      resize.disconnect();
      document.removeEventListener("scroll", schedule, true);
      window.removeEventListener("hashchange", schedule);
      window.removeEventListener("pageshow", schedule);
      window.visualViewport?.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
      document.removeEventListener("visibilitychange", schedule);
    };
  }, [reduced, slots]);
  return { root, slots, motion, reduced };
}
