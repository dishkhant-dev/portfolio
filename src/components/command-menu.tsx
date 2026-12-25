"use client";

import { type KeyboardEvent, useEffect, useRef, useState } from "react";
import { profile } from "@/content/profile";
import { projects } from "@/content/projects";

type Command = { name: string; kind: string; href?: string; copy?: string };

const COMMANDS: Command[] = [
  ...["About", "Experience", "Skills", "Projects", "Education", "Contact"].map((name) => ({
    name,
    kind: "Section",
    href: `#${name.toLowerCase()}`,
  })),
  ...projects.map(({ name, href }) => ({ name, kind: "Project", href: href ?? "#projects" })),
  { name: "Copy my email", kind: "Action", copy: profile.email },
  { name: "GitHub", kind: "Link", href: profile.github },
  { name: "LinkedIn", kind: "Link", href: profile.linkedin },
];

/** Jump anywhere from the keyboard, as in a code editor. */
export function CommandMenu() {
  const dialog = useRef<HTMLDialogElement>(null);
  const [query, setQuery] = useState("");
  const [picked, setPicked] = useState(0);
  const [note, setNote] = useState("");

  function open() {
    setQuery("");
    setPicked(0);
    setNote("");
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
  const found = COMMANDS.filter(({ name, kind }) =>
    `${name} ${kind}`.toLowerCase().includes(words),
  );

  async function run({ href, copy }: Command) {
    if (copy) {
      const copied = await navigator.clipboard?.writeText(copy).then(
        () => true,
        () => false,
      );
      return setNote(copied ? "Email copied" : copy);
    }
    dialog.current?.close();
    if (href?.startsWith("#")) location.assign(href);
    else if (href) window.open(href, "_blank", "noopener");
  }

  function onKeyDown(event: KeyboardEvent) {
    const move = { ArrowDown: 1, ArrowUp: -1 }[event.key];
    if (move) {
      event.preventDefault();
      setPicked((now) => (now + move + found.length) % Math.max(found.length, 1));
    }
    const command = found[picked];
    if (event.key === "Enter" && command) {
      event.preventDefault();
      void run(command);
    }
  }

  return (
    <>
      <button type="button" className="open-menu" onClick={open}>
        Search <kbd>Ctrl K</kbd>
      </button>
      <dialog ref={dialog} aria-label="Go to" closedby="any">
        <input
          id="command"
          role="combobox"
          aria-label="Search this site"
          aria-expanded="true"
          aria-controls="commands"
          aria-activedescendant={found[picked] ? `command-${picked}` : undefined}
          placeholder="Go to a section, project or link"
          autoComplete="off"
          value={query}
          onChange={(event) => {
            setQuery(event.target.value);
            setPicked(0);
          }}
          onKeyDown={onKeyDown}
        />
        <div id="commands" role="listbox" aria-label="Results">
          {found.map((command, index) => (
            // biome-ignore lint/a11y/useKeyWithClickEvents: the search field handles the keys
            <div
              key={command.name}
              id={`command-${index}`}
              role="option"
              tabIndex={-1}
              aria-selected={index === picked}
              onClick={() => void run(command)}
              onPointerMove={() => setPicked(index)}
            >
              {command.name} <span>{command.kind}</span>
            </div>
          ))}
        </div>
        <p role="status">{note || (found.length === 0 ? "Nothing found" : "")}</p>
      </dialog>
    </>
  );
}
