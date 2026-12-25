import { Cloth } from "@/components/cloth";
import { NameLoom } from "@/components/name-loom";
import { alsoUsed, COUNTED, education, experience, profile, skillGroups } from "@/content/profile";
import { projects } from "@/content/projects";

const NAV = [
  ["About", "#about"],
  ["Experience", "#experience"],
  ["Skills", "#skills"],
  ["Projects", "#projects"],
  ["Education", "#education"],
  ["Contact", "#contact"],
] as const;

export default function HomePage() {
  return (
    <>
      <header>
        <div className="hello">
          <nav aria-label="Main">
            {NAV.map(([label, href]) => (
              <a key={href} href={href}>
                {label}
              </a>
            ))}
          </nav>
          <h1>{profile.name}</h1>
          <p className="role">
            {profile.role} in {profile.place.split(",")[0]}. I weave the front and the back of web
            apps into one piece.
          </p>
          <p className="actions">
            <a className="button" href="#contact">
              Contact me
            </a>
            <a href="#projects">See my projects</a>
          </p>
        </div>
        <NameLoom owner={profile.name} />
      </header>

      <main>
        <section id="about">
          <h2>About me</h2>
          <div className="about">
            <p className="big">
              I got into development because I wanted to know how websites work. Now I build them
              for work, and for myself.
            </p>
            <div>
              <p>
                Most of my own projects start with something I need. I wanted free reviews of my
                chess games, a music player without ads, and one place for my friends to follow
                IPOs. So I built them.
              </p>
              <p>
                I work mainly with Next.js, React and TypeScript, from the database to the button.
                The cloth on this page is my nod to Patola, the weaving that Rajkot is known for.
              </p>
            </div>
          </div>
        </section>

        <section id="experience" className="field">
          <h2>Experience</h2>
          <ol className="jobs">
            {experience.map(({ role, company, url, from, to, text, tools }) => (
              <li key={company}>
                <p className="when">
                  {from} to {to ?? "now"}
                </p>
                <div>
                  <h3>
                    {role}, <a href={url}>{company}</a>
                  </h3>
                  <p>{text}</p>
                  <p className="tools">{tools.join(", ")}</p>
                </div>
              </li>
            ))}
          </ol>
        </section>

        <section id="skills">
          <h2>Skills</h2>
          <p className="lead">
            No made-up percentages. Each thread is as long as the number of projects I have used it
            in, out of {COUNTED}.
          </p>
          <div className="skills">
            {skillGroups.map((group) => (
              <div key={group.name}>
                <h3>{group.name}</h3>
                <ul>
                  {group.skills.map(({ name, projects: count }) => (
                    <li key={name}>
                      <span>{name}</span>
                      <b>
                        {count}
                        <span className="hidden"> of {COUNTED} projects</span>
                      </b>
                      <i style={{ width: `${(count / COUNTED) * 100}%` }} />
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
          <p className="also">
            <b>I also use</b> {alsoUsed.join(", ")}.
          </p>
        </section>

        <section id="projects" className="night">
          <h2>Projects</h2>
          <p className="lead">
            Large and small things I’ve made. Each one has a cloth woven from its name.
          </p>
          <ul className="projects">
            {projects.map(({ name, size, text, tools, year, href }) => (
              <li key={name}>
                <Cloth words={name} thread={7} still />
                <p className="kind">
                  <span>{size}</span>
                  <span>{year}</span>
                </p>
                <h3>{href ? <a href={href}>{name}</a> : name}</h3>
                <p>{text}</p>
                <p className="tools">{tools.join(", ")}</p>
              </li>
            ))}
          </ul>
        </section>

        <section id="education">
          <h2>Education</h2>
          {education.length === 0 ? (
            <p className="missing">
              Dish, send me your degree, college and years, and they go here.
            </p>
          ) : (
            <ol className="studies">
              {education.map(({ title, place, years }) => (
                <li key={title}>
                  <h3>{title}</h3>
                  <p>{place}</p>
                  <p className="when">{years}</p>
                </li>
              ))}
            </ol>
          )}
        </section>
      </main>

      <footer id="contact" className="field">
        <h2>Let’s talk</h2>
        <p className="lead">About a job, a project or an idea. </p>
        <a className="mail" href={`mailto:${profile.email}`}>
          {profile.email}
        </a>
        <p className="actions">
          <a href={profile.github}>GitHub</a>
          <a href={profile.linkedin}>LinkedIn</a>
          <span>{profile.place}</span>
        </p>
      </footer>
    </>
  );
}
