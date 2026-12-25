import { readFileSync } from "node:fs";
import { join } from "node:path";
import type { ReactNode } from "react";
import { CommandMenu } from "@/components/command-menu";
import { ContactForm } from "@/components/contact-form";
import { Count } from "@/components/count";
import { SiteNav } from "@/components/site-nav";
import { SkillList } from "@/components/skill-list";
import { Stage } from "@/components/stage";
import { TypedRole } from "@/components/typed-role";
import { WindowMover } from "@/components/window-mover";
import { education, experience, profile, ribbon, stats, strengths } from "@/content/profile";
import { projects, smallProjects } from "@/content/projects";

/** Real code of this site. It fills the screen and turns into the pictures. */
const source = ["scenes/chess.ts", "text-mode.ts", "world.ts"]
  .map((name) => readFileSync(join(process.cwd(), "src/world", name), "utf8"))
  .join("\n")
  .slice(0, 24_000);

/** A window of the editor. Its top bar only decorates it. */
function Pane({
  file,
  className,
  children,
}: {
  file: string;
  className?: string;
  children: ReactNode;
}) {
  return (
    <div className={`window ${className ?? ""}`}>
      <p className="bar" aria-hidden="true">
        <i>[■]</i>
        <span>{file}</span>
      </p>
      {children}
    </div>
  );
}

/** The 3D picture stands on one side of each section and the words on the other. */
function Scene({
  id,
  side,
  label,
  picture,
  children,
}: {
  id: string;
  side: "left" | "right";
  label: string;
  picture: string;
  children: ReactNode;
}) {
  return (
    <section id={id} data-side={side} data-scene={picture} aria-labelledby={label}>
      <div className="space" />
      <div className="words">{children}</div>
    </section>
  );
}

function Tools({ tools }: { tools: string[] }) {
  return (
    <ul className="tools">
      {tools.map((tool) => (
        <li key={tool}>{tool}</li>
      ))}
    </ul>
  );
}

function Socials() {
  return (
    <>
      <a href={profile.github}>GitHub</a>
      <a href={profile.linkedin}>LinkedIn</a>
    </>
  );
}

/** The picture of About is on the right, and every section after it changes sides. */
const sideOf = (position: number) => (position % 2 ? "left" : "right");

export default function HomePage() {
  const after = projects.length + 2;
  return (
    <>
      <Stage source={source} />
      <WindowMover />
      <header>
        <nav aria-label="Main">
          <a href="#top" className="logo" aria-label="Dish Khant, back to top">
            {"<DK />"}
          </a>
          <SiteNav />
          <a className="resume" href="/resume">
            Resume
          </a>
          <CommandMenu />
        </nav>
      </header>
      <main>
        <section id="top" data-side="top" data-scene="name" aria-labelledby="title">
          <h1 id="title">
            <span>Dish</span> <span>Khant</span>
          </h1>
          <Pane file="hello.ts" className="intro">
            <div>
              <p className="available">{profile.available}</p>
              <TypedRole roles={profile.roles} />
            </div>
            <p>{profile.intro}</p>
            <div>
              <p className="actions">
                <a className="button" href="#projects">
                  View my work
                </a>
                <a className="button quiet" href="#contact">
                  Get in touch
                </a>
              </p>
              <p className="find">
                <Socials />
                <a href="#about">Scroll down</a>
              </p>
            </div>
          </Pane>
        </section>

        <Scene id="about" side={sideOf(0)} label="about-title" picture="desk">
          <Pane file="about.ts">
            <h2 id="about-title">About me</h2>
            <p className="lead">{profile.about[0]}</p>
            {profile.about.slice(1).map((text) => (
              <p key={text}>{text}</p>
            ))}
            <p className="actions">
              <span>{profile.place}</span>
              <a className="button quiet" href="/resume">
                Download resume
              </a>
            </p>
          </Pane>
          <Pane file="numbers.ts" className="over">
            <dl className="stats">
              {stats.map(({ value, after, label }) => (
                <div key={label}>
                  <dt>{label}</dt>
                  <dd>
                    {typeof value === "number" ? <Count to={value} /> : value}
                    {after}
                  </dd>
                </div>
              ))}
            </dl>
          </Pane>
          <Pane file="developer.ts" className="code">
            <pre>
              <code>
                <span>
                  <b>const</b> developer: Developer = {"{"}
                </span>
                <span>
                  {"  "}name: <i>"{profile.name}"</i>,
                </span>
                <span>
                  {"  "}role: <i>"Full Stack Developer"</i>,
                </span>
                <span>
                  {"  "}techStack: [<i>"Next.js"</i>, <i>"React"</i>, <i>"Express.js"</i>,
                </span>
                <span>
                  {"    "}
                  <i>"Node.js"</i>, <i>"MongoDB"</i>],
                </span>
                <span>
                  {"  "}speciality: <i>"Full stack web apps, modern UI"</i>,
                </span>
                <span>
                  {"  "}mindset: <i>"Clean code, speed, scale"</i>,
                </span>
                <span>
                  {"  "}coffee: <em>true</em>,
                </span>
                <span>{"};"}</span>
              </code>
            </pre>
          </Pane>
          <Pane file="strengths.ts" className="over">
            <ul className="strengths">
              {strengths.map(({ title, text }) => (
                <li key={title}>
                  <h3>{title}</h3>
                  <p>{text}</p>
                </li>
              ))}
            </ul>
          </Pane>
        </Scene>

        <Scene id="skills" side={sideOf(1)} label="skills-title" picture="keyboard">
          <Pane file="skills.ts">
            <h2 id="skills-title">My toolkit</h2>
            <p className="lead">
              One key for each skill. The number is my own rating out of 100. Pick a skill to press
              its key.
            </p>
            <SkillList />
          </Pane>
        </Scene>

        <div className="imports">
          <ul>
            {ribbon.map((name) => (
              <li key={name}>{name}</li>
            ))}
          </ul>
        </div>

        <div id="projects" className="projects">
          {projects.map(({ id, name, status, text, points, tools, picture, live, code }, i) => (
            <Scene
              key={id}
              id={id}
              side={sideOf(i + 2)}
              label={`${id}-title`}
              picture={picture ?? `word:${name}`}
            >
              <Pane file={`${id}.ts`}>
                <p className="status">{status}</p>
                <h2 id={`${id}-title`}>{name}</h2>
                <p className="lead">{text}</p>
                <ul className="points">
                  {points.map((point) => (
                    <li key={point}>{point}</li>
                  ))}
                </ul>
                <Tools tools={tools} />
                {(live || code) && (
                  <p className="actions">
                    {live && (
                      <a className="button" href={live}>
                        Open {name}
                      </a>
                    )}
                    {code && (
                      <a className="button quiet" href={code}>
                        See the code
                      </a>
                    )}
                  </p>
                )}
              </Pane>
            </Scene>
          ))}
          <Scene id="smaller" side={sideOf(after)} label="smaller-title" picture="shirts">
            <Pane file="smaller.ts">
              <h2 id="smaller-title">Smaller projects</h2>
              <p className="lead">
                Things I built to practise or try an idea. The free hangers are for what comes next.
              </p>
              <ul className="small">
                {smallProjects.map(({ name, text, tools, live, code }) => (
                  <li key={name}>
                    <h3>{name}</h3>
                    <p>{text}</p>
                    <Tools tools={tools} />
                    <p className="actions">
                      {live && <a href={live}>Open {name}</a>}
                      {code && <a href={code}>See the code</a>}
                    </p>
                  </li>
                ))}
              </ul>
            </Pane>
          </Scene>
        </div>

        <Scene id="experience" side={sideOf(after + 1)} label="experience-title" picture="eagle">
          <Pane file="experience.ts">
            <h2 id="experience-title">Experience</h2>
            <ol className="jobs">
              {experience.map(({ role, company, url, from, to, text, tools }) => (
                <li key={company}>
                  <p className="status">
                    {from} to {to ?? "now"}
                  </p>
                  <h3>{role}</h3>
                  <p>
                    <a href={url}>{company}</a>
                  </p>
                  <p>{text}</p>
                  <Tools tools={tools} />
                </li>
              ))}
            </ol>
          </Pane>
        </Scene>

        <Scene id="education" side={sideOf(after + 2)} label="education-title" picture="books">
          <Pane file="education.ts">
            <h2 id="education-title">Education</h2>
            {education.length === 0 ? (
              <p className="lead">Details coming soon.</p>
            ) : (
              <ol className="jobs">
                {education.map(({ title, place, years }) => (
                  <li key={title}>
                    <p className="status">{years}</p>
                    <h3>{title}</h3>
                    <p>{place}</p>
                  </li>
                ))}
              </ol>
            )}
          </Pane>
        </Scene>

        <Scene id="contact" side={sideOf(after + 3)} label="contact-title" picture="dish">
          <Pane file="contact.ts" className="dialog">
            <h2 id="contact-title">Get in touch</h2>
            <p className="lead">
              I’m always happy to talk about a new project, an idea or a job. {profile.reply}
            </p>
            <ContactForm />
            <p className="find">
              <a href={`mailto:${profile.email}`}>{profile.email}</a>
              <Socials />
              <span>{profile.place}</span>
            </p>
          </Pane>
        </Scene>
      </main>
      <footer id="end" data-side="all" data-scene="end">
        <div className="space" />
        <div>
          <p>
            <strong>{profile.name}</strong>
            MERN stack developer. Designed and built by me with Next.js and Three.js.
          </p>
          <p className="find">
            {["About", "Skills", "Projects", "Experience", "Education", "Contact"].map((name) => (
              <a key={name} href={`#${name.toLowerCase()}`}>
                {name}
              </a>
            ))}
            <a href="#top">Back to top</a>
          </p>
        </div>
      </footer>
    </>
  );
}
