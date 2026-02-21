"use client"

import { useRef } from "react"
import { useInView } from "@/hooks/use-in-view"
import { ExternalLink, Briefcase } from "lucide-react"

const experiences = [
  {
    period: "February 2025 - Present",
    role: "Full Stack Developer",
    company: "Digieagle Inc",
    companyUrl: "https://digieagleinc.com",
    description:
      "I am currently working as a Full Stack Developer at Digieagle Inc, where I am responsible for developing and maintaining web applications.",
    technologies: ["Next.js", "Express.js", "TypeScript", "Zustand", "Tailwind CSS"],
    highlight: true,
  },
  {
    period: "July 2024 - December 2024",
    role: "Frontend Developer",
    company: "Cipher Craft™ Pvt. Ltd.",
    companyUrl: "https://ciphercraft.co",
    description:
      "Contributed to building and maintaining responsive web applications and dashboard interfaces using React.js. Integrated real-time data visualization features and assisted in enhancing application performance. Collaborated with the development team to migrate parts of the projects.",
    technologies: ["Next.js", "React.js", "TypeScript", "Redux Toolkit", "Tailwind CSS"],
    highlight: false,
  },
]

export function ExperienceSection() {
  const ref = useRef<HTMLElement>(null)
  const isInView = useInView(ref, { threshold: 0.08 })

  return (
    <section
      id="experience"
      ref={ref}
      className="relative px-6 py-28 md:py-36 section-divider overflow-hidden"
    >
      <div className="absolute inset-0 bg-secondary/20" />
      <div className="grid-pattern absolute inset-0 opacity-30" />

      <div className="relative mx-auto max-w-4xl">
        {/* Section Header */}
        <div
          className={`mb-16 text-center transition-all duration-700 ${
            isInView ? "opacity-100 translate-y-0" : "opacity-0 translate-y-8"
          }`}
        >
          <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-border/50 bg-card/50 px-4 py-1.5 font-mono text-xs text-primary backdrop-blur-sm">
            <span className="h-1.5 w-1.5 rounded-full bg-primary" />
            Experience
          </div>
          <h2 className="mb-4 text-3xl font-bold text-foreground md:text-5xl text-balance">
            {"Where I've"} <span className="gradient-text">Worked</span>
          </h2>
          <p className="mx-auto max-w-lg text-muted-foreground leading-relaxed">
            A timeline of my professional journey building software.
          </p>
        </div>

        {/* Timeline */}
        <div className="relative">
          {/* Timeline line with gradient */}
          <div className="absolute left-6 top-0 h-full w-px bg-gradient-to-b from-primary/50 via-border to-border md:left-8" />

          <div className="space-y-8">
            {experiences.map((exp, index) => (
              <div
                key={exp.company}
                className={`group relative pl-16 md:pl-20 transition-all duration-700 ${
                  isInView ? "opacity-100 translate-y-0" : "opacity-0 translate-y-8"
                }`}
                style={{ transitionDelay: `${index * 150}ms` }}
              >
                {/* Timeline node */}
                <div className="absolute left-4 top-6 md:left-6">
                  <div className={`relative flex h-5 w-5 items-center justify-center rounded-full border-2 transition-all duration-500 ${
                    exp.highlight
                      ? "border-primary bg-primary/20 shadow-[0_0_12px_hsl(166_76%_52%/0.3)]"
                      : "border-border bg-background group-hover:border-primary group-hover:bg-primary/10"
                  }`}>
                    <div className={`h-1.5 w-1.5 rounded-full transition-all duration-500 ${
                      exp.highlight ? "bg-primary" : "bg-muted-foreground group-hover:bg-primary"
                    }`} />
                  </div>
                </div>

                {/* Card */}
                <div className={`hover-card overflow-hidden rounded-xl border bg-card transition-all duration-300 ${
                  exp.highlight ? "border-primary/20 glow-border" : "border-border"
                }`}>
                  {/* Current badge for active role */}
                  {exp.highlight && (
                    <div className="flex items-center gap-2 border-b border-border px-6 py-2 bg-primary/5">
                      <Briefcase size={12} className="text-primary" />
                      <span className="font-mono text-[10px] uppercase tracking-wider text-primary">Current Position</span>
                    </div>
                  )}

                  <div className="p-6">
                    <div className="mb-3 font-mono text-xs text-muted-foreground">
                      {exp.period}
                    </div>
                    <h3 className="mb-1 text-lg font-bold text-foreground transition-colors duration-300 group-hover:text-primary">
                      {exp.role}
                    </h3>
                    <a
                      href={exp.companyUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="link-underline mb-4 inline-flex items-center gap-1.5 font-mono text-sm text-primary transition-colors hover:text-primary/80"
                    >
                      @ {exp.company}
                      <ExternalLink size={11} />
                    </a>
                    <p className="mb-5 text-sm leading-relaxed text-muted-foreground">
                      {exp.description}
                    </p>
                    <div className="flex flex-wrap gap-2">
                      {exp.technologies.map((tech) => (
                        <span
                          key={tech}
                          className="rounded-full border border-primary/15 bg-primary/5 px-3 py-1 font-mono text-[11px] text-primary/80 transition-all duration-300 hover:bg-primary/10 hover:border-primary/30"
                        >
                          {tech}
                        </span>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  )
}
