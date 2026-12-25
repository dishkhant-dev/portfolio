import type { Metadata } from "next";
import { education, experience, profile, skillGroups } from "@/content/profile";
import { projects, smallProjects } from "@/content/projects";
import { PrintButton } from "./print-button";

export const metadata: Metadata = { title: "Dish Khant, resume" };

/** Made from the same content as the site, so it is always up to date. */
export default function ResumePage() {
  return (
    <div className="paper">
      <p className="bar">
        <a href="/">Back to the site</a>
        <PrintButton />
      </p>
      <main>
        <h1>{profile.name}</h1>
        <p className="line">
          {profile.roles[0]}, {profile.place}
        </p>
        <p className="line">
          <a href={`mailto:${profile.email}`}>{profile.email}</a>
          <a href={profile.github}>GitHub</a>
          <a href={profile.linkedin}>LinkedIn</a>
        </p>
        <p>{profile.intro}</p>
        <h2>Experience</h2>
        {experience.map(({ role, company, from, to, text, tools }) => (
          <article key={company}>
            <h3>
              {role}, {company}
              <span>
                {from} to {to ?? "now"}
              </span>
            </h3>
            <p>{text}</p>
            <p className="with">{tools.join(", ")}</p>
          </article>
        ))}
        <h2>Projects</h2>
        {projects.map(({ id, name, text, tools }) => (
          <article key={id}>
            <h3>{name}</h3>
            <p>{text}</p>
            <p className="with">{tools.join(", ")}</p>
          </article>
        ))}
        {smallProjects.map(({ name, text, tools }) => (
          <article key={name}>
            <h3>{name}</h3>
            <p>{text}</p>
            <p className="with">{tools.join(", ")}</p>
          </article>
        ))}
        <h2>Skills</h2>
        {skillGroups.map(({ name, skills }) => (
          <p key={name}>
            <strong>{name}:</strong> {skills.map((skill) => skill.name).join(", ")}
          </p>
        ))}
        {education.length > 0 && <h2>Education</h2>}
        {education.map(({ title, place, years }) => (
          <article key={title}>
            <h3>
              {title}, {place}
              <span>{years}</span>
            </h3>
          </article>
        ))}
      </main>
    </div>
  );
}
