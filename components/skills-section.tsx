"use client"

import { useRef } from "react"
import { useInView } from "@/hooks/use-in-view"
import { Monitor, Server, Wrench } from "lucide-react"

const skillCategories = [
  {
    title: "Frontend",
    icon: Monitor,
    comment: "// building modern interfaces",
    skills: [
      { name: "Next.js", level: 88 },
      { name: "React.js", level: 90 },
      { name: "TypeScript", level: 82 },
      { name: "Tailwind CSS", level: 90 },
      { name: "Redux Toolkit", level: 80 },
      { name: "HTML/CSS", level: 92 },
    ],
  },
  {
    title: "Backend",
    icon: Server,
    comment: "// APIs & server logic",
    skills: [
      { name: "Express.js", level: 80 },
      { name: "Node.js", level: 82 },
      { name: "MongoDB", level: 80 },
      { name: "REST API Development", level: 85 },
      { name: "Authentication (JWT)", level: 78 },
      { name: "Mongoose", level: 80 },
    ],
  },
  {
    title: "Tools & Workflow",
    icon: Wrench,
    comment: "// development & deployment",
    skills: [
      { name: "Git & GitHub", level: 90 },
      { name: "Vercel", level: 88 },
      { name: "Postman", level: 85 },
      { name: "Linux Basics", level: 75 },
      { name: "Deployment & Hosting", level: 82 },
      { name: "VS Code", level: 95 },
    ],
  },
];

const techStack = [
  "Next.js",
  "React.js",
  "Express.js",
  "Node.js",
  "MongoDB",
  "TypeScript",
  "JavaScript",
  "Tailwind CSS",
  "Zustand",
  "Redux",
  "REST APIs",
  "Git",
  "GitHub",
  "Vercel",
  "Postman",
];

export function SkillsSection() {
  const ref = useRef<HTMLElement>(null)
  const isInView = useInView(ref, { threshold: 0.08 })

  return (
    <section id="skills" ref={ref} className="relative px-6 py-28 md:py-36 section-divider overflow-hidden">
      {/* Background */}
      <div className="absolute inset-0 bg-secondary/20" />
      <div className="dot-pattern absolute inset-0 opacity-30" />

      <div className="relative mx-auto max-w-6xl">
        {/* Section Header */}
        <div
          className={`mb-16 text-center transition-all duration-700 ${isInView ? "opacity-100 translate-y-0" : "opacity-0 translate-y-8"
            }`}
        >
          <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-border/50 bg-card/50 px-4 py-1.5 font-mono text-xs text-primary backdrop-blur-sm">
            <span className="h-1.5 w-1.5 rounded-full bg-primary" />
            Skills & Technologies
          </div>
          <h2 className="mb-4 text-3xl font-bold text-foreground md:text-5xl text-balance">
            My Technical <span className="gradient-text">Toolkit</span>
          </h2>
          <p className="mx-auto max-w-lg text-muted-foreground leading-relaxed">
            Technologies and tools I use to bring products to life. Always learning, always evolving.
          </p>
        </div>

        {/* Skill Categories */}
        <div className="mb-20 grid gap-6 md:grid-cols-3">
          {skillCategories.map((category, catIndex) => {
            const CategoryIcon = category.icon
            return (
              <div
                key={category.title}
                className={`hover-card group rounded-xl border border-border bg-card overflow-hidden transition-all duration-700 ${isInView ? "opacity-100 translate-y-0" : "opacity-0 translate-y-12"
                  }`}
                style={{ transitionDelay: `${catIndex * 150}ms` }}
              >
                {/* Card header */}
                <div className="flex items-center gap-3 border-b border-border px-6 py-4">
                  <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-primary/10 text-primary transition-all duration-300 group-hover:bg-primary/20 group-hover:shadow-[0_0_12px_hsl(166_76%_52%/0.15)]">
                    <CategoryIcon size={16} />
                  </div>
                  <div>
                    <h3 className="font-semibold text-foreground">{category.title}</h3>
                    <span className="font-mono text-[10px] text-muted-foreground">{category.comment}</span>
                  </div>
                </div>

                {/* Skills */}
                <div className="p-6">
                  <div className="space-y-5">
                    {category.skills.map((skill, skillIndex) => (
                      <div key={skill.name}>
                        <div className="mb-2 flex items-center justify-between">
                          <span className="font-mono text-sm text-foreground">{skill.name}</span>
                          <span
                            className={`font-mono text-xs text-primary transition-all duration-700 ${isInView ? "opacity-100" : "opacity-0"
                              }`}
                            style={{ transitionDelay: `${catIndex * 150 + skillIndex * 80 + 400}ms` }}
                          >
                            {skill.level}%
                          </span>
                        </div>
                        <div className="relative h-1.5 overflow-hidden rounded-full bg-muted">
                          <div
                            className="absolute inset-y-0 left-0 rounded-full bg-gradient-to-r from-primary/80 to-primary transition-all duration-1000 ease-out"
                            style={{
                              width: isInView ? `${skill.level}%` : "0%",
                              transitionDelay: `${catIndex * 150 + skillIndex * 80 + 300}ms`,
                              transformOrigin: "left",
                            }}
                          />
                          {/* Glow dot at the end of the bar */}
                          <div
                            className="absolute top-1/2 -translate-y-1/2 h-3 w-3 rounded-full bg-primary/40 blur-sm transition-all duration-1000 ease-out"
                            style={{
                              left: isInView ? `calc(${skill.level}% - 6px)` : "0%",
                              opacity: isInView ? 1 : 0,
                              transitionDelay: `${catIndex * 150 + skillIndex * 80 + 300}ms`,
                            }}
                          />
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )
          })}
        </div>

        {/* Scrolling Tech Banner */}
        <div
          className={`transition-all duration-700 delay-500 ${isInView ? "opacity-100 translate-y-0" : "opacity-0 translate-y-8"
            }`}
        >
          <div className="relative overflow-hidden rounded-xl border border-border bg-card py-5">
            {/* Left/right fade masks */}
            <div className="pointer-events-none absolute inset-y-0 left-0 z-10 w-20 bg-gradient-to-r from-card to-transparent" />
            <div className="pointer-events-none absolute inset-y-0 right-0 z-10 w-20 bg-gradient-to-l from-card to-transparent" />

            <div className="flex animate-marquee gap-12 whitespace-nowrap">
              {[...techStack, ...techStack].map((tech, i) => (
                <span
                  key={`${tech}-${i}`}
                  className="font-mono text-sm text-muted-foreground transition-colors duration-300 hover:text-primary"
                >
                  <span className="text-primary/30">{"<"}</span>
                  {tech}
                  <span className="text-primary/30">{" />"}</span>
                </span>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
