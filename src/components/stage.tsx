"use client";

import { useEffect, useRef, useState } from "react";
import { profile, skillGroups } from "@/content/profile";
import { smallProjects } from "@/content/projects";
import { signals } from "@/world/signals";
import { setSound } from "@/world/sound";

/** The 3D pictures behind the page. They load after the text, and the page works without them. */
export function Stage({ source }: { source: string }) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const [motion, setMotion] = useState(true);
  const [sound, setSoundOn] = useState(false);

  useEffect(() => {
    const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
    signals.motion = !still;
    setMotion(!still);
  }, []);

  useEffect(() => {
    document.documentElement.classList.toggle("still", !motion);
  }, [motion]);

  useEffect(() => {
    const root = document.documentElement;
    let stop: (() => void) | undefined;
    let cancelled = false;

    async function build() {
      const family = getComputedStyle(document.body).fontFamily;
      // A device without the backup font reports an error here. The real one still loads.
      const load = (font: string) => document.fonts.load(font).catch(() => []);
      const [{ createWorld }] = await Promise.all([
        import("@/world/world"),
        load(`expanded 800 40px ${family}`),
        load(`600 14px ${family}`),
      ]);
      if (cancelled || !canvas.current) return;
      stop = createWorld({
        canvas: canvas.current,
        content: {
          family,
          name: profile.name,
          skills: skillGroups,
          small: smallProjects.map(({ name }) => name),
          source,
        },
        onReady: () => root.classList.add("built"),
      });
    }

    build().catch((error: unknown) => {
      console.warn("The page runs without 3D.", error);
      root.classList.add("flat");
    });
    return () => {
      cancelled = true;
      stop?.();
      root.classList.remove("built");
    };
  }, [source]);

  return (
    <>
      <div className="world" aria-hidden="true">
        <canvas ref={canvas} />
      </div>
      <div className="status-bar">
        <button
          type="button"
          className="pause"
          onClick={() => {
            signals.motion = !motion;
            setMotion(!motion);
          }}
        >
          {motion ? "Pause motion" : "Play motion"}
        </button>
        <button
          type="button"
          className="sound"
          onClick={() => {
            setSound(!sound);
            setSoundOn(!sound);
          }}
        >
          {sound ? "Turn sound off" : "Turn sound on"}
        </button>
        <p className="hint">Move the mouse over a picture to see its code</p>
        <div className="progress" aria-hidden="true">
          <i />
        </div>
      </div>
    </>
  );
}
