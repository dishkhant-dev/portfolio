export type ModelName = "chess" | "record" | "calendar" | "candles" | "crate";

export type Project = {
  /** Used in the address, such as /#socketmate. */
  id: string;
  name: string;
  status: string;
  text: string;
  points: string[];
  tools: string[];
  /** Its 3D model in `src/world/models.ts`. Without one it gets a crate. */
  model?: ModelName;
  live?: string;
  code?: string;
};

/** Large projects. Each one fills a screen and has its own 3D model. To add one, add it here. */
export const projects: Project[] = [
  {
    id: "socketmate",
    name: "SocketMate",
    status: "Large project, 2026",
    text: "Live chess with free game reviews. Other sites charge for reviews, so I built my own.",
    points: [
      "Finds an opponent and plays each move live",
      "Stockfish runs in the browser and rates every move, from brilliant to blunder",
      "Reviews games from other sites too, and charts your rating",
    ],
    tools: ["Next.js", "Socket.IO", "Express.js", "Prisma", "Stockfish"],
    model: "chess",
  },
  {
    id: "yo-music",
    name: "Yo Music",
    status: "Large project, 2026",
    text: "My own music app. It streams the songs I upload and installs on my phone, with no ads.",
    points: [
      "Plays songs offline",
      "Synced lyrics and crossfade between songs",
      "Uploads whole folders and reads each song’s details",
    ],
    tools: ["Next.js", "TypeScript", "Drizzle", "Cloudflare R2", "PWA"],
    model: "record",
  },
  {
    id: "ipo-daybook",
    name: "IPO Daybook",
    status: "Large project, 2026",
    text: "One place for a private group of friends to follow Indian IPOs.",
    points: [
      "Tracks mainboard and SME IPOs from opening to listing",
      "Checks allotment for each saved PAN, and keeps PANs encrypted",
      "Sends alerts to your phone and makes a backup every night",
    ],
    tools: ["Next.js", "TypeScript", "Turso", "Web push", "Playwright"],
    model: "calendar",
  },
  {
    id: "swingos",
    name: "SwingOS",
    status: "Building it now",
    text: "A private research tool for testing swing trading rules before using money.",
    points: [
      "Made for Indian (NSE) stocks",
      "Built to test each trading rule on past prices first",
      "Never places an order by itself. I do that by hand",
    ],
    tools: ["Next.js", "TypeScript", "Bun", "SQLite"],
    model: "candles",
  },
];

/** Small projects. They share one screen. */
export const smallProjects: Pick<Project, "name" | "text" | "tools" | "live" | "code">[] = [
  {
    name: "Shop.co",
    text: "A clothing shop’s home and cart pages, built from a Figma design.",
    tools: ["Next.js", "Tailwind CSS"],
    code: "https://github.com/dishkhant-dev/ecommerce-app",
  },
];
