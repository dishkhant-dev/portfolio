export const profile = {
  name: "Dish Khant",
  role: "Full stack developer",
  place: "Rajkot, Gujarat, India",
  email: "dish.khant.dev@gmail.com",
  github: "https://github.com/dishkhant-dev",
  linkedin: "https://www.linkedin.com/in/dish-khant-92558634b/",
};

/** The three parts of a web app. Each has one colour everywhere on the site. */
export type Layer = "ui" | "server" | "data";

export type Job = {
  role: string;
  company: string;
  url: string;
  from: string;
  /** Leave out for the current job. */
  to?: string;
  text: string;
  tools: string[];
};

/** Newest first. */
export const experience: Job[] = [
  {
    role: "MERN Stack Developer",
    company: "Digieagle Inc",
    url: "https://digieagleinc.com",
    from: "Feb 2025",
    text: "I build and maintain web applications, from the screens people use to the APIs behind them.",
    tools: ["Next.js", "Express.js", "TypeScript", "Zustand", "Tailwind CSS"],
  },
  {
    role: "React Developer",
    company: "Cipher Craft",
    url: "https://ciphercraft.co",
    from: "Jul 2024",
    to: "Dec 2024",
    text: "I built and maintained responsive web apps and dashboards, added charts of live data, helped make the apps faster, and worked with the team to migrate parts of the projects.",
    tools: ["React", "TypeScript", "Redux Toolkit", "Tailwind CSS"],
  },
];

export type Study = { title: string; place: string; years: string };

/** Newest first. While this is empty, the page says that details are coming. */
export const education: Study[] = [];

export const COUNTED = 13;

/** `projects` is how many of the 13 projects use it. Counted from their code on 25 December 2026. */
export const skills: {
  layer: Layer;
  name: string;
  counted: { name: string; projects: number }[];
  also: string[];
}[] = [
  {
    layer: "ui",
    name: "Interface",
    counted: [
      { name: "React", projects: 13 },
      { name: "TypeScript", projects: 13 },
      { name: "Tailwind CSS", projects: 12 },
    ],
    also: ["Redux Toolkit", "Zustand", "PWA"],
  },
  {
    layer: "server",
    name: "Server",
    counted: [
      { name: "Next.js", projects: 12 },
      { name: "Sign-in and sessions", projects: 7 },
      { name: "Express and Socket.IO", projects: 1 },
    ],
    also: ["Node.js", "REST APIs", "Razorpay", "Vercel"],
  },
  {
    layer: "data",
    name: "Data",
    counted: [
      { name: "MongoDB", projects: 5 },
      { name: "SQL databases", projects: 4 },
      { name: "Cloudinary", projects: 4 },
    ],
    also: ["Drizzle", "Prisma", "Cloudflare R2"],
  },
];
