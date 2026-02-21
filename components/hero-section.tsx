"use client"

import React from "react"

import { useEffect, useState, useCallback } from "react"
import { Github, Linkedin, ArrowDown, Mail, Sparkles } from "lucide-react"

const roles = [
  "Full Stack Developer",
  "Next.js Developer",
  "MERN Stack Developer",
]

function FloatingParticle({ delay, x, y, size }: { delay: number; x: number; y: number; size: number }) {
  return (
    <div
      className="absolute rounded-full bg-primary/20 animate-float"
      style={{
        animationDelay: `${delay}s`,
        left: `${x}%`,
        top: `${y}%`,
        width: `${size}px`,
        height: `${size}px`,
        filter: `blur(${size > 4 ? 1 : 0}px)`,
      }}
    />
  )
}

export function HeroSection() {
  const [roleIndex, setRoleIndex] = useState(0)
  const [displayText, setDisplayText] = useState("")
  const [isDeleting, setIsDeleting] = useState(false)
  const [mousePos, setMousePos] = useState({ x: 0, y: 0 })

  useEffect(() => {
    const currentRole = roles[roleIndex]
    let timeout: NodeJS.Timeout

    if (!isDeleting) {
      if (displayText.length < currentRole.length) {
        timeout = setTimeout(() => {
          setDisplayText(currentRole.slice(0, displayText.length + 1))
        }, 70)
      } else {
        timeout = setTimeout(() => setIsDeleting(true), 2200)
      }
    } else {
      if (displayText.length > 0) {
        timeout = setTimeout(() => {
          setDisplayText(currentRole.slice(0, displayText.length - 1))
        }, 35)
      } else {
        setIsDeleting(false)
        setRoleIndex((prev) => (prev + 1) % roles.length)
      }
    }

    return () => clearTimeout(timeout)
  }, [displayText, isDeleting, roleIndex])

  const handleMouseMove = useCallback((e: React.MouseEvent) => {
    const rect = e.currentTarget.getBoundingClientRect()
    setMousePos({
      x: ((e.clientX - rect.left) / rect.width - 0.5) * 20,
      y: ((e.clientY - rect.top) / rect.height - 0.5) * 20,
    })
  }, [])

  return (
    <section
      className="relative flex min-h-screen items-center justify-center overflow-hidden px-6"
      onMouseMove={handleMouseMove}
    >
      {/* Layered Backgrounds */}
      <div className="grid-pattern absolute inset-0" />
      <div className="dot-pattern absolute inset-0 opacity-40" />

      {/* Animated blobs */}
      <div
        className="absolute animate-morph opacity-30"
        style={{
          width: "500px",
          height: "500px",
          background: "radial-gradient(circle, hsl(166 76% 52% / 0.08), transparent 70%)",
          left: "15%",
          top: "20%",
          transform: `translate(${mousePos.x * 0.5}px, ${mousePos.y * 0.5}px)`,
          transition: "transform 0.3s ease-out",
        }}
      />
      <div
        className="absolute animate-morph opacity-20"
        style={{
          width: "400px",
          height: "400px",
          background: "radial-gradient(circle, hsl(166 76% 52% / 0.06), transparent 70%)",
          right: "10%",
          bottom: "15%",
          animationDelay: "-4s",
          transform: `translate(${mousePos.x * -0.3}px, ${mousePos.y * -0.3}px)`,
          transition: "transform 0.3s ease-out",
        }}
      />

      {/* Floating particles */}
      <FloatingParticle delay={0} x={10} y={20} size={3} />
      <FloatingParticle delay={1.5} x={85} y={15} size={4} />
      <FloatingParticle delay={0.8} x={70} y={70} size={2} />
      <FloatingParticle delay={2.2} x={25} y={75} size={5} />
      <FloatingParticle delay={3} x={55} y={10} size={3} />
      <FloatingParticle delay={1} x={90} y={55} size={2} />
      <FloatingParticle delay={2.5} x={40} y={85} size={4} />

      {/* Decorative side lines */}
      <div className="absolute left-8 top-1/3 hidden h-32 w-px bg-gradient-to-b from-transparent via-primary/20 to-transparent lg:block" />
      <div className="absolute right-8 bottom-1/3 hidden h-32 w-px bg-gradient-to-b from-transparent via-primary/20 to-transparent lg:block" />

      <div className="relative z-10 mx-auto max-w-5xl text-center">
        {/* Status badge */}
        <div
          className="animate-fade-in-up mb-8 inline-flex items-center gap-3 rounded-full border border-primary/20 bg-primary/5 px-5 py-2.5 backdrop-blur-sm"
          style={{ animationDelay: "0.1s", opacity: 0 }}
        >
          <span className="relative flex h-2 w-2">
            <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-primary opacity-75" />
            <span className="relative inline-flex h-2 w-2 rounded-full bg-primary" />
          </span>
          <span className="font-mono text-xs text-primary">
            Available for freelance work
          </span>
          <Sparkles size={12} className="text-primary/60" />
        </div>

        {/* Name with gradient */}
        <h1
          className="animate-fade-in-up mb-4 text-5xl font-bold tracking-tight text-foreground md:text-7xl lg:text-8xl"
          style={{ animationDelay: "0.25s", opacity: 0 }}
        >
          <span className="block text-balance">
            {"Hi, I'm"}
          </span>
          <span className="gradient-text block">Dish Khant</span>
        </h1>

        {/* Typed Role with terminal frame */}
        <div
          className="animate-fade-in-up mx-auto mb-8 inline-flex items-center gap-2 rounded-lg border border-border/50 bg-card/50 px-5 py-3 backdrop-blur-sm"
          style={{ animationDelay: "0.45s", opacity: 0 }}
        >
          <span className="font-mono text-sm text-primary/60">{"$"}</span>
          <span className="font-mono text-sm text-foreground md:text-base">
            {displayText}
          </span>
          <span className="inline-block h-5 w-[2px] animate-pulse bg-primary md:h-6" />
        </div>

        {/* Description */}
        <p
          className="animate-fade-in-up mx-auto mb-10 max-w-2xl text-base leading-relaxed text-muted-foreground md:text-lg"
          style={{ animationDelay: "0.6s", opacity: 0 }}
        >
          I craft high-performance web applications with{" "}
          <span className="text-foreground font-medium">Next.js</span>,{" "}
          <span className="text-foreground font-medium">React</span>,{" "}
          <span className="text-foreground font-medium">Express.js</span>,{" "}
          <span className="text-foreground font-medium">Node.js</span>, and{" "}
          <span className="text-foreground font-medium">MongoDB</span>.
          Focused on building scalable, accessible, and beautifully
          engineered digital experiences.
        </p>

        {/* CTAs */}
        <div
          className="animate-fade-in-up mb-14 flex flex-wrap items-center justify-center gap-4"
          style={{ animationDelay: "0.8s", opacity: 0 }}
        >
          <a
            href="#projects"
            className="group relative flex items-center gap-2 overflow-hidden rounded-full bg-primary px-7 py-3.5 font-mono text-sm font-semibold text-primary-foreground transition-all duration-300 hover:shadow-[0_0_30px_hsl(166_76%_52%/0.3)]"
          >
            <span className="absolute inset-0 bg-gradient-to-r from-transparent via-white/10 to-transparent translate-x-[-100%] group-hover:translate-x-[100%] transition-transform duration-700" />
            <span className="relative">View My Work</span>
            <ArrowDown
              size={16}
              className="relative transition-transform duration-300 group-hover:translate-y-1"
            />
          </a>
          <a
            href="#contact"
            className="btn-sweep flex items-center gap-2 rounded-full border border-border bg-card/50 px-7 py-3.5 font-mono text-sm font-semibold text-foreground backdrop-blur-sm transition-all duration-300 hover:border-primary/40 hover:text-primary"
          >
            <Mail size={16} />
            Get in Touch
          </a>
        </div>

        {/* Social Links */}
        <div
          className="animate-fade-in-up flex items-center justify-center gap-6"
          style={{ animationDelay: "1s", opacity: 0 }}
        >
          <span className="hidden font-mono text-[10px] uppercase tracking-[0.2em] text-muted-foreground sm:inline">
            Find me
          </span>
          <div className="hidden h-px w-8 bg-border sm:block" />
          {[
            { icon: Github, href: "https://github.com/dishkhant-dev", label: "GitHub" },
            { icon: Linkedin, href: "https://www.linkedin.com/in/dish-khant-92558634b/", label: "LinkedIn" },
          ].map(({ icon: Icon, href, label }) => (
            <a
              key={label}
              href={href}
              target="_blank"
              rel="noopener noreferrer"
              className="group relative flex h-10 w-10 items-center justify-center rounded-full border border-border/50 bg-card/30 text-muted-foreground backdrop-blur-sm transition-all duration-300 hover:border-primary/40 hover:text-primary hover:shadow-[0_0_15px_hsl(166_76%_52%/0.15)]"
              aria-label={label}
            >
              <Icon size={18} className="transition-transform duration-300 group-hover:scale-110" />
            </a>
          ))}
        </div>
      </div>

      {/* Scroll indicator */}
      <div className="absolute bottom-10 left-1/2 -translate-x-1/2">
        <a href="#about" className="group flex flex-col items-center gap-2" aria-label="Scroll to about">
          <span className="font-mono text-[10px] uppercase tracking-[0.2em] text-muted-foreground transition-colors duration-300 group-hover:text-primary">
            Scroll
          </span>
          <div className="flex h-8 w-5 items-start justify-center rounded-full border border-border/50 p-1 transition-border-color duration-300 group-hover:border-primary/40">
            <div className="h-1.5 w-1 animate-bounce rounded-full bg-primary/60" />
          </div>
        </a>
      </div>
    </section>
  )
}
