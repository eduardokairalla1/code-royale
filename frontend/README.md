# Code Royale frontend

The game's pages, drawn like a notebook. It talks to the backend over http
and Socket.IO, and to the lsp service for autocomplete.

Stack: React, TypeScript, Vite, Monaco, rough.js, Motion, Radix, CSS
Modules, Vitest.

## Running it

The backend has to be running. See [backend/README.md](../backend/README.md).

```bash
cp .env.example .env
npm install
npm run dev          # http://localhost:5173
```

| Script | What it does |
|---|---|
| `npm run dev` | dev server with hot reload |
| `npm run build` | typecheck and bundle into `dist/` |
| `npm run typecheck` | typecheck the app and the tests |
| `npm run lint` | eslint |
| `npm test` | unit tests |

## Settings

Read at build time, so changing one means rebuilding.

| Env var | Default | What it does |
|---|---|---|
| `VITE_API_URL` | the page's origin | the backend's origin, e.g. `http://localhost:3000` |
| `VITE_LSP_URL` | the page's origin | the lsp service's origin, e.g. `ws://localhost:3001`; `off` turns autocomplete off |

The frontend adds `/api` and `/lsp` itself. With both unset it expects a
proxy on the same origin, which is how the published image is built.

## Code

```
src/
├── main.tsx, app.tsx    # routes: /, /game/:code, /challenges, /create,
│                        # /privacy, /about
├── config.ts            # the env vars above
├── styles/              # design tokens
├── shared/              # http client, errors, storage, sketch helpers
├── components/          # the hand-drawn kit, built on SketchFrame
└── modules/
    ├── home/            # name, create or join a room
    ├── room/            # connection, lobby, invite
    ├── game/            # round, editor, results; lsp/ for autocomplete
    ├── notebook/        # a sheet to draw and write on during a round
    ├── challenges/      # every challenge, and a page for each
    ├── creator/         # write a challenge, then send it to GitHub
    ├── privacy/         # what is kept about players, and forgetting it
    ├── about/           # who made the game, and how to reach him
    └── language/        # language picker
```

The creator walks through five steps: the idea, the statement, a
solution, the inputs and the GitHub username. The backend runs the
solution on every input to write the outputs, and the last step opens
GitHub's editor with the challenge file, ready to become a pull request.
The draft is kept in the browser until then.

The notebook slides in over the statement, beside the editor: a sheet
to draw on (perfect-freehand turns the pointer's path into ink), where
text can be typed or pasted, then moved and resized, and one to write on. It stays in the browser, one round at a time, and can be
saved as an image or a text file. Nothing of it reaches the server.

The privacy page lists everything kept about players: keep it in step
when an event gets a field, the browser a new key or the site a third
party. Fonts are bundled with @fontsource, so no font provider sees the
visitors.

The public pages are listed in `src/shared/pages.ts`, and a new one goes
there. The build (`pages.plugin.ts`) writes an html file for each from
`index.html`, with its own title, description and canonical link, plus
`404.html` and `sitemap.xml`: search engines then see every url as a page
of its own, not a copy of the home. nginx serves those files and answers
404 for any other path.

Pages marked `prerender` also ship their content: the build renders them
in node through `src/entry-server.tsx`, and the app replaces that html
once it starts. AI crawlers run no scripts, so without it they would read
an empty page. A prerendered page must render without the browser:
storage and `window` only in effects or behind a `try`. Rooms get
`app.html`, the app with no page content.

Each challenge has a page, `/challenges/<id>`, with what players see in a
round: the statement and the examples, never the hidden tests. The
backend sends them (`GET /api/challenges/<id>`), so a new challenge needs
no frontend build. nginx serves every such url `challenge.html`, a head
with no canonical link, and the page sets its title, description and
canonical link once the challenge arrives.

The room page switches screens (lobby, round, results) on each state the
server sends. The editor's code is saved in the browser and synced to the
server, which submits it when time runs out.

The browser also keeps a random visitor id, made on the first visit and
sent when creating or joining a room. It only lets the metrics count
people across rooms: it is not tied to a name, an account or anything
else about the person.

`Dockerfile` builds the bundle and serves it with nginx on port 8080.

Code style: [docs/code-guidelines.md](../docs/code-guidelines.md). UI text
is in English.
