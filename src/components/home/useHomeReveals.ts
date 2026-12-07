import { useEffect, useRef } from "react";
import { useReducedMotion } from "../../utils/useReducedMotion";

export function useHomeReveals() {
  const root = useRef<HTMLDivElement>(null);
  const reducedMotion = useReducedMotion();
  useEffect(() => {
    const element = root.current;
    if (!element || reducedMotion || !("IntersectionObserver" in window))
      return;
    element.classList.add("home-motion");
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (!entry.isIntersecting) continue;
          entry.target.classList.add("is-revealed");
          observer.unobserve(entry.target);
        }
      },
      { threshold: 0.12 },
    );
    element
      .querySelectorAll(".home-reveal")
      .forEach((section) => observer.observe(section));
    return () => {
      observer.disconnect();
      element.classList.remove("home-motion");
    };
  }, [reducedMotion]);
  return root;
}
