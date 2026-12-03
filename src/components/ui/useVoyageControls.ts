import { useCallback, useEffect, useRef, useState } from "react";
import { useSimulationStore } from "../../state/useSimulationStore";
type Direction = "forward" | "reverse" | "left" | "right";
const keys: Record<string, Direction> = {
  w: "forward",
  arrowup: "forward",
  s: "reverse",
  arrowdown: "reverse",
  a: "left",
  arrowleft: "left",
  d: "right",
  arrowright: "right",
};
export function useVoyageControls(active: boolean) {
  const held = useRef(new Set<string>());
  const [pressed, setPressed] = useState<Record<Direction, boolean>>({
    forward: false,
    reverse: false,
    left: false,
    right: false,
  });
  const publish = useCallback(() => {
    const on = (direction: Direction) =>
      [...held.current].some((key) => key.endsWith(`:${direction}`));
    const state = {
      forward: on("forward"),
      reverse: on("reverse"),
      left: on("left"),
      right: on("right"),
    };
    setPressed(state);
    useSimulationStore.getState().setControls({
      throttle: Number(state.forward) - Number(state.reverse),
      steer: Number(state.right) - Number(state.left),
    });
  }, []);
  useEffect(() => {
    const release = () => {
      held.current.clear();
      publish();
    };
    if (!active) {
      release();
      return;
    }
    const down = (event: KeyboardEvent) => {
      const direction = keys[event.key.toLowerCase()];
      if (
        !direction ||
        event.metaKey ||
        event.ctrlKey ||
        event.altKey ||
        (event.target instanceof HTMLElement &&
          event.target.closest(
            'input, textarea, select, [contenteditable="true"]',
          ))
      )
        return;
      event.preventDefault();
      if (held.current.has(`${event.code}:${direction}`)) return;
      held.current.add(`${event.code}:${direction}`);
      publish();
    };
    const up = (event: KeyboardEvent) => {
      const direction = keys[event.key.toLowerCase()];
      if (!direction || !held.current.has(`${event.code}:${direction}`)) return;
      event.preventDefault();
      held.current.delete(`${event.code}:${direction}`);
      publish();
    };
    const pause = () => {
      release();
      useSimulationStore.getState().pause();
    };
    const visibility = () => {
      if (document.hidden) pause();
    };
    if (document.hidden) pause();
    window.addEventListener("keydown", down);
    window.addEventListener("keyup", up);
    window.addEventListener("blur", pause);
    document.addEventListener("visibilitychange", visibility);
    return () => {
      release();
      window.removeEventListener("keydown", down);
      window.removeEventListener("keyup", up);
      window.removeEventListener("blur", pause);
      document.removeEventListener("visibilitychange", visibility);
    };
  }, [active, publish]);
  const press = (direction: Direction, value: boolean) => {
    if (!active) return;
    if (value) held.current.add(`button:${direction}`);
    else held.current.delete(`button:${direction}`);
    publish();
  };
  return { pressed, press };
}
