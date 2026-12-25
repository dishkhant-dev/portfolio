"use client";

import { type KeyboardEvent, useEffect, useRef, useState } from "react";
import { profile } from "@/content/profile";
import { projects } from "@/content/projects";

const SECTIONS = ["About", "Skills", "Projects", "Experience", "Education", "Contact"];

const PLACES = [
  ...SECTIONS.map((name) => ({ name, kind: "Section", href: `#${name.toLowerCase()}` })),
  ...projects.map(({ name, id }) => ({ name, kind: "Project", href: `#${id}` })),
  { name: "Resume", kind: "Page", href: "/resume" },
  { name: "GitHub", kind: "Link", href: profile.github },
  { name: "LinkedIn", kind: "Link", href: profile.linkedin },
  { name: "Email me", kind: "Link", href: `mailto:${profile.email}` },
];

/** Jump anywhere from the keyboard, as in a code editor. On a phone it is the menu. */
export function CommandMenu() {
  const dialog = useRef<HTMLDialogElement>(null);
  const [query, setQuery] = useState("");
  const [picked, setPicked] = useState(0);

  function open() {
    setQuery("");
    setPicked(0);
    if (!dialog.current?.open) dialog.current?.showModal();
  }

  // biome-ignore lint/correctness/useExhaustiveDependencies: `open` only sets state and a ref
  useEffect(() => {
    const onKey = (event: globalThis.KeyboardEvent) => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") {
        event.preventDefault();
        open();
      }
    };
    addEventListener("keydown", onKey);
    return () => removeEventListener("keydown", onKey);
  }, []);

  const words = query.trim().toLowerCase();
  const found = PLACES.filter(({ name, kind }) => `${name} ${kind}`.toLowerCase().includes(words));

  function onKeyDown(event: KeyboardEvent) {
    const move = { ArrowDown: 1, ArrowUp: -1 }[event.key];
    if (move) {
      event.preventDefault();
      setPicked((now) => (now + move + found.length) % Math.max(found.length, 1));
    }
    if (event.key === "Enter") {
      event.preventDefault();
      document.getElementById(`place-${picked}`)?.click();
    }
  }

  return (
    <>
      <button type="button" className="open-menu" onClick={open}>
        <span>Menu</span> <kbd>Ctrl K</kbd>
      </button>
      <dialog ref={dialog} aria-label="Go to" closedby="any">
        <input
          id="place"
          aria-label="Search this site"
          placeholder="Where to?"
          autoComplete="off"
          value={query}
          onChange={(event) => {
            setQuery(event.target.value);
            setPicked(0);
          }}
          onKeyDown={onKeyDown}
        />
        <ul>
          {found.map(({ name, kind, href }, index) => (
            <li key={name}>
              <a
                id={`place-${index}`}
                href={href}
                className={index === picked ? "picked" : undefined}
                onClick={() => dialog.current?.close()}
                onPointerMove={() => setPicked(index)}
              >
                {name} <span>{kind}</span>
              </a>
            </li>
          ))}
        </ul>
        <p role="status">{found.length === 0 ? "Nothing found" : ""}</p>
      </dialog>
    </>
  );
}
