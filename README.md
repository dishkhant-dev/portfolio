# Portfolio

Dish Khant's portfolio. It is built with Next.js, React and TypeScript.

## Change the content

| What | Where |
|---|---|
| About, skills, experience, education and links | `src/content/profile.ts` |
| Projects, large and small | `src/content/projects.ts` |
| The 3D models | `src/world/models.ts` |

A new project needs only a new entry. A small one joins the list, and a large one gets its own screen. Until you draw a model for a large project, it gets a 3D crate.

The resume at `/resume` is made from the same content.

## The 3D world

`src/world/world.ts` draws every model with the same set of blocks and moves them as the page scrolls. It uses Three.js. The page also works without it.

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
