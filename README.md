# Portfolio

Dish Khant's portfolio. It is built with Next.js, React and TypeScript.

## Change the content

| What | Where |
|---|---|
| Experience, education, skills and links | `src/content/profile.ts` |
| Projects, large and small | `src/content/projects.ts` |

A new project needs only a new entry. Card drawings are in `src/components/project-art.tsx`; a project without one gets a plain drawing.

## Run it

```bash
npm install
npm run dev
```

`npm run typecheck`, `npm run lint` and `npm run build` must pass before a change goes live.
