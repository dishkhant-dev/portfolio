"use client"

import React from "react"
import { useRef, useState } from "react"
import { useInView } from "@/hooks/use-in-view"
import { Mail, MapPin, Send, Github, Linkedin, Twitter, ArrowUpRight, CheckCircle } from "lucide-react"

export function ContactSection() {
  const ref = useRef<HTMLElement>(null)
  const isInView = useInView(ref, { threshold: 0.1 })
  const [formState, setFormState] = useState({
    name: "",
    email: "",
    subject: "",
    message: "",
  })
  const [isSubmitted, setIsSubmitted] = useState(false)
  const [focusedField, setFocusedField] = useState<string | null>(null)

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    setIsSubmitted(true)
    setTimeout(() => {
      setIsSubmitted(false)
      setFormState({ name: "", email: "", subject: "", message: "" })
    }, 3000)
  }

  return (
    <section id="contact" ref={ref} className="relative px-6 py-28 md:py-36 section-divider">
      <div className="mx-auto max-w-5xl">
        {/* Section Header */}
        <div
          className={`mb-16 text-center transition-all duration-700 ${
            isInView ? "opacity-100 translate-y-0" : "opacity-0 translate-y-8"
          }`}
        >
          <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-border/50 bg-card/50 px-4 py-1.5 font-mono text-xs text-primary backdrop-blur-sm">
            <span className="h-1.5 w-1.5 rounded-full bg-primary" />
            Get in Touch
          </div>
          <h2 className="mb-4 text-3xl font-bold text-foreground md:text-5xl text-balance">
            {"Let's Build Something"} <span className="gradient-text">Together</span>
          </h2>
          <p className="mx-auto max-w-lg text-muted-foreground leading-relaxed">
            {"I'm always open to discussing new projects, creative ideas, or opportunities to be part of your vision."}
          </p>
        </div>

        <div
          className={`grid gap-10 lg:grid-cols-5 transition-all duration-700 delay-200 ${
            isInView ? "opacity-100 translate-y-0" : "opacity-0 translate-y-8"
          }`}
        >
          {/* Contact Info */}
          <div className="lg:col-span-2 flex flex-col gap-6">
            {/* Contact cards */}
            <a
              href="mailto:dish.khant.dev@gmail.com"
              className="hover-card group flex items-center gap-4 rounded-xl border border-border bg-card p-5 transition-all duration-300"
            >
              <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-primary/10 text-primary transition-all duration-300 group-hover:bg-primary/20 group-hover:shadow-[0_0_15px_hsl(166_76%_52%/0.15)]">
                <Mail size={20} />
              </div>
              <div className="flex-1">
                <div className="text-[11px] font-mono uppercase tracking-wider text-muted-foreground">Email</div>
                <div className="font-mono text-sm text-foreground transition-colors duration-300 group-hover:text-primary">
                  dish.khant.dev@gmail.com
                </div>
              </div>
              <ArrowUpRight size={16} className="text-muted-foreground/50 transition-all duration-300 group-hover:text-primary group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
            </a>

            <div className="flex items-center gap-4 rounded-xl border border-border bg-card p-5">
              <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-primary/10 text-primary">
                <MapPin size={20} />
              </div>
              <div>
                <div className="text-[11px] font-mono uppercase tracking-wider text-muted-foreground">Location</div>
                <div className="font-mono text-sm text-foreground">Rajkot, Gujarat, India</div>
              </div>
            </div>

            {/* Social links */}
            <div>
              <div className="mb-3 font-mono text-[10px] uppercase tracking-[0.15em] text-muted-foreground">
                Connect with me
              </div>
              <div className="flex gap-3">
                {[
                  { icon: Github, href: "https://github.com/dishkhant-dev", label: "GitHub" },
                  { icon: Linkedin, href: "https://www.linkedin.com/in/dish-khant-92558634b", label: "LinkedIn" },
                ].map(({ icon: Icon, href, label }) => (
                  <a
                    key={label}
                    href={href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="group/social flex h-11 w-11 items-center justify-center rounded-xl border border-border bg-card text-muted-foreground transition-all duration-300 hover:border-primary/40 hover:text-primary hover:bg-primary/5 hover:shadow-[0_0_12px_hsl(166_76%_52%/0.1)]"
                    aria-label={label}
                  >
                    <Icon size={18} className="transition-transform duration-300 group-hover/social:scale-110" />
                  </a>
                ))}
              </div>
            </div>

            {/* Terminal availability */}
            <div className="overflow-hidden rounded-xl border border-border bg-card">
              <div className="flex items-center gap-2 border-b border-border px-4 py-2.5">
                <div className="h-2 w-2 rounded-full bg-destructive/50" />
                <div className="h-2 w-2 rounded-full bg-amber-500/50" />
                <div className="h-2 w-2 rounded-full bg-primary/50" />
                <span className="ml-1 font-mono text-[10px] text-muted-foreground">terminal</span>
              </div>
              <div className="p-4 font-mono text-xs leading-6 text-muted-foreground">
                <div>
                  <span className="text-primary">$</span> cat availability.txt
                </div>
                <div className="mt-1.5 text-foreground">
                  Currently available for freelance
                </div>
                <div className="text-foreground">
                  projects.
                </div>
                <div className="mt-1.5">
                  <span className="text-primary">$</span> echo $RESPONSE_TIME
                </div>
                <div className="text-foreground">
                  {"< 24 hours"}
                </div>
                <div className="mt-1.5 flex items-center gap-1">
                  <span className="text-primary">$</span>
                  <span className="inline-block h-3 w-1.5 animate-pulse bg-primary/60" />
                </div>
              </div>
            </div>
          </div>

          {/* Contact Form */}
          <div className="lg:col-span-3">
            <div className="overflow-hidden rounded-xl border border-border bg-card">
              {/* Form header */}
              <div className="flex items-center gap-2 border-b border-border px-6 py-3">
                <Send size={14} className="text-primary" />
                <span className="font-mono text-xs text-muted-foreground">Send a message</span>
              </div>

              <form onSubmit={handleSubmit} className="p-6">
                {isSubmitted ? (
                  <div className="flex flex-col items-center justify-center py-12 animate-scale-in">
                    <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-primary/10">
                      <CheckCircle size={32} className="text-primary" />
                    </div>
                    <h4 className="mb-2 text-lg font-semibold text-foreground">Message Sent!</h4>
                    <p className="text-sm text-muted-foreground">{"I'll get back to you within 24 hours."}</p>
                  </div>
                ) : (
                  <div className="space-y-5">
                    <div className="grid gap-5 sm:grid-cols-2">
                      <div className="group">
                        <label
                          htmlFor="name"
                          className={`mb-2 block font-mono text-[10px] uppercase tracking-[0.15em] transition-colors duration-300 ${
                            focusedField === "name" ? "text-primary" : "text-muted-foreground"
                          }`}
                        >
                          Name
                        </label>
                        <input
                          id="name"
                          type="text"
                          required
                          value={formState.name}
                          onFocus={() => setFocusedField("name")}
                          onBlur={() => setFocusedField(null)}
                          onChange={(e) =>
                            setFormState({ ...formState, name: e.target.value })
                          }
                          className="w-full rounded-lg border border-border bg-background px-4 py-3 font-mono text-sm text-foreground placeholder:text-muted-foreground/40 transition-all duration-300 focus:border-primary/50 focus:outline-none focus:ring-2 focus:ring-primary/10 focus:shadow-[0_0_15px_hsl(166_76%_52%/0.05)]"
                          placeholder="John Doe"
                        />
                      </div>
                      <div className="group">
                        <label
                          htmlFor="email"
                          className={`mb-2 block font-mono text-[10px] uppercase tracking-[0.15em] transition-colors duration-300 ${
                            focusedField === "email" ? "text-primary" : "text-muted-foreground"
                          }`}
                        >
                          Email
                        </label>
                        <input
                          id="email"
                          type="email"
                          required
                          value={formState.email}
                          onFocus={() => setFocusedField("email")}
                          onBlur={() => setFocusedField(null)}
                          onChange={(e) =>
                            setFormState({ ...formState, email: e.target.value })
                          }
                          className="w-full rounded-lg border border-border bg-background px-4 py-3 font-mono text-sm text-foreground placeholder:text-muted-foreground/40 transition-all duration-300 focus:border-primary/50 focus:outline-none focus:ring-2 focus:ring-primary/10 focus:shadow-[0_0_15px_hsl(166_76%_52%/0.05)]"
                          placeholder="john@example.com"
                        />
                      </div>
                    </div>

                    <div>
                      <label
                        htmlFor="subject"
                        className={`mb-2 block font-mono text-[10px] uppercase tracking-[0.15em] transition-colors duration-300 ${
                          focusedField === "subject" ? "text-primary" : "text-muted-foreground"
                        }`}
                      >
                        Subject
                      </label>
                      <input
                        id="subject"
                        type="text"
                        required
                        value={formState.subject}
                        onFocus={() => setFocusedField("subject")}
                        onBlur={() => setFocusedField(null)}
                        onChange={(e) =>
                          setFormState({ ...formState, subject: e.target.value })
                        }
                        className="w-full rounded-lg border border-border bg-background px-4 py-3 font-mono text-sm text-foreground placeholder:text-muted-foreground/40 transition-all duration-300 focus:border-primary/50 focus:outline-none focus:ring-2 focus:ring-primary/10 focus:shadow-[0_0_15px_hsl(166_76%_52%/0.05)]"
                        placeholder="Project Inquiry"
                      />
                    </div>

                    <div>
                      <label
                        htmlFor="message"
                        className={`mb-2 block font-mono text-[10px] uppercase tracking-[0.15em] transition-colors duration-300 ${
                          focusedField === "message" ? "text-primary" : "text-muted-foreground"
                        }`}
                      >
                        Message
                      </label>
                      <textarea
                        id="message"
                        required
                        rows={5}
                        value={formState.message}
                        onFocus={() => setFocusedField("message")}
                        onBlur={() => setFocusedField(null)}
                        onChange={(e) =>
                          setFormState({ ...formState, message: e.target.value })
                        }
                        className="w-full resize-none rounded-lg border border-border bg-background px-4 py-3 font-mono text-sm text-foreground placeholder:text-muted-foreground/40 transition-all duration-300 focus:border-primary/50 focus:outline-none focus:ring-2 focus:ring-primary/10 focus:shadow-[0_0_15px_hsl(166_76%_52%/0.05)]"
                        placeholder="Tell me about your project..."
                      />
                    </div>

                    <button
                      type="submit"
                      className="group relative flex w-full items-center justify-center gap-2 overflow-hidden rounded-lg bg-primary px-6 py-3.5 font-mono text-sm font-semibold text-primary-foreground transition-all duration-300 hover:shadow-[0_0_30px_hsl(166_76%_52%/0.25)] sm:w-auto"
                    >
                      <span className="absolute inset-0 bg-gradient-to-r from-transparent via-white/10 to-transparent translate-x-[-100%] group-hover:translate-x-[100%] transition-transform duration-700" />
                      <span className="relative">Send Message</span>
                      <Send
                        size={14}
                        className="relative transition-transform duration-300 group-hover:translate-x-1"
                      />
                    </button>
                  </div>
                )}
              </form>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
