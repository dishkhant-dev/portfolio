"use client"

import { useRef } from "react"
import { useInView } from "@/hooks/use-in-view"
import { Code2, Palette, Database, Zap, Download, MapPin } from "lucide-react"

const highlights = [
  {
    icon: Code2,
    title: "Frontend Development",
    description:
      "Building responsive and modern interfaces using Next.js, React.js, and Tailwind CSS.",
    color: "from-teal-500/20 to-teal-500/0",
  },
  {
    icon: Database,
    title: "Backend Development",
    description:
      "Developing scalable REST APIs with Express.js, Node.js, and MongoDB for full-stack applications.",
    color: "from-blue-500/20 to-blue-500/0",
  },
  {
    icon: Palette,
    title: "Modern UI Implementation",
    description:
      "Transforming designs into clean, user-friendly, and accessible web experiences.",
    color: "from-pink-500/20 to-pink-500/0",
  },
  {
    icon: Zap,
    title: "Performance & Optimization",
    description:
      "Optimizing applications using SSR, SSG, and best practices for fast loading and smooth user experience.",
    color: "from-amber-500/20 to-amber-500/0",
  },
];

const stats = [
  { value: "2+", label: "Years Coding" },
  { value: "5+", label: "Projects Built" },
  { value: "Daily", label: "Learning & Improving" },
  { value: "∞", label: "Curiosity Level" },
];

export function AboutSection() {
  const ref = useRef<HTMLElement>(null)
  const isInView = useInView(ref, { threshold: 0.1 })

  return (
    <section id="about" ref={ref} className="relative px-6 py-28 md:py-36 section-divider">
      <div className="mx-auto max-w-6xl">
        {/* Section Header */}
        <div
          className={`mb-16 text-center transition-all duration-700 ${isInView ? "opacity-100 translate-y-0" : "opacity-0 translate-y-8"
            }`}
        >
          <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-border/50 bg-card/50 px-4 py-1.5 font-mono text-xs text-primary backdrop-blur-sm">
            <span className="h-1.5 w-1.5 rounded-full bg-primary" />
            About Me
          </div>
          <h2 className="text-3xl font-bold text-foreground md:text-5xl text-balance">
            Passionate about building things
            <br />
            <span className="gradient-text">that live on the internet</span>
          </h2>
        </div>

        {/* Main content grid */}
        <div className="grid gap-12 lg:grid-cols-5 lg:gap-16">
          {/* Left column: About text */}
          <div
            className={`lg:col-span-3 transition-all duration-700 delay-100 ${isInView ? "opacity-100 translate-x-0" : "opacity-0 -translate-x-8"
              }`}
          >
            <div className="space-y-5 text-muted-foreground leading-relaxed">
              <p className="text-base md:text-lg">
                {"I'm a passionate "}
                <span className="text-foreground font-medium">Full Stack Web Developer</span>
                {" focused on building modern and responsive web applications. My journey into development started with curiosity about how websites work, which quickly turned into a strong interest in creating real-world digital products."}
              </p>

              <p>
                {"I primarily work with "}
                <span className="text-foreground font-medium">Next.js</span>
                {" and "}
                <span className="text-foreground font-medium">React.js</span>
                {", and I am actively strengthening my backend skills using "}
                <span className="text-foreground font-medium">Node.js, Express.js, and MongoDB</span>
                {". I enjoy learning by building projects, solving practical problems, and continuously improving my coding practices."}
              </p>

              <p>
                {"Currently, I’m focused on growing as a "}
                <span className="text-foreground font-medium">MERN Stack Developer</span>
                {", exploring new technologies, and creating clean, user-friendly applications while expanding my real-world development experience."}
              </p>
            </div>

            {/* Quick info chips */}
            <div className="mt-8 flex flex-wrap gap-3">
              <span className="inline-flex items-center gap-2 rounded-full border border-border/50 bg-card/50 px-4 py-2 text-sm text-foreground">
                <MapPin size={14} className="text-primary" />
                Rajkot, Gujarat, India
              </span>
              <a
                href="/resume.pdf"
                className="btn-sweep inline-flex items-center gap-2 rounded-full border border-primary/30 bg-primary/5 px-4 py-2 text-sm text-primary transition-all duration-300 hover:bg-primary/10 hover:border-primary/50"
              >
                <Download size={14} />
                Download Resume
              </a>
            </div>

            {/* Stats row */}
            <div className="mt-10 grid grid-cols-4 gap-4">
              {stats.map((stat, i) => (
                <div
                  key={stat.label}
                  className={`text-center transition-all duration-700 ${isInView ? "opacity-100 translate-y-0" : "opacity-0 translate-y-4"
                    }`}
                  style={{ transitionDelay: `${300 + i * 100}ms` }}
                >
                  <div className="text-2xl font-bold text-foreground md:text-3xl">{stat.value}</div>
                  <div className="mt-1 font-mono text-[10px] uppercase tracking-wider text-muted-foreground">{stat.label}</div>
                </div>
              ))}
            </div>

            {/* Code block */}
            <div className="mt-10 overflow-hidden rounded-xl border border-border bg-card">
              {/* Terminal header */}
              <div className="flex items-center gap-2 border-b border-border px-4 py-3">
                <div className="h-2.5 w-2.5 rounded-full bg-destructive/50" />
                <div className="h-2.5 w-2.5 rounded-full bg-amber-500/50" />
                <div className="h-2.5 w-2.5 rounded-full bg-primary/50" />
                <span className="ml-2 font-mono text-[10px] text-muted-foreground">
                  developer.ts
                </span>
              </div>

              <div className="p-5 font-mono text-sm leading-7">
                <div>
                  <span className="text-primary/60">const </span>
                  <span className="text-foreground">developer</span>
                  <span className="text-muted-foreground">{": Developer"}</span>
                  <span className="text-primary/60">{" = {"}</span>
                </div>

                <div className="ml-4">
                  <span className="text-primary">name</span>
                  <span className="text-muted-foreground">{": "}</span>
                  <span className="text-teal-300">{'"Dish Khant"'}</span>,
                </div>

                <div className="ml-4">
                  <span className="text-primary">role</span>
                  <span className="text-muted-foreground">{": "}</span>
                  <span className="text-teal-300">
                    {'"MERN Stack & Next.js Developer"'}
                  </span>,
                </div>

                <div className="ml-4">
                  <span className="text-primary">techStack</span>
                  <span className="text-muted-foreground">{": "}</span>
                  <span className="text-teal-300">
                    {'["Next.js", "React.js", "Express.js", "Node.js", "MongoDB"]'}
                  </span>,
                </div>

                <div className="ml-4">
                  <span className="text-primary">speciality</span>
                  <span className="text-muted-foreground">{": "}</span>
                  <span className="text-teal-300">
                    {'"Full Stack Web Applications & Modern UI"'}
                  </span>,
                </div>

                <div className="ml-4">
                  <span className="text-primary">mindset</span>
                  <span className="text-muted-foreground">{": "}</span>
                  <span className="text-teal-300">
                    {'"Clean Code • Performance • Scalability"'}
                  </span>,
                </div>

                <div className="ml-4">
                  <span className="text-primary">coffee</span>
                  <span className="text-muted-foreground">{": "}</span>
                  <span className="text-amber-400">true</span>,
                </div>

                <div className="text-primary/60">{"};"}</div>
              </div>
            </div>
          </div>

          {/* Right column: Highlight cards */}
          <div className="lg:col-span-2 flex flex-col gap-4">
            {highlights.map((item, index) => (
              <div
                key={item.title}
                className={`hover-card group relative overflow-hidden rounded-xl border border-border bg-card p-6 transition-all duration-700 ${isInView ? "opacity-100 translate-x-0" : "opacity-0 translate-x-8"
                  }`}
                style={{ transitionDelay: `${200 + index * 120}ms` }}
              >
                {/* Gradient accent on hover */}
                <div className={`absolute inset-0 bg-gradient-to-br ${item.color} opacity-0 transition-opacity duration-500 group-hover:opacity-100`} />

                <div className="relative flex items-start gap-4">
                  <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-lg border border-primary/20 bg-primary/10 text-primary transition-all duration-300 group-hover:bg-primary/20 group-hover:border-primary/40 group-hover:shadow-[0_0_15px_hsl(166_76%_52%/0.15)]">
                    <item.icon size={20} />
                  </div>
                  <div>
                    <h3 className="mb-1.5 font-semibold text-foreground transition-colors duration-300 group-hover:text-primary">
                      {item.title}
                    </h3>
                    <p className="text-sm leading-relaxed text-muted-foreground">
                      {item.description}
                    </p>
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
