"use client";

import { useEffect } from "react";

/** Lets a visitor with a mouse drag each window by its top bar, as in an old editor. */
export function WindowMover() {
  useEffect(() => {
    let top = 1;
    function onDown(event: PointerEvent) {
      const bar = (event.target as Element).closest<HTMLElement>(".bar");
      const pane = bar?.closest<HTMLElement>(".window");
      if (!bar || !pane || event.pointerType === "touch" || event.button !== 0) return;
      event.preventDefault();
      const [x = 0, y = 0] = (pane.dataset.moved ?? "0 0").split(" ").map(Number);
      const startX = event.clientX + scrollX - x;
      const startY = event.clientY + scrollY - y;
      pane.style.zIndex = String(++top);
      const move = (now: PointerEvent) => {
        const goX = Math.round(now.clientX + scrollX - startX);
        const goY = Math.round(now.clientY + scrollY - startY);
        pane.dataset.moved = `${goX} ${goY}`;
        pane.style.transform = `translate(${goX}px, ${goY}px)`;
      };
      const stop = () => {
        removeEventListener("pointermove", move);
        removeEventListener("pointerup", stop);
        removeEventListener("pointercancel", stop);
      };
      addEventListener("pointermove", move);
      addEventListener("pointerup", stop);
      addEventListener("pointercancel", stop);
    }
    addEventListener("pointerdown", onDown);
    return () => removeEventListener("pointerdown", onDown);
  }, []);
  return null;
}
