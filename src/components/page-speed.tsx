"use client";

import { useEffect, useState } from "react";

type Reading = { label: string; value: string };

const ms = (value: number | undefined) =>
  value === undefined || value <= 0 ? "—" : `${(value / 1000).toFixed(2)} s`;

/** How this page really loaded for this visitor, measured by their own browser. */
export function PageSpeed() {
  const [readings, setReadings] = useState<Reading[]>(
    ["First paint", "Main content", "Downloaded", "Elements"].map((label) => ({
      label,
      value: "—",
    })),
  );

  useEffect(() => {
    let largest: number | undefined;
    function read() {
      const paint = performance.getEntriesByName("first-contentful-paint")[0]?.startTime;
      const files = [
        ...performance.getEntriesByType("navigation"),
        ...performance.getEntriesByType("resource"),
      ] as PerformanceResourceTiming[];
      const bytes = files.reduce((sum, file) => sum + (file.transferSize || 0), 0);
      setReadings([
        { label: "First paint", value: ms(paint) },
        { label: "Main content", value: ms(largest) },
        { label: "Downloaded", value: bytes > 0 ? `${Math.round(bytes / 1024)} KB` : "From cache" },
        { label: "Elements", value: String(document.querySelectorAll("*").length) },
      ]);
    }
    let observer: PerformanceObserver | undefined;
    if (PerformanceObserver.supportedEntryTypes?.includes("largest-contentful-paint")) {
      observer = new PerformanceObserver((list) => {
        largest = list.getEntries().at(-1)?.startTime;
        read();
      });
      observer.observe({ type: "largest-contentful-paint", buffered: true });
    }
    const timer = setTimeout(read, 1200);
    return () => {
      observer?.disconnect();
      clearTimeout(timer);
    };
  }, []);

  return (
    <section className="speed" aria-labelledby="speed-title">
      <h2 id="speed-title">This page, measured in your browser just now</h2>
      <dl>
        {readings.map(({ label, value }) => (
          <div key={label}>
            <dt>{label}</dt>
            <dd>{value}</dd>
          </div>
        ))}
      </dl>
    </section>
  );
}
