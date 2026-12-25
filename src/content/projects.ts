export type Project = {
  name: string;
  size: "Large" | "Small" | "In progress";
  /** What it does and why it exists, in one or two sentences. */
  text: string;
  tools: string[];
  year: string;
  /** Public code or a live page. Leave out for private work. */
  href?: string;
};

/** To add a project, add it here. Its woven picture is made from its name. */
export const projects: Project[] = [
  {
    name: "IPO Daybook",
    size: "Large",
    text: "Tracks Indian IPOs for a private group of friends, and checks allotment for each saved PAN.",
    tools: ["Next.js", "Turso", "Web push"],
    year: "2026",
  },
  {
    name: "SocketMate",
    size: "Large",
    text: "Plays live chess and reviews each game move by move. Other sites charge for that, so I made my own.",
    tools: ["Next.js", "Socket.IO", "Stockfish"],
    year: "2026",
  },
  {
    name: "Yo Music",
    size: "Large",
    text: "Plays my own songs on my phone, with offline downloads, synced lyrics and no ads.",
    tools: ["Next.js", "Cloudflare R2", "PWA"],
    year: "2026",
  },
  {
    name: "Shop.co",
    size: "Small",
    text: "A clothing shop’s home and cart pages, built from a Figma design.",
    tools: ["Next.js", "Tailwind CSS"],
    year: "2026",
    href: "https://github.com/dishkhant-dev/ecommerce-app",
  },
  {
    name: "SwingOS",
    size: "In progress",
    text: "A private research tool for testing swing trading rules before using money.",
    tools: ["Next.js", "Bun", "SQLite"],
    year: "Now",
  },
];
