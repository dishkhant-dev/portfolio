"use client"

import { useState, useEffect, useCallback } from "react"
import { Menu, X, Terminal } from "lucide-react"

const navLinks = [
  { label: "About", href: "#about" },
  { label: "Skills", href: "#skills" },
  { label: "Projects", href: "#projects" },
  { label: "Experience", href: "#experience" },
  { label: "Contact", href: "#contact" },
]

export function Navigation() {
  const [isScrolled, setIsScrolled] = useState(false)
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)
  const [activeSection, setActiveSection] = useState("")
  const [scrollProgress, setScrollProgress] = useState(0)

  const handleScroll = useCallback(() => {
    setIsScrolled(window.scrollY > 50)

    // Scroll progress
    const totalHeight = document.documentElement.scrollHeight - window.innerHeight
    setScrollProgress(totalHeight > 0 ? (window.scrollY / totalHeight) * 100 : 0)

    // Active section detection
    const sections = navLinks.map((link) => link.href.replace("#", ""))
    for (const section of [...sections].reverse()) {
      const el = document.getElementById(section)
      if (el) {
        const rect = el.getBoundingClientRect()
        if (rect.top <= 150) {
          setActiveSection(section)
          break
        }
      }
    }
  }, [])

  useEffect(() => {
    window.addEventListener("scroll", handleScroll, { passive: true })
    return () => window.removeEventListener("scroll", handleScroll)
  }, [handleScroll])

  return (
    <>
      {/* Scroll progress bar */}
      <div className="fixed top-0 left-0 right-0 z-[60] h-[2px]">
        <div
          className="h-full bg-primary transition-[width] duration-150 ease-out"
          style={{ width: `${scrollProgress}%` }}
        />
      </div>

      <header
        className={`fixed top-[2px] left-0 right-0 z-50 transition-all duration-500 ${
          isScrolled
            ? "bg-background/70 backdrop-blur-2xl border-b border-border/50"
            : "bg-transparent"
        }`}
      >
        <nav className="mx-auto flex max-w-6xl items-center justify-between px-6 py-4">
          {/* Logo */}
          <a
            href="#"
            className="group flex items-center gap-2 font-mono text-lg font-bold text-primary transition-all duration-300 hover:text-primary/80"
          >
            <div className="flex h-8 w-8 items-center justify-center rounded-md border border-primary/30 bg-primary/10 transition-all duration-300 group-hover:bg-primary/20 group-hover:border-primary/50 group-hover:shadow-[0_0_15px_hsl(166_76%_52%/0.2)]">
              <Terminal size={14} />
            </div>
            <span className="hidden sm:inline">{"<AC />"}</span>
          </a>

          {/* Desktop Nav */}
          <ul className="hidden items-center gap-1 rounded-full border border-border/50 bg-card/50 px-2 py-1.5 backdrop-blur-xl md:flex">
            {navLinks.map((link) => {
              const isActive = activeSection === link.href.replace("#", "")
              return (
                <li key={link.href}>
                  <a
                    href={link.href}
                    className={`relative rounded-full px-4 py-1.5 font-mono text-xs transition-all duration-300 ${
                      isActive
                        ? "text-primary-foreground"
                        : "text-muted-foreground hover:text-foreground"
                    }`}
                  >
                    {isActive && (
                      <span className="absolute inset-0 rounded-full bg-primary transition-all duration-300" />
                    )}
                    <span className="relative z-10">{link.label}</span>
                  </a>
                </li>
              )
            })}
          </ul>

          <a
            href="/resume.pdf"
            className="btn-sweep hidden rounded-full border border-primary/30 bg-primary/5 px-5 py-2 font-mono text-xs text-primary transition-all duration-300 hover:border-primary/60 hover:bg-primary/10 hover:shadow-[0_0_20px_hsl(166_76%_52%/0.15)] md:block"
          >
            Resume
          </a>

          {/* Mobile Menu Button */}
          <button
            type="button"
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="relative flex h-10 w-10 items-center justify-center rounded-lg border border-border/50 bg-card/50 text-foreground backdrop-blur-xl transition-all duration-300 hover:border-primary/30 md:hidden"
            aria-label={mobileMenuOpen ? "Close menu" : "Open menu"}
          >
            <span className={`absolute transition-all duration-300 ${mobileMenuOpen ? "rotate-0 opacity-100" : "rotate-90 opacity-0"}`}>
              <X size={18} />
            </span>
            <span className={`absolute transition-all duration-300 ${mobileMenuOpen ? "-rotate-90 opacity-0" : "rotate-0 opacity-100"}`}>
              <Menu size={18} />
            </span>
          </button>
        </nav>

        {/* Mobile Menu */}
        <div
          className={`overflow-hidden border-b border-border/50 bg-background/95 backdrop-blur-2xl transition-all duration-500 ease-in-out md:hidden ${
            mobileMenuOpen ? "max-h-96 opacity-100" : "max-h-0 opacity-0 border-none"
          }`}
        >
          <ul className="flex flex-col gap-1 px-6 py-4">
            {navLinks.map((link, index) => (
              <li
                key={link.href}
                style={{ transitionDelay: mobileMenuOpen ? `${index * 50}ms` : "0ms" }}
                className={`transition-all duration-300 ${mobileMenuOpen ? "translate-x-0 opacity-100" : "-translate-x-4 opacity-0"}`}
              >
                <a
                  href={link.href}
                  onClick={() => setMobileMenuOpen(false)}
                  className={`flex items-center gap-3 rounded-xl px-4 py-3 font-mono text-sm transition-all duration-300 ${
                    activeSection === link.href.replace("#", "")
                      ? "bg-primary/10 text-primary"
                      : "text-muted-foreground hover:bg-secondary hover:text-foreground"
                  }`}
                >
                  <span className="h-1 w-1 rounded-full bg-primary/50" />
                  {link.label}
                </a>
              </li>
            ))}
            <li className="mt-3">
              <a
                href="/resume.pdf"
                className="block rounded-xl border border-primary/30 bg-primary/5 px-4 py-3 text-center font-mono text-sm text-primary transition-all duration-300 hover:bg-primary/10"
              >
                Download Resume
              </a>
            </li>
          </ul>
        </div>
      </header>
    </>
  )
}
