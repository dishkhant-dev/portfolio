"use client";

import { useEffect, useState } from "react";
import { projects } from "@/content/projects";

const LINKS = ["About", "Skills", "Projects", "Experience", "Education", "Contact"];
/** Sections that belong to another link in the menu. */
const PARENT: Record<string, string> = Object.fromEntries(
  [...projects.map(({ id }) => id), "smaller"].map((id) => [id, "projects"]),
);

export function SiteNav() {
  const [current, setCurrent] = useState("");

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        for (const { isIntersecting, target } of entries) {
          if (isIntersecting) setCurrent(PARENT[target.id] ?? target.id);
        }
      },
      { rootMargin: "-45% 0px -50% 0px" },
    );
    for (const section of document.querySelectorAll("section[id], footer[id]"))
      observer.observe(section);
    return () => observer.disconnect();
  }, []);

  return (
    <div className="links">
      {LINKS.map((name) => {
        const id = name.toLowerCase();
        return (
          <a key={id} href={`#${id}`} aria-current={current === id ? "location" : undefined}>
            {name}
          </a>
        );
      })}
    </div>
  );
}
