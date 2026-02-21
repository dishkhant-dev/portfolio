"use client"

import { useRef, useState } from "react"
import { useInView } from "@/hooks/use-in-view"
import {
  ExternalLink,
  Github,
  Star,
  GitFork,
  ArrowUpRight,
  Folder,
  Monitor,
  Smartphone,
  Globe,
} from "lucide-react"

const featuredProjects = [
  // {
  //  title: "CloudSync Dashboard",
  //  subtitle: "Real-time Cloud Monitoring",
  //  description:
  //    "A real-time cloud infrastructure monitoring dashboard with live metrics, automated alerting, and team collaboration features. Built for scale with server-side rendering and optimistic UI updates.",
  //   techStack: ["Next.js", "TypeScript", "MongoDB", "Socket.io", "Tailwind"],
  //   github: "https://github.com",
  //   live: "https://example.com",
  //   stars: 128,
  //   forks: 34,
  //   accent: "from-teal-500/10 via-teal-500/5 to-transparent",
  //   icon: Monitor,
  //   mockupBg: "from-teal-500/5 to-teal-900/10",
  // },
  //{
    //title: "DevFlow",
    //subtitle: "Developer Productivity Platform",
    //description: "A developer productivity platform combining project management, code snippets, and documentation. Features real-time collaboration, markdown support, and GitHub integration.",
    //techStack: ["React", "Node.js", "Express", "MongoDB", "Redux"],
    //github: "https://github.com",
    //live: "https://example.com",
    //stars: 96,
    //forks: 21,
    //accent: "from-blue-500/10 via-blue-500/5 to-transparent",
   // icon: Globe,
    //mockupBg: "from-blue-500/5 to-blue-900/10",
  //},
 // {
  //  title: "ShopStack",
 //   subtitle: "Full-Featured E-Commerce",
  //  description: "Full-featured e-commerce platform with advanced product filtering, cart management, Stripe payments, and an admin dashboard. Optimized for performance and SEO.",
   // techStack: ["Next.js", "Prisma", "PostgreSQL", "Stripe", "Tailwind"],
    //github: "https://github.com",
    //live: "https://example.com",
    //stars: 74,
    //forks: 18,
    //accent: "from-amber-500/10 via-amber-500/5 to-transparent",
    //icon: Smartphone,
    //mockupBg: "from-amber-500/5 to-amber-900/10",
  //},
]

const otherProjects = [
  //{
    //title: "CLI Task Manager",
    //description: "A beautiful CLI tool for managing tasks and todos right from your terminal.",
    //techStack: ["Node.js", "Chalk", "Inquirer"],
    //github: "https://github.com",
  //},
  //{
    //title: "React Component Library",
    //description: "A collection of reusable, accessible UI components with Storybook documentation.",
    //techStack: ["React", "TypeScript", "Storybook"],
    //github: "https://github.com",
    //live: "https://example.com",
  //},
  //{
    //title: "AI Chat Interface",
    //description: "Real-time AI chat application with streaming responses and conversation history.",
    //techStack: ["Next.js", "OpenAI", "Vercel AI SDK"],
    //github: "https://github.com",
    //live: "https://example.com",
  //},
  //{
    //title: "Portfolio CMS",
    //description: "Headless CMS for managing portfolio content with a clean admin interface.",
    //techStack: ["Express", "MongoDB", "React"],
    //github: "https://github.com",
  //},
  //{
    //title: "Weather Dashboard",
    //description: "Beautiful weather dashboard with location-based forecasts and interactive maps.",
    //techStack: ["React", "OpenWeather API", "Chart.js"],
    //github: "https://github.com",
    //live: "https://example.com",
  //},
  //{
    //title: "URL Shortener",
    //description: "Fast URL shortener with analytics, QR codes, and custom short links.",
    //techStack: ["Node.js", "MongoDB", "Redis"],
    //github: "https://github.com",
    //live: "https://example.com",
  //},
]

function ProjectMockup({ project }: { project: typeof featuredProjects[0] }) {
  const ProjectIcon = project.icon
  return (
    <div className={`relative h-full min-h-[280px] overflow-hidden bg-gradient-to-br ${project.mockupBg}`}>
      <div className="grid-pattern absolute inset-0 opacity-20" />

      {/* Browser mockup frame */}
      <div className="absolute inset-4 flex flex-col overflow-hidden rounded-lg border border-border/30 bg-background/60 backdrop-blur-sm">
        {/* Browser toolbar */}
        <div className="flex items-center gap-2 border-b border-border/30 px-3 py-2">
          <div className="flex gap-1.5">
            <div className="h-2 w-2 rounded-full bg-destructive/40" />
            <div className="h-2 w-2 rounded-full bg-amber-500/40" />
            <div className="h-2 w-2 rounded-full bg-primary/40" />
          </div>
          <div className="flex-1 rounded-md bg-muted/50 px-3 py-0.5">
            <span className="font-mono text-[9px] text-muted-foreground">{project.live}</span>
          </div>
        </div>

        {/* Mockup content */}
        <div className="flex flex-1 items-center justify-center p-6">
          <div className="text-center">
            <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-xl bg-primary/10 text-primary">
              <ProjectIcon size={24} />
            </div>
            <div className="font-mono text-xs text-muted-foreground">{project.title}</div>
            <div className="mt-2 flex justify-center gap-1">
              {[1, 2, 3].map((i) => (
                <div key={i} className="h-1 w-6 rounded-full bg-muted" />
              ))}
            </div>
            <div className="mt-3 grid grid-cols-3 gap-1.5">
              {[1, 2, 3, 4, 5, 6].map((i) => (
                <div key={i} className="h-6 rounded bg-muted/60" />
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

export function ProjectsSection() {
  const ref = useRef<HTMLElement>(null)
  const isInView = useInView(ref, { threshold: 0.03 })
  const [hoveredProject, setHoveredProject] = useState<number | null>(null)

  return (
    <section id="projects" ref={ref} className="relative px-6 py-28 md:py-36 section-divider">
      <div className="mx-auto max-w-6xl">
        {/* Section Header */}
        <div
          className={`mb-16 text-center transition-all duration-700 ${isInView ? "opacity-100 translate-y-0" : "opacity-0 translate-y-8"
            }`}
        >
          <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-border/50 bg-card/50 px-4 py-1.5 font-mono text-xs text-primary backdrop-blur-sm">
            <span className="h-1.5 w-1.5 rounded-full bg-primary" />
            Selected Projects
          </div>
          <h2 className="mb-4 text-3xl font-bold text-foreground md:text-5xl text-balance">
            {"Things I've"} <span className="gradient-text">Built</span>
          </h2>
          <p className="mx-auto max-w-lg text-muted-foreground leading-relaxed">
            A selection of projects that showcase my skills and passion for building great software.
          </p>
        </div>

        {/* Featured Projects */}
        <div className="mb-24 space-y-8">
          {featuredProjects.map((project, index) => (
            <div
              key={project.title}
              className={`group relative overflow-hidden rounded-2xl border border-border bg-card transition-all duration-700 ${isInView ? "opacity-100 translate-y-0" : "opacity-0 translate-y-16"
                }`}
              style={{ transitionDelay: `${index * 150}ms` }}
              onMouseEnter={() => setHoveredProject(index)}
              onMouseLeave={() => setHoveredProject(null)}
            >
              {/* Hover accent gradient */}
              <div className={`absolute inset-0 bg-gradient-to-r ${project.accent} opacity-0 transition-opacity duration-500 group-hover:opacity-100`} />

              <div className={`relative grid lg:grid-cols-2 ${index % 2 === 1 ? "lg:grid-flow-dense" : ""}`}>
                {/* Project Image/Mockup */}
                <div
                  className={`relative overflow-hidden ${index % 2 === 1 ? "lg:col-start-2" : ""}`}
                >
                  <div className={`transition-transform duration-700 ${hoveredProject === index ? "scale-105" : "scale-100"}`}>
                    <ProjectMockup project={project} />
                  </div>

                  {/* Overlay on hover */}
                  <div className="absolute inset-0 flex items-center justify-center bg-background/60 opacity-0 backdrop-blur-sm transition-opacity duration-300 group-hover:opacity-100">
                    <div className="flex gap-4">
                      <a
                        href={project.github}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="flex h-12 w-12 items-center justify-center rounded-full border border-border bg-card text-foreground transition-all duration-300 hover:border-primary/50 hover:text-primary hover:shadow-[0_0_15px_hsl(166_76%_52%/0.15)]"
                        aria-label={`View ${project.title} on GitHub`}
                      >
                        <Github size={20} />
                      </a>
                      <a
                        href={project.live}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="flex h-12 w-12 items-center justify-center rounded-full bg-primary text-primary-foreground transition-all duration-300 hover:shadow-[0_0_20px_hsl(166_76%_52%/0.3)]"
                        aria-label={`View ${project.title} live demo`}
                      >
                        <ExternalLink size={20} />
                      </a>
                    </div>
                  </div>
                </div>

                {/* Project Info */}
                <div className="relative flex flex-col justify-center p-8 lg:p-12">
                  <div className="mb-2 flex items-center gap-3">
                    <span className="rounded-full bg-primary/10 px-3 py-1 font-mono text-[10px] uppercase tracking-wider text-primary">
                      Featured
                    </span>
                    <div className="flex items-center gap-3">
                      <span className="flex items-center gap-1 font-mono text-xs text-muted-foreground">
                        <Star size={12} className="text-primary/60" />
                        {project.stars}
                      </span>
                      <span className="flex items-center gap-1 font-mono text-xs text-muted-foreground">
                        <GitFork size={12} className="text-primary/60" />
                        {project.forks}
                      </span>
                    </div>
                  </div>

                  <h3 className="mb-1 text-2xl font-bold text-foreground transition-colors duration-300 group-hover:text-primary md:text-3xl">
                    {project.title}
                  </h3>
                  <p className="mb-4 font-mono text-xs text-muted-foreground">
                    {project.subtitle}
                  </p>
                  <p className="mb-6 leading-relaxed text-muted-foreground">
                    {project.description}
                  </p>

                  <div className="mb-6 flex flex-wrap gap-2">
                    {project.techStack.map((tech) => (
                      <span
                        key={tech}
                        className="rounded-full border border-border bg-muted/50 px-3 py-1 font-mono text-[11px] text-muted-foreground transition-all duration-300 hover:border-primary/30 hover:text-primary"
                      >
                        {tech}
                      </span>
                    ))}
                  </div>

                  <div className="flex items-center gap-4">
                    <a
                      href={project.live}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="group/link link-underline inline-flex items-center gap-1.5 font-mono text-sm text-primary transition-all duration-300"
                    >
                      View Live
                      <ArrowUpRight size={14} className="transition-transform duration-300 group-hover/link:-translate-y-0.5 group-hover/link:translate-x-0.5" />
                    </a>
                    <a
                      href={project.github}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="group/link link-underline inline-flex items-center gap-1.5 font-mono text-sm text-muted-foreground transition-colors duration-300 hover:text-foreground"
                    >
                      Source Code
                      <Github size={14} />
                    </a>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Other Projects */}
        <div
          className={`transition-all duration-700 delay-300 ${isInView ? "opacity-100 translate-y-0" : "opacity-0 translate-y-8"
            }`}
        >
          <div className="mb-10 text-center">
            <h3 className="mb-2 text-xl font-bold text-foreground">Other Noteworthy Projects</h3>
            <p className="font-mono text-xs text-muted-foreground">Side projects and experiments</p>
          </div>

          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {otherProjects.map((project, index) => (
              <div
                key={project.title}
                className={`hover-card group flex flex-col rounded-xl border border-border bg-card p-6 transition-all duration-700 ${isInView ? "opacity-100 translate-y-0" : "opacity-0 translate-y-8"
                  }`}
                style={{ transitionDelay: `${500 + index * 80}ms` }}
              >
                <div className="mb-5 flex items-center justify-between">
                  <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10 text-primary transition-all duration-300 group-hover:bg-primary/20 group-hover:shadow-[0_0_10px_hsl(166_76%_52%/0.1)]">
                    <Folder size={20} />
                  </div>
                  <div className="flex items-center gap-3">
                    <a
                      href={project.github}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-muted-foreground transition-all duration-300 hover:text-foreground hover:scale-110"
                      aria-label={`View ${project.title} on GitHub`}
                    >
                      <Github size={18} />
                    </a>
                    {"live" in project && project.live && (
                      <a
                        href={project.live}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-muted-foreground transition-all duration-300 hover:text-primary hover:scale-110"
                        aria-label={`View ${project.title} live demo`}
                      >
                        <ExternalLink size={18} />
                      </a>
                    )}
                  </div>
                </div>

                <h4 className="mb-2 font-semibold text-foreground transition-colors duration-300 group-hover:text-primary">
                  {project.title}
                </h4>
                <p className="mb-6 flex-1 text-sm leading-relaxed text-muted-foreground">
                  {project.description}
                </p>

                <div className="flex flex-wrap gap-2">
                  {project.techStack.map((tech) => (
                    <span
                      key={tech}
                      className="font-mono text-[11px] text-muted-foreground/70"
                    >
                      {tech}
                    </span>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  )
}
