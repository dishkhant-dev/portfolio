import { CommandMenu } from "@/components/command-menu";
import { PageSpeed } from "@/components/page-speed";
import { ProjectArt } from "@/components/project-art";
import { Stack } from "@/components/stack";
import { COUNTED, education, experience, profile, skills } from "@/content/profile";
import { projects } from "@/content/projects";

const NAV = ["About", "Experience", "Skills", "Projects", "Education", "Contact"];

export default function HomePage() {
  return (
    <>
      <header>
        <nav aria-label="Main">
          <a href="#top" className="logo" aria-label="Dish Khant, back to top">
            DK
          </a>
          <div>
            {NAV.map((name) => (
              <a key={name} href={`#${name.toLowerCase()}`}>
                {name}
              </a>
            ))}
          </div>
          <CommandMenu />
        </nav>
      </header>
      <main id="top">
        <section className="hero">
          <div className="intro">
            <h1>{profile.name}</h1>
            <p className="role">{profile.role}</p>
            <p className="pitch">
              I build web apps all the way through: the screen you touch, the server behind it and
              the data underneath.
            </p>
            <p className="actions">
              <a className="button" href="#projects">
                See my projects
              </a>
              <a className="button quiet" href="#contact">
                Contact me
              </a>
            </p>
            <p className="now">
              Working at {experience[0]?.company} in {profile.place}
            </p>
          </div>
          <Stack />
        </section>

        <PageSpeed />

        <section id="about" className="split">
          <h2>About</h2>
          <div>
            <p className="big">
              I got into development because I wanted to know how websites work. Now I build them
              for work, and for myself.
            </p>
            <p>
              Most of my own projects start with something I need. I wanted free reviews of my chess
              games, a music player without ads, and one place for my friends to follow IPOs. So I
              built them. I work mainly with Next.js, React and TypeScript.
            </p>
          </div>
        </section>

        <section id="experience" className="split">
          <h2>Experience</h2>
          <ol className="log">
            {experience.map(({ role, company, url, from, to, text, tools }) => (
              <li key={company} className={to ? undefined : "current"}>
                <p className="when">
                  {from} – {to ?? "now"}
                </p>
                <h3>{role}</h3>
                <p>
                  <a href={url}>{company}</a>
                </p>
                <p className="text">{text}</p>
                <ul className="tools">
                  {tools.map((tool) => (
                    <li key={tool}>{tool}</li>
                  ))}
                </ul>
              </li>
            ))}
          </ol>
        </section>

        <section id="skills">
          <h2>Skills</h2>
          <p className="lead">
            The same three layers as the drawing above. Each number is how many of {COUNTED}{" "}
            projects use it, counted from their code.
          </p>
          <div className="layers">
            {skills.map(({ layer, name, counted, also }) => (
              <div key={layer} className={layer}>
                <h3>{name}</h3>
                <ul>
                  {counted.map(({ name: skill, projects: count }) => (
                    <li key={skill}>
                      <span>{skill}</span>
                      <span className="count">
                        {count}
                        <span className="hidden"> of {COUNTED} projects</span>
                      </span>
                      <span className="cells" aria-hidden="true">
                        {Array.from({ length: COUNTED }, (_, i) => i).map((i) => (
                          <i key={i} className={i < count ? "on" : undefined} />
                        ))}
                      </span>
                    </li>
                  ))}
                </ul>
                <p>Also {also.join(", ")}</p>
              </div>
            ))}
          </div>
          <p className="lead testing">
            Around them: Playwright and Vitest for testing, Git and GitHub, Postman and Linux.
          </p>
        </section>

        <section id="projects">
          <h2>Projects</h2>
          <ul className="projects">
            {projects.map(({ name, size, text, tools, art, href }) => (
              <li key={name}>
                <ProjectArt art={art} />
                <div>
                  <h3>
                    {href ? <a href={href}>{name}</a> : name} <small>{size}</small>
                  </h3>
                  <p>{text}</p>
                  <ul className="tools">
                    {tools.map((tool) => (
                      <li key={tool}>{tool}</li>
                    ))}
                  </ul>
                </div>
              </li>
            ))}
          </ul>
        </section>

        <section id="education" className="split">
          <h2>Education</h2>
          {education.length === 0 ? (
            <p className="soon">Details coming soon.</p>
          ) : (
            <ol className="log">
              {education.map(({ title, place, years }) => (
                <li key={title}>
                  <p className="when">{years}</p>
                  <h3>{title}</h3>
                  <p>{place}</p>
                </li>
              ))}
            </ol>
          )}
        </section>
      </main>
      <footer id="contact">
        <h2>Have something to build?</h2>
        <a className="mail" href={`mailto:${profile.email}`}>
          {profile.email}
        </a>
        <p>
          <a href={profile.github}>GitHub</a>
          <a href={profile.linkedin}>LinkedIn</a>
          <span>{profile.place}</span>
        </p>
      </footer>
    </>
  );
}
