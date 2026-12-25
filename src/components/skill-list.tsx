"use client";

import { type CSSProperties, useEffect, useState } from "react";
import { skillGroups } from "@/content/profile";
import { signals } from "@/world/signals";

/** Point at a skill, tap it or tab to it, and its key goes down on the 3D keyboard. */
export function SkillList() {
  const [chosen, setChosen] = useState(-1);

  useEffect(() => {
    signals.skill = chosen;
    return () => {
      signals.skill = -1;
    };
  }, [chosen]);

  let index = 0;
  return (
    <div className="skills" onPointerLeave={() => setChosen(-1)}>
      {skillGroups.map(({ name, skills }) => (
        <div key={name} data-group>
          <h3>{name}</h3>
          <ul>
            {skills.map((skill) => {
              const mine = index++;
              return (
                <li key={skill.name}>
                  <button
                    type="button"
                    aria-pressed={chosen === mine}
                    onPointerEnter={() => setChosen(mine)}
                    onFocus={() => setChosen(mine)}
                    onBlur={() => setChosen(-1)}
                    onClick={() => setChosen(mine)}
                  >
                    {skill.name}
                    <span className="level" style={{ "--level": skill.level } as CSSProperties} />
                    <span>{skill.level}</span>
                  </button>
                </li>
              );
            })}
          </ul>
        </div>
      ))}
    </div>
  );
}
