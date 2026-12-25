"use client";

import { useEffect, useRef, useState } from "react";
import type { Layer } from "@/content/profile";
import { at, Box, Drum, Wire } from "./iso";

const SIZE = 9;
const Z: Record<Layer, number> = { data: 0, server: 6.6, ui: 13.2 };
const LABEL: Record<Layer, string> = { ui: "Interface", server: "Server", data: "Data" };

const STEPS: { layer: Layer; text: string }[] = [
  { layer: "ui", text: "You press a button" },
  { layer: "server", text: "The server checks who you are" },
  { layer: "data", text: "The database finds your rows" },
  { layer: "server", text: "The server shapes the answer" },
  { layer: "ui", text: "React updates the screen" },
];
const PACE = 850;
/** Where the request goes down, and where the answer comes back up. */
const DOWN: [number, number] = [7.9, 7.9];

/** A web app as three plates. A request travels through them and back when the visitor sends one. */
export function Stack() {
  const [step, setStep] = useState(-1);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);

  function send() {
    clearTimeout(timer.current);
    const go = (next: number) => {
      setStep(next);
      timer.current = setTimeout(
        () => (next + 1 < STEPS.length ? go(next + 1) : setStep(STEPS.length)),
        PACE,
      );
    };
    go(0);
  }

  // biome-ignore lint/correctness/useExhaustiveDependencies: the first request is sent once, by itself
  useEffect(() => {
    timer.current = setTimeout(send, 900);
    return () => clearTimeout(timer.current);
  }, []);

  const active = STEPS[step]?.layer;
  const travelling = step >= 0 && step < STEPS.length;
  const [px, py] = at(DOWN[0], DOWN[1], Z[active ?? "ui"] + 0.5);

  const plate = (layer: Layer) => (
    <g className={`plate ${layer}${active === layer ? " active" : ""}`}>
      <Box x={0} y={0} z={Z[layer] - 0.35} w={SIZE} d={SIZE} h={0.35} />
      {layer === "ui" && (
        <>
          <Box x={0.7} y={0.7} z={Z.ui} w={7.6} d={0.9} h={0.16} />
          <Box x={0.7} y={2.1} z={Z.ui} w={3.6} d={3.1} h={0.45} lit />
          <Box x={4.8} y={2.1} z={Z.ui} w={3.5} d={0.7} h={0.16} />
          <Box x={4.8} y={3.2} z={Z.ui} w={2.6} d={0.7} h={0.16} />
          <Box x={4.8} y={4.4} z={Z.ui} w={1.7} d={0.8} h={0.45} lit />
          {[0.7, 3.35, 6].map((x) => (
            <Box key={x} x={x} y={5.9} z={Z.ui} w={2.3} d={1.6} h={0.3} />
          ))}
        </>
      )}
      {layer === "server" && (
        <>
          <Wire
            z={Z.server}
            path={[
              [4.5, 4.5],
              [4.5, 1],
              [1.4, 1],
              [1.4, 1.6],
            ]}
          />
          <Wire
            z={Z.server}
            path={[
              [4.5, 4.5],
              [7.7, 4.5],
              [7.7, 1.8],
            ]}
          />
          <Wire
            z={Z.server}
            path={[
              [4.5, 4.5],
              [1.4, 4.5],
              [1.4, 7.6],
            ]}
          />
          <Wire
            z={Z.server}
            path={[
              [4.5, 4.5],
              [4.5, 7.9],
              [7.9, 7.9],
            ]}
          />
          <Box x={0.8} y={0.8} z={Z.server} w={1.3} d={1.3} h={0.55} />
          <Box x={7} y={0.9} z={Z.server} w={1.3} d={1.3} h={0.55} />
          <Box x={3} y={3} z={Z.server} w={3} d={3} h={0.5} />
          <Box x={3.7} y={3.7} z={Z.server + 0.5} w={1.6} d={1.6} h={0.45} lit />
          <Box x={0.8} y={6.8} z={Z.server} w={1.3} d={1.3} h={0.55} />
        </>
      )}
      {layer === "data" && (
        <>
          <Drum x={2.6} y={2.6} z={0} r={1.35} h={1.7} />
          <Drum x={6.4} y={2.6} z={0} r={1.35} h={1.1} />
          {[5, 5.8, 6.6, 7.4].map((y, row) => (
            <Box key={y} x={0.9} y={y} z={0} w={5.4} d={0.55} h={0.22} lit={row === 1} />
          ))}
        </>
      )}
    </g>
  );

  const link = (from: Layer, to: Layer) => {
    const [x1, y1] = at(DOWN[0], DOWN[1], Z[from]);
    const [x2, y2] = at(DOWN[0], DOWN[1], Z[to]);
    return <line className="link" x1={x1} y1={y1} x2={x2} y2={y2} />;
  };

  return (
    <div className="machine">
      <svg
        viewBox="0 0 600 640"
        role="img"
        aria-label="A web app drawn as three plates: the interface on top, the server in the middle and the data at the bottom."
      >
        {(["data", "server", "ui"] as const).map((layer) => {
          const [x, y] = at(SIZE, 0, Z[layer]);
          return (
            <g key={layer}>
              {layer === "server" && link("data", "server")}
              {layer === "ui" && link("server", "ui")}
              {plate(layer)}
              <g className={`label ${layer}${active === layer ? " active" : ""}`}>
                <path d={`M${x + 4} ${y}h22`} />
                <text x={x + 34} y={y + 8}>
                  {LABEL[layer]}
                </text>
              </g>
            </g>
          );
        })}
        <g
          className={`pulse ${active ?? "ui"}`}
          style={{ transform: `translate(${px}px, ${py}px)`, opacity: travelling ? 1 : 0 }}
        >
          <circle r="17" />
          <circle r="7" />
        </g>
      </svg>
      <div className="trace">
        <button type="button" onClick={send} disabled={travelling}>
          {travelling ? "Sending…" : "Send a request"}
        </button>
        <ol>
          {STEPS.map(({ layer, text }, index) => (
            <li
              key={text}
              className={`${layer}${index === step ? " active" : ""}${index < step ? " done" : ""}`}
            >
              {text}
            </li>
          ))}
        </ol>
      </div>
    </div>
  );
}
