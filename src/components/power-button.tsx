"use client";

import { signals } from "@/world/signals";

/** Switches the board on. It is only there while the board is dark. */
export function PowerButton() {
  return (
    <button
      type="button"
      className="power"
      onClick={() => {
        signals.power = true;
      }}
    >
      <svg viewBox="0 0 24 24" aria-hidden="true">
        <path d="M12 3v9M7 6.2a8 8 0 1 0 10 0" />
      </svg>
      Power on
    </button>
  );
}
