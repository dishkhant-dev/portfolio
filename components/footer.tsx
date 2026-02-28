import { Github, Linkedin, Twitter, Heart, Terminal, ArrowUp } from "lucide-react"

const links = [
  { label: "About", href: "#about" },
  { label: "Skills", href: "#skills" },
  { label: "Projects", href: "#projects" },
  { label: "Experience", href: "#experience" },
  { label: "Contact", href: "#contact" },
]

export function Footer() {
  return (
    <footer className="relative border-t border-border px-6 py-16">
      <div className="absolute inset-0 bg-secondary/10" />

      <div className="relative mx-auto max-w-6xl">
        {/* Main footer content */}
        <div className="mb-12 grid gap-10 md:grid-cols-3">
          {/* Brand */}
          <div>
            <a
              href="#"
              className="group mb-4 inline-flex items-center gap-2 font-mono text-lg font-bold text-primary transition-all duration-300 hover:text-primary/80"
            >
              <div className="flex h-8 w-8 items-center justify-center rounded-md border border-primary/30 bg-primary/10 transition-all duration-300 group-hover:bg-primary/20 group-hover:border-primary/50">
                <Terminal size={14} />
              </div>
              {"<AC />"}
            </a>
            <p className="mt-3 max-w-xs text-sm leading-relaxed text-muted-foreground">
              MERN Stack Developer crafting performant, scalable web applications with modern technologies.
            </p>
          </div>

          {/* Quick links */}
          <div>
            <h4 className="mb-4 font-mono text-[10px] uppercase tracking-[0.2em] text-muted-foreground">
              Quick Links
            </h4>
            <ul className="flex flex-col gap-2">
              {links.map((link) => (
                <li key={link.href}>
                  <a
                    href={link.href}
                    className="link-underline inline-block font-mono text-sm text-muted-foreground transition-colors duration-300 hover:text-foreground"
                  >
                    {link.label}
                  </a>
                </li>
              ))}
            </ul>
          </div>

          {/* Social */}
          <div>
            <h4 className="mb-4 font-mono text-[10px] uppercase tracking-[0.2em] text-muted-foreground">
              Connect
            </h4>
            <div className="flex gap-3">
              {[
                { icon: Github, href: "https://github.com/dishkhant-dev", label: "GitHub" },
                { icon: Linkedin, href: "https://linkedin.com/in/dish-khant-92558634b", label: "LinkedIn" },
              ].map(({ icon: Icon, href, label }) => (
                <a
                  key={label}
                  href={href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="group/social flex h-10 w-10 items-center justify-center rounded-lg border border-border bg-card text-muted-foreground transition-all duration-300 hover:border-primary/40 hover:text-primary hover:bg-primary/5 hover:shadow-[0_0_12px_hsl(166_76%_52%/0.1)]"
                  aria-label={label}
                >
                  <Icon size={16} className="transition-transform duration-300 group-hover/social:scale-110" />
                </a>
              ))}
            </div>
          </div>
        </div>

        {/* Divider */}
        <div className="h-px bg-gradient-to-r from-transparent via-border to-transparent" />

        {/* Bottom bar */}
        <div className="mt-8 flex flex-col items-center gap-4 md:flex-row md:justify-between">
          <div className="flex items-center gap-1.5 font-mono text-xs text-muted-foreground">
            <span>Designed & Built with</span>
            <Heart size={12} className="text-primary animate-pulse" />
            <span>by Dish Khant</span>
          </div>

          <div className="font-mono text-[11px] text-muted-foreground/50">
            {"// "}{new Date().getFullYear()} All rights reserved.
          </div>

          {/* Back to top */}
          <a
            href="#"
            className="group flex items-center gap-2 font-mono text-xs text-muted-foreground transition-colors duration-300 hover:text-primary"
            aria-label="Back to top"
          >
            Back to top
            <ArrowUp size={14} className="transition-transform duration-300 group-hover:-translate-y-1" />
          </a>
        </div>
      </div>
    </footer>
  )
}
