"use client";

import { useEffect, useRef } from "react";
import { TILE, tile } from "./pattern";

const WEAVE_TIME = 1400;

/** Ikat threads are dyed before weaving, so every edge is a little uneven. This is that unevenness. */
function slip(column: number, row: number) {
  const wave = Math.sin(column * 127.1 + Math.floor(row / 2) * 311.7) * 43758.5453;
  return wave - Math.floor(wave) - 0.5;
}

/** A cloth woven from a few words. It fills its box, and weaves itself in unless motion is off. */
export function Cloth({
  words,
  thread = 9,
  still = false,
  label,
}: {
  words: string;
  /** Size of one crossing in pixels. */
  thread?: number;
  still?: boolean;
  /** Leave out when the cloth is only decoration. */
  label?: string;
}) {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current;
    const pen = canvas?.getContext("2d");
    if (!canvas || !pen) return;
    const pattern = tile(words);
    let frame = 0;

    function draw(from: number, to: number, columns: number) {
      if (!pen) return;
      const strand = thread / 3;
      for (let row = from; row < to; row++)
        for (let column = 0; column < columns; column++) {
          pen.fillStyle = pattern[row % TILE]?.[column % TILE] ?? "#2b0a26";
          for (let i = 0; i < 3; i++)
            pen.fillRect(
              column * thread + i * strand,
              row * thread + slip(column * 3 + i, row) * thread * 0.9,
              strand + 0.4,
              thread * 1.5,
            );
        }
      pen.fillStyle = "rgb(43 10 38 / 0.16)";
      for (let column = 0; column < columns; column++)
        pen.fillRect((column + 1) * thread - 0.8, from * thread, 0.8, (to - from) * thread);
    }

    function weave(animate: boolean) {
      if (!canvas || !pen) return;
      cancelAnimationFrame(frame);
      const { width, height } = canvas.getBoundingClientRect();
      const scale = Math.min(devicePixelRatio, 2);
      canvas.width = Math.round(width * scale);
      canvas.height = Math.round(height * scale);
      pen.scale(scale, scale);
      const columns = Math.ceil(width / thread);
      const rows = Math.ceil(height / thread) + 1;
      if (!animate) return draw(0, rows, columns);
      const start = performance.now();
      let done = 0;
      const step = (now: number) => {
        const next = Math.min(rows, Math.ceil(((now - start) / WEAVE_TIME) * rows));
        if (next > done) draw(done, next, columns);
        done = Math.max(done, next);
        if (done < rows) frame = requestAnimationFrame(step);
      };
      frame = requestAnimationFrame(step);
    }

    const calm = still || matchMedia("(prefers-reduced-motion: reduce)").matches;
    let first = true;
    const observer = new ResizeObserver(() => {
      weave(first && !calm);
      first = false;
    });
    observer.observe(canvas);
    return () => {
      observer.disconnect();
      cancelAnimationFrame(frame);
    };
  }, [words, thread, still]);

  const canvas = <canvas ref={ref} className="cloth" />;
  return label ? (
    <div className="weave" role="img" aria-label={label}>
      {canvas}
    </div>
  ) : (
    <div className="weave" aria-hidden="true">
      {canvas}
    </div>
  );
}
