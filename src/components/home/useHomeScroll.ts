import { createRef, useEffect, useMemo, useRef } from "react";
import {
  CYCLE_STAGES,
  cycleArrowPaths,
  fitCycleViewport,
  type CycleBox,
} from "./cycleLayout";
import { useReducedMotion } from "../../utils/useReducedMotion";
import {
  cycleProgress,
  cycleStageProgress,
  cycleArrowProgress,
  cycleArrowStrokeProgress,
  scrollProgress,
  strokeProgress,
} from "./scrollProgress";

export const sceneIds = [
  "opening",
  "opening-details",
  "opening-title",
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
  voyagePointer: { x: number; y: number };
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
    voyagePointer: { x: 0, y: 0 },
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
    const cycle = element.querySelector<HTMLElement>("[data-home-cycle]");
    const cycleViewport = element.querySelector<HTMLElement>(".cycle-viewport");
    const cycleHeading = element.querySelector<HTMLElement>("#cycle-heading");
    const cycleDrawings = [
      ...element.querySelectorAll<SVGPathElement>("[data-cycle-draw]"),
    ];
    const cycleHeads = [
      ...element.querySelectorAll<SVGPathElement>("[data-cycle-head]"),
    ];
    const cycleGeometry = new Map<
      SVGPathElement,
      { d: string; length: number }
    >();
    const narrowCycle = window.matchMedia("(max-width: 1000px)");
    const stageOrder: HomeSceneId[] = CYCLE_STAGES.map(({ id }) => id);
    const divider = element.querySelector<SVGPathElement>(
      "[data-divider-draw]",
    );
    const dividerLength = divider?.getTotalLength() ?? 0;
    let frame = 0;
    function update() {
      cancelAnimationFrame(frame);
      frame = 0;
      motion.current.visible.clear();
      motion.current.tabVisible = !document.hidden;
      if (divider) {
        const rect = divider.getBoundingClientRect();
        const drawn = reduced
          ? 1
          : scrollProgress(rect.top, rect.height, window.innerHeight);
        divider.style.strokeDasharray = `${dividerLength} ${dividerLength}`;
        divider.style.strokeDashoffset = String(dividerLength * (1 - drawn));
      }
      if (cycle && cycleViewport && cycleHeading) {
        if (narrowCycle.matches) {
          cycle.style.removeProperty("--cycle-scale");
          cycleViewport.style.removeProperty("height");
        } else {
          const fit = fitCycleViewport(
            cycle.offsetHeight,
            cycleHeading.offsetHeight,
            window.innerHeight,
          );
          cycle.style.setProperty("--cycle-scale", String(fit.scale));
          cycleViewport.style.height = `${fit.height}px`;
        }
      }
      const cycleBounds = cycle?.getBoundingClientRect();
      const cycleValue =
        reduced || !cycleBounds
          ? 1
          : cycleProgress(
              cycleBounds.top,
              cycleBounds.height,
              window.innerHeight,
            );
      if (cycleBounds) {
        const models = CYCLE_STAGES.flatMap(({ id }) => {
          const box = slots[id].current?.getBoundingClientRect();
          return box && box.width > 0 ? [box] : [];
        });
        const svg = cycle?.querySelector<SVGSVGElement>(".cycle-path");
        svg?.setAttribute(
          "viewBox",
          `0 0 ${cycle?.offsetWidth} ${cycle?.offsetHeight}`,
        );
        const scale =
          cycleBounds.width / (cycle?.offsetWidth || cycleBounds.width);
        if (models.length === CYCLE_STAGES.length) {
          const boxes: CycleBox[] = models.map((box) => ({
            left: (box.left - cycleBounds.left) / scale,
            top: (box.top - cycleBounds.top) / scale,
            width: box.width / scale,
            height: box.height / scale,
          }));
          const links = cycleArrowPaths(boxes, narrowCycle.matches);
          cycleDrawings.forEach((path, index) => {
            const progress = cycleArrowStrokeProgress(
              reduced ? 1 : cycleArrowProgress(cycleValue, index),
            );
            const strokes = [
              { path, d: links[index].d, drawn: progress.shaft },
              {
                path: cycleHeads[index],
                d: links[index].head,
                drawn: progress.head,
              },
            ];
            strokes.forEach(({ path: stroke, d, drawn }) => {
              if (!stroke) return;
              let geometry = cycleGeometry.get(stroke);
              if (geometry?.d !== d) {
                stroke.setAttribute("d", d);
                geometry = { d, length: stroke.getTotalLength() };
                cycleGeometry.set(stroke, geometry);
              }
              const length = geometry.length;
              stroke.style.strokeDasharray = `${length} ${length}`;
              stroke.style.strokeDashoffset = String(length * (1 - drawn));
              stroke.style.visibility = drawn > 0 ? "visible" : "hidden";
            });
          });
        }
      }
      sections.forEach((section, index) => {
        const rect = section.getBoundingClientRect();
        const id = section.dataset.homeSection as HomeSceneId;
        if (id === "opening")
          element?.toggleAttribute(
            "data-hero-visible",
            !document.hidden &&
              rect.bottom > 0 &&
              rect.top < window.innerHeight,
          );
        const progress = reduced
          ? 1
          : stageOrder.includes(id)
            ? cycleStageProgress(cycleValue, stageOrder.indexOf(id))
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
        if (
          rect &&
          rect.width > 0 &&
          rect.height > 0 &&
          rect.bottom > -96 &&
          rect.top < window.innerHeight + 96
        )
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
    window.addEventListener("hashchange", update);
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
      window.removeEventListener("hashchange", update);
      window.removeEventListener("pageshow", schedule);
      window.visualViewport?.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
      document.removeEventListener("visibilitychange", schedule);
    };
  }, [reduced, slots]);
  return { root, slots, motion, reduced };
}
