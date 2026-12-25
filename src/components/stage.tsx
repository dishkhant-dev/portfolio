"use client";

import { useEffect, useRef, useState } from "react";
import { experience, skillGroups } from "@/content/profile";
import { projects } from "@/content/projects";
import { signals } from "@/world/signals";
import type { Place } from "@/world/world";

const wide = () => innerWidth >= 900;
const LEFT = [0.04, 0.15, 0.45, 0.9] as const;
const RIGHT = [0.55, 0.15, 0.96, 0.9] as const;
const TOP = [0.08, 0.1, 0.92, 0.47] as const;

/** The 3D world behind the page. It loads after the text, and the page works without it. */
export function Stage() {
  const canvas = useRef<HTMLCanvasElement>(null);
  const [motion, setMotion] = useState(true);

  useEffect(() => {
    const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
    signals.motion = !still;
    setMotion(!still);
  }, []);

  useEffect(() => {
    const root = document.documentElement;
    let stop: (() => void) | undefined;
    let cancelled = false;

    async function build() {
      const [models, { createWorld }] = await Promise.all([
        import("@/world/models"),
        import("@/world/world"),
        document.fonts.ready,
      ]);
      if (cancelled || !canvas.current) return;
      const heading = document.querySelector("h1") as HTMLElement;
      const family = getComputedStyle(heading).fontFamily;
      const section = (id: string) => document.getElementById(id) as HTMLElement;
      const name = (): [number, number, number, number] => {
        const box = heading.getBoundingClientRect();
        const top = box.top + scrollY;
        return [
          box.left / innerWidth,
          top / innerHeight,
          box.right / innerWidth,
          (top + box.height) / innerHeight,
        ];
      };
      const at = (id: string) => ({
        section: section(id),
        area: () => {
          const area = section(id).dataset.side === "left" ? LEFT : RIGHT;
          return [...(wide() ? area : TOP)] as [number, number, number, number];
        },
      });
      const places: Place[] = [
        { model: models.code(), section: section("top"), area: name, scrolls: true },
        {
          model: models.letters(["DISH", "KHANT"], `expanded 900 SIZE ${family}`),
          section: section("top"),
          area: name,
          scrolls: true,
        },
        { model: models.laptop(), ...at("about") },
        {
          model: models.city(skillGroups.map(({ skills }) => skills.map(({ level }) => level))),
          ...at("skills"),
        },
        ...projects.map(({ id, model }) => ({
          model: models.projectModels[model ?? "crate"](),
          ...at(id),
        })),
        { model: models.shirt(), ...at("smaller") },
        { model: models.stairs(experience.length), ...at("experience") },
        { model: models.cap(), ...at("education") },
        { model: models.plane(), ...at("contact") },
      ];
      stop = createWorld(canvas.current, places, () => root.classList.add("built"));
    }

    build().catch(() => root.classList.add("flat"));
    return () => {
      cancelled = true;
      stop?.();
      root.classList.remove("built");
    };
  }, []);

  useEffect(() => {
    document.documentElement.classList.toggle("still", !motion);
  }, [motion]);

  function toggle() {
    signals.motion = !motion;
    setMotion(!motion);
  }

  return (
    <>
      <div className="world" aria-hidden="true">
        <canvas ref={canvas} />
      </div>
      <button
        type="button"
        className="motion"
        onClick={toggle}
        aria-label={motion ? "Pause motion" : "Play motion"}
        title={motion ? "Pause motion" : "Play motion"}
      >
        <svg viewBox="0 0 16 16" aria-hidden="true">
          <path d={motion ? "M3 2h4v12H3zM9 2h4v12H9z" : "M4 2l10 6-10 6z"} />
        </svg>
      </button>
    </>
  );
}
