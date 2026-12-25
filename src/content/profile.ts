export const profile = {
  name: "Dish Khant",
  roles: ["Full stack developer", "MERN stack developer", "Next.js developer"],
  place: "Rajkot, Gujarat, India",
  email: "dish.khant.dev@gmail.com",
  github: "https://github.com/dishkhant-dev",
  linkedin: "https://www.linkedin.com/in/dish-khant-92558634b/",
  /** The small text on the processor. */
  etched: ["Full Stack Developer", "Next.js  React  Node.js  MongoDB", "Rajkot, India"],
  available: "Available for freelance work",
  reply: "I reply within 24 hours.",
  intro:
    "I build fast web apps with Next.js, React, Express.js, Node.js and MongoDB. I care that they scale, that everyone can use them, and that they are well made.",
  about: [
    "I got into development because I wanted to know how websites work. I learn by building projects, solving practical problems and improving my code each time.",
    "Many of my own projects start with something I need: free reviews of my chess games, a music player without ads, one place for my friends to follow IPOs.",
    "Now I’m growing as a MERN stack developer, exploring new technologies and making clean, easy-to-use apps.",
  ],
};

export const stats = [
  { value: 2, after: "+", label: "years coding" },
  { value: 13, after: "+", label: "projects built" },
  { value: "Daily", label: "learning and improving" },
  { value: "∞", label: "curiosity" },
];

export const strengths = [
  {
    title: "Front end",
    text: "Responsive, modern interfaces with Next.js, React and Tailwind CSS.",
  },
  {
    title: "Back end",
    text: "REST APIs that scale, with Express.js, Node.js and MongoDB.",
  },
  {
    title: "Design to code",
    text: "Designs turned into clean, friendly pages that everyone can use.",
  },
  {
    title: "Speed",
    text: "Fast loading and smooth use, with server rendering and static pages.",
  },
];

/** `level` is my own rating out of 100. */
export const skillGroups = [
  {
    name: "Front end",
    skills: [
      { name: "HTML and CSS", level: 92 },
      { name: "React", level: 90 },
      { name: "Tailwind CSS", level: 90 },
      { name: "Next.js", level: 88 },
      { name: "TypeScript", level: 82 },
      { name: "Redux Toolkit", level: 80 },
    ],
  },
  {
    name: "Back end",
    skills: [
      { name: "REST APIs", level: 85 },
      { name: "Node.js", level: 82 },
      { name: "Express.js", level: 80 },
      { name: "MongoDB", level: 80 },
      { name: "Mongoose", level: 80 },
      { name: "JWT sign-in", level: 78 },
    ],
  },
  {
    name: "Tools",
    skills: [
      { name: "VS Code", level: 95 },
      { name: "Git and GitHub", level: 90 },
      { name: "Vercel", level: 88 },
      { name: "Postman", level: 85 },
      { name: "Deployment", level: 82 },
      { name: "Linux", level: 75 },
    ],
  },
];

export const ribbon = [
  "Next.js",
  "React",
  "Express.js",
  "Node.js",
  "MongoDB",
  "TypeScript",
  "JavaScript",
  "Tailwind CSS",
  "Zustand",
  "Redux",
  "REST APIs",
  "Socket.IO",
  "SQLite",
  "Drizzle",
  "Prisma",
  "Playwright",
  "Vitest",
  "Git",
  "GitHub",
  "Vercel",
  "Postman",
];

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
    text: "I develop and maintain web applications, from the screens people use to the APIs behind them.",
    tools: ["Next.js", "Express.js", "TypeScript", "Zustand", "Tailwind CSS"],
  },
  {
    role: "React Developer",
    company: "Cipher Craft Pvt. Ltd.",
    url: "https://ciphercraft.co",
    from: "July 2024",
    to: "December 2024",
    text: "I helped build and maintain responsive web apps and dashboards in React. I added charts of real-time data, helped make the apps faster, and worked with the team to migrate parts of the projects.",
    tools: ["React", "TypeScript", "Redux Toolkit", "Tailwind CSS"],
  },
];

export type Study = { title: string; place: string; years: string };

/** Newest first. While this is empty, the page says that details are coming. */
export const education: Study[] = [];
