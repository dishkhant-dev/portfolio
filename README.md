# Portfolio

Dish Khant's portfolio. It is built with Next.js, React and TypeScript.

## Change the content

| What | Where |
|---|---|
| About, skills, experience, education and links | `src/content/profile.ts` |
| Projects, large and small | `src/content/projects.ts` |
| The live screen on a project's card | `src/world/parts/screens.ts` |

A new project needs only a new entry. A small one goes into a small slot. A large one gets its own card on the board and its own stop on the page. Until you draw a live screen for a large project, its card shows a terminal.

The resume at `/resume` is made from the same content.

## The 3D board

The page is one trip over a circuit board. Each section is a part of the board.

| Section | Part | File in `src/world/parts` |
|---|---|---|
| Home and About | Processor | `processor.ts` |
| Skills | Memory sticks | `memory.ts` |
| Large projects | Expansion cards | `cards.ts`, `screens.ts` |
| Smaller projects, experience, education, contact | Small slots, capacitors, ROM chip, network port | `others.ts` |

`src/world/layout.ts` says where each part is and where the camera stops. `board.ts` draws the board and its lines, `materials.ts` holds the colours, and `world.ts` moves the camera as the page scrolls. It uses Three.js. The page also works without it.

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
