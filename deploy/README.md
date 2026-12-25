# Code Royale with Docker Compose

Runs the whole game on one machine: frontend, backend, the lsp service,
the scribe that keeps the data, Redis, NATS, Postgres, and
[Piston](https://github.com/engineer-man/piston), which runs player code.

Every image is built from the source in this repo.

## Images on Docker Hub

Every merge to `main` publishes the image of each service, `backend`,
`frontend`, `lsp` and `scribe`, to
[edu3983/code-royale](https://hub.docker.com/r/edu3983/code-royale) on
Docker Hub, by the `release` workflow.

| Tag | What it is |
|---|---|
| `<service>-<version>-<commit>` | one build, e.g. `backend-0.15.1-85ee809`: `<version>` is the project's [VERSION](../VERSION) |
| `<service>-latest` | the last merge to `main` |

```bash
docker pull edu3983/code-royale:backend-latest
```

## Requirements

- Docker with Compose v2.
- cgroup v2.
- About 12 GB of disk, mostly Piston's languages and the lsp image.
- 100 to 700 MB of memory per player with autocomplete on.

Piston only ships `linux/amd64` images. They work on Apple Silicon under
emulation, just slower.

## Running it

```bash
cp .env.example .env     # set LSP_SECRET: openssl rand -hex 32
docker compose up -d --build
docker compose logs -f piston-packages   # first run installs languages, ~3 min
```

The game is on http://localhost:8080. The backend is on `:3000` and the
lsp service on `:3001`. Piston, Redis, NATS, Postgres and the scribe
have no published port.

Health checks:

```bash
curl -s localhost:3000/api/health
curl -s localhost:3001/lsp/health
docker compose exec scribe curl -s localhost:8000/system/health
```

Every container's log rotates at 10 MB, keeping the last five files.

## Development

The dev overlay runs only Piston, on `127.0.0.1:2000`, Redis, on
`127.0.0.1:6379`, NATS, on `127.0.0.1:4222` (monitoring on `:8222`), and
Postgres, on `127.0.0.1:5432`. You run the other services on your machine
and point the frontend at them; the scribe is in
[scribe/README.md](../scribe/README.md#running-it).

```bash
docker compose -f docker-compose.yaml -f docker-compose-dev.yaml up -d

cd ../backend && npm run dev             # :3000
cd ../frontend && VITE_API_URL=http://localhost:3000 VITE_LSP_URL=off \
  npm run dev                            # :5173
```

For autocomplete, start the lsp service too and give the backend the same
`LSP_SECRET`:

```bash
CORS_ORIGIN=http://localhost:5173 docker compose up -d lsp
```

Then run the frontend with `VITE_LSP_URL=ws://localhost:3001`. Compose
reads `LSP_SECRET` from `.env` even in dev.

## Data

Redis, NATS and Postgres keep their data in `data/<service>`, outside
git, so it survives `docker compose down`. Their settings are in
`configs/<service>`; after editing one, run
`docker compose restart <service>`.

NATS keeps the events in a JetStream stream, `ROYALE_EVENTS`, for a week,
and the scribe reads it at its own pace, so the game goes on while the
scribe or Postgres are down. The stream belongs to the broker, not to who
reads it: `nats-init` creates every stream in
[configs/nats/streams](configs/nats/streams), or brings it up to date, on
each `up`, whether the scribe ever started or not. One file per stream,
as the JetStream API takes it; `max_age` and `duplicate_window` are in
nanoseconds. After editing one, run `docker compose up nats-init`.

Each service has a database of its own; today only the scribe has one.
On its first start, Postgres runs
[configs/postgres/init](configs/postgres/init): it creates the `scribe`
role, its `scribe` database and an empty `scribe_test` one for its
tests. The passwords come from `POSTGRES_PASSWORD` and
`SCRIBE_DB_PASSWORD` in `.env`, and are only read when `data/postgres` is
empty. To change them, or to start a service from
scratch:

```bash
docker compose down
rm -rf data/<service>
docker compose up -d
```

## Security

Piston runs player code in a privileged container and has no
authentication. Never publish its port. In production, put it and the
lsp service on networks with `internal: true`, so they have no internet
access, and install Piston's packages in a separate compose project. The
lsp service runs untrusted input too; see
[lsp/README.md](../lsp/README.md#security).

The Postgres passwords have defaults so the stack starts as is. Set your
own in `.env` before the first start anywhere but your machine.

## Languages

Installed from [configs/piston/packages.txt](configs/piston/packages.txt):
Python 3.12, JavaScript (Node 20), Go 1.16, Java 15, C and C++ (GCC 10)
and Rust 1.68.

To add one, add it to `packages.txt` and run `docker compose up -d`.
`ENABLED_LANGUAGES` in `.env` narrows what players can pick. C# and
Kotlin are left out because they took 5 to 9 seconds per run.

Each run of a player's program gets 5 seconds, and Java 10: its package
compiles inside the run, which takes seconds before the program starts.
`PISTON_RUN_TIMEOUT` and `PISTON_RUN_CPU_TIME` in `.env` set the first,
`PISTON_LIMIT_OVERRIDES` in `docker-compose.yaml` the second.

## Challenges

The backend reads `../backend/challenges` from the host, so after editing a
challenge you only need `docker compose restart backend`. The format is in
[backend/README.md](../backend/README.md#challenges).
