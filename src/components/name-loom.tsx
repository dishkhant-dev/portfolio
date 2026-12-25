"use client";

import { useDeferredValue, useState } from "react";
import { Cloth } from "./cloth";

/** The cloth on the first screen. It starts as the owner's name, and visitors can weave their own. */
export function NameLoom({ owner }: { owner: string }) {
  const [typed, setTyped] = useState("");
  const name = useDeferredValue(typed.trim() || owner);
  return (
    <div className="loom">
      <Cloth words={name} label={`A Patola pattern woven from the name ${name}`} />
      <div className="tag">
        <label htmlFor="your-name">Woven from my name. Try yours.</label>
        <input
          id="your-name"
          value={typed}
          onChange={(event) => setTyped(event.target.value)}
          placeholder={owner}
          maxLength={40}
          autoComplete="off"
          spellCheck={false}
        />
      </div>
    </div>
  );
}
