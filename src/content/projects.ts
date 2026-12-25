export type Project = {
  name: string;
  size: "Large" | "Small" | "In progress";
  /** What it does and why it exists, in one or two sentences. */
  text: string;
  tools: string[];
  /** Its drawing in `project-art.tsx`. Without one, the card gets a plain drawing. */
  art?: "calendar" | "chess" | "sound" | "shop" | "candles";
  /** Public code or a live page. Leave out for private work. */
  href?: string;
};

/** To add a project, add it here. */
export const projects: Project[] = [
  {
    name: "SocketMate",
    size: "Large",
    text: "Live chess with free game reviews. The Stockfish engine runs in the browser and rates every move.",
    tools: ["Next.js", "Socket.IO", "Stockfish"],
    art: "chess",
  },
  {
    name: "Yo Music",
    size: "Large",
    text: "My own music app. It plays my songs offline, with synced lyrics, crossfade and no ads.",
    tools: ["Next.js", "Cloudflare R2", "PWA"],
    art: "sound",
  },
  {
    name: "IPO Daybook",
    size: "Large",
    text: "Follows Indian IPOs for a private group of friends and checks allotment for each saved PAN.",
    tools: ["Next.js", "Turso", "Web push"],
    art: "calendar",
  },
  {
    name: "SwingOS",
    size: "In progress",
    text: "A private research tool for testing swing trading rules before using money.",
    tools: ["Next.js", "Bun", "SQLite"],
    art: "candles",
  },
  {
    name: "Shop.co",
    size: "Small",
    text: "A clothing shop’s home and cart pages, built from a Figma design.",
    tools: ["Next.js", "Tailwind CSS"],
    art: "shop",
    href: "https://github.com/dishkhant-dev/ecommerce-app",
  },
];
