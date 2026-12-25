# Portfolio

Dish Khant's portfolio. It is built with Next.js, React and TypeScript.

## Change the content

| What | Where |
|---|---|
| About, skills, experience, education and links | `src/content/profile.ts` |
| Projects, large and small | `src/content/projects.ts` |
| The 3D picture of each section | `src/world/scenes/` |

A new project needs only a new entry. A small one gets a shirt on the rail. A large one gets its own stop on the page. Until you make a picture for a large project, the page shows its name in 3D.

The resume at `/resume` is made from the same content.

## The pictures

The page looks like an old blue code editor. Every 3D picture is drawn with letters only, and the letters come from the real code of this site.

`src/world/text-mode.ts` does this. It draws the 3D scene very small, looks at six points for each letter, and picks the letter with the closest shape. `world.ts` chooses the scene for the scroll position and moves the camera. It uses Three.js. The page also works without it.

## Contact form

It sends messages through [Resend](https://resend.com). Add these settings in Vercel:

| Name | Value |
|---|---|
| `RESEND_API_KEY` | A Resend key that can send email |
| `CONTACT_FROM` | Optional. A sender on your own domain, such as `Portfolio <hello@example.com>` |

Without a key, the form says that the message was not sent and offers the visitor's own email app.

## Run it

```bash
npm install
npm run dev
```

`npm run typecheck`, `npm run lint` and `npm run build` must pass before a change goes live.
