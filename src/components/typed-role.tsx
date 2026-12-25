"use client";

import { useEffect, useState } from "react";
import { signals } from "@/world/signals";

/** Types each role, waits, deletes it and types the next one. */
export function TypedRole({ roles }: { roles: string[] }) {
  const [text, setText] = useState(roles[0] ?? "");

  useEffect(() => {
    let role = 0;
    let length = roles[0]?.length ?? 0;
    let erasing = true;
    let timer: ReturnType<typeof setTimeout>;
    function tick() {
      const word = roles[role] ?? "";
      let wait = erasing ? 35 : 75;
      if (!signals.motion) {
        setText(roles[0] ?? "");
        role = 0;
        length = roles[0]?.length ?? 0;
        erasing = true;
        wait = 500;
      } else if (erasing && length === 0) {
        erasing = false;
        role = (role + 1) % roles.length;
      } else {
        length += erasing ? -1 : 1;
        setText(word.slice(0, length));
        if (!erasing && length === word.length) {
          erasing = true;
          wait = 2400;
        }
      }
      timer = setTimeout(tick, wait);
    }
    timer = setTimeout(tick, 3500);
    return () => clearTimeout(timer);
  }, [roles]);

  return (
    <p className="role">
      <span className="hidden">{roles.join(", ")}</span>
      <span aria-hidden="true">
        {text}
        <i />
      </span>
    </p>
  );
}
