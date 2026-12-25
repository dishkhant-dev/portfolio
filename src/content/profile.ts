export const profile = {
  name: "Dish Khant",
  role: "Full stack developer",
  place: "Rajkot, Gujarat, India",
  email: "dish.khant.dev@gmail.com",
  github: "https://github.com/dishkhant-dev",
  linkedin: "https://www.linkedin.com/in/dish-khant-92558634b/",
};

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
    from: "February 2025",
    text: "I build and maintain web applications, from the screens people use to the APIs behind them.",
    tools: ["Next.js", "Express.js", "TypeScript", "Zustand", "Tailwind CSS"],
  },
  {
    role: "React Developer",
    company: "Cipher Craft",
    url: "https://ciphercraft.co",
    from: "July 2024",
    to: "December 2024",
    text: "I built and maintained responsive web apps and dashboards. I added charts of live data, helped make the apps faster, and worked with the team to migrate parts of the projects.",
    tools: ["React", "TypeScript", "Redux Toolkit", "Tailwind CSS"],
  },
];

export type Study = { title: string; place: string; years: string };

/** Newest first. While this is empty, the page shows a reminder instead. */
export const education: Study[] = [];

/** `projects` is how many of the 13 projects in COUNTED use it. Counted from their code on 25 December 2026. */
export const skillGroups: { name: string; skills: { name: string; projects: number }[] }[] = [
  {
    name: "What people see",
    skills: [
      { name: "React", projects: 13 },
      { name: "Next.js", projects: 12 },
      { name: "TypeScript", projects: 13 },
      { name: "Tailwind CSS", projects: 12 },
    ],
  },
  {
    name: "What runs behind it",
    skills: [
      { name: "Sign-in and sessions", projects: 7 },
      { name: "MongoDB", projects: 5 },
      { name: "SQL databases", projects: 4 },
      { name: "Express and Socket.IO", projects: 1 },
    ],
  },
];

export const COUNTED = 13;

export const alsoUsed = [
  "Node.js",
  "REST APIs",
  "Redux Toolkit",
  "Zustand",
  "Playwright",
  "Vitest",
  "Cloudinary",
  "Razorpay",
  "Git and GitHub",
  "Vercel",
  "Postman",
  "Linux",
];
