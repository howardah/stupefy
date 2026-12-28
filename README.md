# Stupefy!

Stupefy is a card game application built with Nuxt 4 and Vue 3. Browsers poll the server every few seconds to stay in sync. The application is a digital version of a game developed by Hanna Hutchinson, Bethany Shorey-Fennell, Peter Myers, Jordan Howard, Kelsey Howard, Henry Fennell, Chloe Fennell, Dan Hutchinson, and Adam Howard.

## What's this?

The original app was a Node.js backend hosted on Google Cloud at [stupefy.fun](https://stupefy.fun/), serving a compiled React build. It has been restructured into a Nuxt application with Nitro server routes replacing the old Express layer and Vue components replacing the React frontend.

The lobby flow, waiting room, and gameplay board are all running in Vue.

## Install & Run

Download the source, `cd` into the directory, then install dependencies:

    bun install

The quickest setup uses SQLite, which needs no database server:

    cp .env.example .env

Start the development server:

    bun run dev

The app will be available at [localhost:3000](http://localhost:3000).

## Choosing a Database

Set `DATABASE_URL` to pick one. Tables are created on first start, and [`.env.example`](.env.example) lists every setting.

| Database   | `DATABASE_URL`                          | Best for                                         |
| ---------- | --------------------------------------- | ------------------------------------------------ |
| SQLite     | `sqlite://data/stupefy.db`              | One server with a disk that survives restarts    |
| PostgreSQL | `postgres://user:password@host/stupefy` | Several servers, or a PostgreSQL you already run |
| MongoDB    | `mongodb://host`                        | Several servers, or a MongoDB you already run    |
| D1         | Not used                                | [Cloudflare Workers](#deploy-to-cloudflare) only |

- `sqlite://data/stupefy.db` is relative to where the app starts. `sqlite:///data/stupefy.db`, with three slashes, starts from the root of the disk.
- Do not put a SQLite file on a network drive, or on a host that wipes its disk on restart.
- SQLite and PostgreSQL need the server to run on Bun. On Node.js, only MongoDB works.
- MongoDB always uses the database named `stupefy`. The older `MONGO_URI` and `MONGO_STUPEFY_*` settings still work when `DATABASE_URL` is not set.
- Rooms are deleted about a day after they expire. Switching databases does not move existing rooms.

### Testing the databases

`bun test` always covers SQLite and a local D1. To run the same tests on the others, as CI does, point them at empty databases. **The tests delete every room in them.**

    TEST_MONGO_URL=mongodb://localhost:27017 TEST_POSTGRES_URL=postgres://user:password@localhost/test bun test

## Run With Docker

A [`docker-config.yaml`](docker-config.yaml) file starts both the app and a local MongoDB container.

    docker compose -f docker-config.yaml up --build

The app will be available at [localhost:3000](http://localhost:3000) and MongoDB at `localhost:27017`.

## Deploy With Coolify

[`Dockerfile.coolify`](Dockerfile.coolify) builds one container that runs on Bun and keeps its games in SQLite.

1. Create an application from this repository with the **Dockerfile** build pack, and set the Dockerfile location to `/Dockerfile.coolify`.
2. Set the exposed port to `3000`.
3. Under **Persistent Storage**, add a **volume mount** with the destination path `/data`. **Without it, every deployment deletes all games.**

Use a volume mount rather than a directory mount. The app does not run as root, so it cannot write to a directory owned by root.

To use another database, set `DATABASE_URL` in Coolify. It replaces the SQLite default.

## Deploy to Cloudflare

The app can run on Cloudflare Workers, with its games in a D1 database. Settings are in [`wrangler.jsonc`](wrangler.jsonc).

You need Node.js 22.19 or later, because Cloudflare's Wrangler tool does not fully work on Bun.

The first time:

1. Sign in with `bunx wrangler login`.
2. Create the database with `bunx wrangler d1 create stupefy`.
3. Copy the `database_id` it prints into `wrangler.jsonc`, next to `database_name`. It is not a secret, so you can commit it.

Then, for this and every later deployment:

    bun run cf:deploy

This builds the app, updates the database tables and publishes the Worker. To try it on your own machine first, with a local database, run `bun run cf:preview`.

To deploy from Git with Workers Builds instead, set the build command to `bun run cf:build` and the deploy command to `bun run cf:migrate && bunx wrangler deploy`.

- **Use the Workers Paid plan for public games.** The free plan allows 10 ms of processing per request, and checking a room password alone takes about 27 ms on a development Mac. Free plans also stop at 100,000 requests a day, which is roughly 20 hours of a four-player game, as every open board checks for updates every 3 seconds.
- `DATABASE_URL` is ignored on Cloudflare, and the other databases do not work there.
- An hourly schedule deletes expired rooms.
- To change the tables, add a new file to [`migrations/`](migrations) and make the same change in `utils/storage/sql-rooms.ts`.

## Debug Mode

Players normally see only their own hand and role, plus the Minister's role and those of dead players. To test with open hands, set this environment variable and restart the server:

    NUXT_PUBLIC_DEBUG_MODE=true

It works with `bun run dev` (through `.env`) and with the built Docker image (under `environment:`). The board then shows a warning and a button to show or hide hands.

**Keep it off in public deployments.** It sends every hand, every role and the deck order to every player. It is off by default, and any value other than `true` leaves it off. Players still need their own session to see or change a game.

## Player Sessions

Creating or joining a room gives the browser a private cookie for that seat, valid for seven days. Copying a game's URL to another browser does not carry the seat with it. Room passwords are stored only as salted hashes.

To return to a room, join it again under the same name from the same browser. Leaving a waiting room gives up the seat. The host, who is the first connected player on the list, can remove anyone marked Away.

Rooms and games created before sessions were added cannot be reopened. Create them again under the same name.

## Other Scripts

    bun run build       # Production build
    bun run preview     # Preview production build
    bun run typecheck   # TypeScript type checking
    bun run lint        # Lint with oxlint
    bun run lint:fix    # Auto-fix lint issues
    bun run fmt         # Format with oxfmt
    bun test            # Run tests

## Google Cloud

The app is currently live on Google Cloud. Setup started from the Google Cloud [websocket example](https://github.com/GoogleCloudPlatform/nodejs-docs-samples/tree/master/appengine/websockets#setup), although the app no longer uses websockets.

Two notes regarding the current setup:

1. App Engine runs the app on Node.js, so it needs MongoDB.
2. The `app.yaml` file containing environment variables is excluded from this repo. [`demo-app.yaml`](demo-app.yaml) shows the expected structure.

## Notes on the current status

Some features are still in progress:

- A game nobody finishes keeps its room name until it has been idle for 2 days.

## Rulebook

Players can read the rules at `/rules`, or during a game with the **Rules** button. Card texts are in [`utils/rulebook/card-text.ts`](utils/rulebook/card-text.ts), and card counts and role tables come from the game's own data. When you change a rule, update the rulebook too. [`docs/game-rules.md`](docs/game-rules.md) records the reasoning behind unclear rules.
