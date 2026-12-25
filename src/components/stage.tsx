"use client";

import { useEffect, useRef, useState } from "react";
import { education, experience, profile, skillGroups, strengths } from "@/content/profile";
import { projects, smallProjects } from "@/content/projects";
import { cardPlace, MEMORY, PORT, POWER, plan, ROM, SMALL } from "@/world/layout";
import { signals } from "@/world/signals";
import { setSound } from "@/world/sound";
import type { Area } from "@/world/world";

const LEFT: Area = [0.03, 0.12, 0.47, 0.93];
const RIGHT: Area = [0.53, 0.12, 0.97, 0.93];
const TOP: Area = [0.04, 0.1, 0.96, 0.5];
const ALL: Area = [0.03, 0.1, 0.97, 0.78];

const { board, route } = plan(projects.length);
const across = board.right - board.left;
const deep = board.front - board.back;
const parts: [x: number, z: number, width: number, depth: number][] = [
  [0, 0, 28, 20],
  [MEMORY[0], MEMORY[1], 25, 11],
  [SMALL[0], SMALL[1], 15, 12],
  [POWER[0], POWER[1], 20, 11],
  [ROM[0], ROM[1], 11, 6],
  [PORT[0], PORT[1], 14, 6],
  ...projects.map((_, i): [number, number, number, number] => [...cardPlace(i), 21, 4]),
];

/** The 3D board behind the page. It loads after the text, and the page works without it. */
export function Stage() {
  const canvas = useRef<HTMLCanvasElement>(null);
  const dot = useRef<HTMLElement>(null);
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
    let timer: ReturnType<typeof setTimeout>;

    async function build() {
      const heading = document.querySelector("h1") as HTMLElement;
      const family = getComputedStyle(heading).fontFamily;
      // A device without the backup font reports an error here. The real one still loads.
      const load = (font: string) => document.fonts.load(font).catch(() => []);
      const [{ createWorld }] = await Promise.all([
        import("@/world/world"),
        load(`expanded 800 40px ${family}`),
        load(`500 40px ${family}`),
      ]);
      if (cancelled || !canvas.current) return;
      stop = createWorld({
        canvas: canvas.current,
        content: {
          family,
          name: profile.name,
          lines: profile.etched,
          strengths: strengths.map(({ title }) => title),
          skills: skillGroups,
          projects: projects.map(({ id, name, screen = "terminal" }) => ({ id, name, screen })),
          small: smallProjects.map(({ name }) => name),
          jobs: experience.map(({ company, from, to }) => ({
            name: company,
            years: `${from} to ${to ?? "now"}`,
          })),
          education: education[0]?.title ?? "Education",
        },
        area: (section) => {
          if (section.id === "top") {
            const box = heading.getBoundingClientRect();
            const top = (box.top + scrollY) / innerHeight;
            return [
              box.left / innerWidth,
              top,
              box.right / innerWidth,
              top + box.height / innerHeight,
            ];
          }
          if (section.id === "end") return ALL;
          if (innerWidth < 900) return TOP;
          return section.dataset.side === "left" ? LEFT : RIGHT;
        },
        onReady: () => {
          root.classList.add("built");
          timer = setTimeout(() => {
            signals.power = true;
          }, 7000);
        },
        onPower: () => root.classList.add("powered"),
        onMove: (x, z) => {
          if (!dot.current) return;
          dot.current.style.left = `${x * 100}%`;
          dot.current.style.top = `${z * 100}%`;
        },
      });
    }

    build().catch((error: unknown) => {
      console.warn("The page runs without 3D.", error);
      root.classList.add("flat");
    });
    return () => {
      cancelled = true;
      clearTimeout(timer);
      stop?.();
      signals.power = false;
      root.classList.remove("built", "powered");
    };
  }, []);

  return (
    <>
      <div className="world" aria-hidden="true">
        <canvas ref={canvas} />
      </div>
      <div className="tools-corner">
        <button
          type="button"
          onClick={() => {
            setSound(!sound);
            setSoundOn(!sound);
          }}
          aria-label={sound ? "Turn sound off" : "Turn sound on"}
          title={sound ? "Turn sound off" : "Turn sound on"}
        >
          <svg viewBox="0 0 16 16" aria-hidden="true">
            <path d="M1 5.5h3L8 2v12l-4-3.5H1z" />
            <path
              className="stroke"
              d={
                sound ? "M10.5 5.5a4 4 0 0 1 0 5M12.5 3.5a7 7 0 0 1 0 9" : "M10.5 6l4 4M14.5 6l-4 4"
              }
            />
          </svg>
        </button>
        <button
          type="button"
          className="pause"
          onClick={() => {
            signals.motion = !motion;
            setMotion(!motion);
          }}
          aria-label={motion ? "Pause motion" : "Play motion"}
          title={motion ? "Pause motion" : "Play motion"}
        >
          <svg viewBox="0 0 16 16" aria-hidden="true">
            <path d={motion ? "M3 2h4v12H3zM9 2h4v12H9z" : "M4 2l10 6-10 6z"} />
          </svg>
        </button>
      </div>
      <div className="map" aria-hidden="true">
        <svg aria-hidden="true" viewBox={`${board.left} ${board.back} ${across} ${deep}`}>
          <polyline points={route.map((point) => point.join(",")).join(" ")} />
          {parts.map(([x, z, width, depth]) => (
            <rect
              key={`${x} ${z}`}
              x={x - width / 2}
              y={z - depth / 2}
              width={width}
              height={depth}
              rx="1"
            />
          ))}
        </svg>
        <i ref={dot} />
      </div>
    </>
  );
}
