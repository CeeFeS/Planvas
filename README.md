<div align="center">

<img src="./public/logo.svg" width="88" height="88" alt="Planvas logo" />

# Planvas

**Paint who does what, when, and at what capacity.**

[![Built with Next.js](https://img.shields.io/badge/Built%20with-Next.js%2014-black?style=flat-square&logo=next.js)](https://nextjs.org/)
[![Backend: PocketBase](https://img.shields.io/badge/Backend-PocketBase-blue?style=flat-square)](https://pocketbase.io/)
[![Docker Ready](https://img.shields.io/badge/Docker-Ready-2496ED?style=flat-square&logo=docker&logoColor=white)](https://www.docker.com/)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg?style=flat-square)](https://opensource.org/licenses/MIT)
![Version](https://img.shields.io/badge/Version-0.12.0-green?style=flat-square)

</div>

Planvas is a self-hosted resource planner. You paint allocations onto a timeline — day, week, month or year — and read the load straight from the grid. It stays small on purpose: no dependency graph and no ticket tracker, just the plan.

People, rooms, vehicles, budget lines: a row is any resource you need to place in time. Colors separate plans, teams or “target vs. actual”. The same person’s rows roll up into a summary, and anything over 100% turns red.

## Screenshots

### Planning grid

Week view of a relaunch. Shade is the percentage, color is the brush. The dotted column is today. Notes are Markdown, so `- [ ]` tasks can be ticked in the cell. Avatars are teammates in this plan right now. The summary adds a person up across tasks — the red cells are over 100%.

![Planning grid with painted allocations, Markdown notes, live presence and a resource summary](./screenshots/planning-grid.png)

### Projects

Every plan shows its priority, date range, resolution and owner. A plan someone shared with you is marked.

![Project dashboard with priorities and a shared plan](./screenshots/projects.png)

### Brush

Five base colors, your own colors, and percentage presets. They are stored on your account. Keys `1`–`9` and `0` select a preset; `[` and `]` or the scroll wheel cycle them.

A resource can also have its own color: click the dot in front of its name. The color belongs to the name, so every “Anna” in the plan shares it, and a new “Anna” picks it up. Those rows then always paint in that color, whatever the brush base color is; the brush bar and the cursor preview switch to it while you hover such a row. Cells painted earlier keep their color unless you tick “recolor existing allocations”.

<p align="center">
  <img src="./screenshots/brushes.png" width="420" alt="Brush editor with base colors, custom colors and percentage presets" />
</p>

### Sharing

Give someone view or edit access. The same dialog turns on a public view-only link (no account) and downloads a CSV — one row per allocation.

<p align="center">
  <img src="./screenshots/sharing.png" width="640" alt="Share dialog with view and edit access for two people" />
</p>

## Features

**Planning**

- Click and drag to paint. Click the same cell again to clear it.
- Optional color per resource name; it overrides the brush color on those rows.
- Day, week, month or year. The current period stays centered; paging moves a full window.
- Project priorities: Immediate, High, Medium, Low, On hold.
- Custom columns with Markdown. Checkboxes toggle in the rendered cell.
- One level of subtasks.
- Per-column filters, including select all / clear.
- Task, resource and custom columns size to their content. Drag an edge to override, double-click it to go back to automatic.
- Sticky headers and frozen columns while you scroll.
- Resource summary with a min/max band and a highlight when a period is over or under.

**Together**

- Live updates over PocketBase, plus who is in the plan right now.
- Share a project as view or edit.
- Public view-only link at `/share/[token]`.
- CSV export from the share dialog.

**Users and roles**

- The first account becomes the administrator. After that only admins create accounts; there is no open sign-up.
- **Settings → Administration**: add, edit and delete users, set a new password, grant or revoke the admin role.
- Deleting a user hands their projects to someone you pick (yourself by default).
- Admins see and edit every project, can change its owner and manage who it is shared with.
- There is always at least one admin, and no one can remove their own role or account.
- Everyone can change their name and password under **Settings → Profile**.

**Automation**

- REST API under `/api/v1` for projects, tasks, resources, allocations, columns and sharing.
- MCP server at `/mcp`, so AI assistants can read and paint plans.
- Both act with your account’s rights, and open grids update live.
- Built-in reference at `/docs` with examples, a request console and MCP client setup; OpenAPI 3.1 at `/api/v1/openapi.json`.

**The app**

- English and German.
- Light, dark, or follow the system.
- Desktop and tablet.
- One Docker Compose stack for production: nginx, Next.js, PocketBase, SQLite on a volume.

## Develop

Node.js 18+ and Docker.

```bash
git clone https://github.com/CeeFeS/Planvas.git
cd Planvas
npm install

# Browser talks to PocketBase directly in dev.
printf 'NEXT_PUBLIC_POCKETBASE_URL=http://127.0.0.1:8090\n' > .env.local

npm run pocketbase:start   # http://127.0.0.1:8090  (migrations run on boot)
npm run dev                # http://localhost:3000
```

The first visit is a setup screen: create the admin account and start a plan. PocketBase data stays in the Docker volume `tinyplanvas_pocketbase_data`.

`npm run pocketbase:stop` stops PocketBase. `npm run pocketbase:reset` asks for confirmation, then deletes the volume.

## Self-host

```bash
git clone https://github.com/CeeFeS/Planvas.git
cd Planvas
docker compose up -d --build
```

Open `http://your-server/` (port 80, or `APP_PORT` in a `.env` file). Leave `NEXT_PUBLIC_POCKETBASE_URL` empty so the browser uses the same origin; nginx routes `/api` to PocketBase, except the Planvas API under `/api/v1`. The setup screen creates the first admin.

```
nginx :80
  ├─ Next.js :3000      (app, /api/v1, /mcp)
  └─ PocketBase :8080 → SQLite volume
```

<details>
<summary>Server, environment, backup</summary>

- Linux, Docker Engine 24+, Compose v2
- 1 GB RAM (2 GB is more comfortable), 10 GB disk

```env
APP_PORT=80
# Empty = same origin through nginx. Set only if the browser must call PocketBase elsewhere.
NEXT_PUBLIC_POCKETBASE_URL=
```

The volume is named `tinyplanvas_pocketbase_data` (from the project’s former name) so an existing install keeps its data.

```bash
# Backup
docker run --rm -v tinyplanvas_pocketbase_data:/data -v "$(pwd)":/backup alpine \
  tar czf /backup/pb_backup.tar.gz /data

# Restore (stop the stack first)
docker run --rm -v tinyplanvas_pocketbase_data:/data -v "$(pwd)":/backup alpine \
  tar xzf /backup/pb_backup.tar.gz -C /
```

</details>

## REST API and MCP

The full reference lives in the app: **Settings → API & MCP → Open documentation** (`/docs`). It lists every endpoint and MCP tool with schemas and code samples, runs requests with your session, and generates client configs for Cursor, Claude, VS Code and others. Tools like Postman or code generators can import `/api/v1/openapi.json`.

Log in once and send the token as `Authorization: Bearer …`. Tokens last about 7 days; `POST /api/v1/auth/refresh` returns a new one.

```bash
TOKEN=$(curl -s -X POST http://your-server/api/v1/auth/login \
  -H 'Content-Type: application/json' \
  -d '{"email":"you@example.com","password":"…"}' | jq -r .token)

curl -H "Authorization: Bearer $TOKEN" http://your-server/api/v1/projects

# Paint Anna at 50% for every slot in March (ids from GET /api/v1/projects/:id)
curl -X PUT -H "Authorization: Bearer $TOKEN" -H 'Content-Type: application/json' \
  -d '{"from":"2027-03-01","to":"2027-03-31","percentage":50}' \
  http://your-server/api/v1/resources/RESOURCE_ID/allocations
```

Dates are `YYYY-MM-DD`; any date inside a slot addresses that slot, weeks start on Monday.

<details>
<summary>Endpoints</summary>

| | |
|---|---|
| Auth | `POST /auth/login`, `POST /auth/refresh`, `GET /me`, `GET /health` |
| Projects | `GET` `POST /projects` (admins: `?all=true`), `GET` `PATCH` `DELETE /projects/:id` (`GET` returns the full tree) |
| Reports | `GET /projects/:id/utilization?from&to`, `GET /projects/:id/export.csv?lang=en\|de` |
| Tasks | `POST /projects/:id/tasks`, `PATCH` `DELETE /tasks/:id` (`parent_id` moves a task) |
| Resources | `POST /tasks/:id/resources`, `PATCH` `DELETE /resources/:id`, `PUT /resources/:id/color` |
| Allocations | `PUT` `DELETE /resources/:id/allocations` with `dates` or `from`/`to` (`DELETE` also takes `all`) |
| Columns | `POST /projects/:id/columns`, `PATCH` `DELETE /columns/:id`, `PUT /columns/:id/values` |
| Sharing | `PUT` `DELETE /projects/:id/share-link`, `GET` `PUT /projects/:id/members`, `DELETE /projects/:id/members/:userId`, `PUT /projects/:id/owner` |
| Users (admins) | `GET` `POST /users`, `PATCH /users/:id`, `DELETE /users/:id?transfer_to=…` |

All paths start with `/api/v1`. Errors come back as `{ "error": { "status", "message", "details" } }`.

</details>

The MCP server speaks Streamable HTTP at `/mcp` and offers the same operations as tools (`list_projects`, `get_project`, `set_allocations`, `get_utilization`, …). Add it to your client with the token as a header:

```json
{
  "mcpServers": {
    "planvas": {
      "url": "http://your-server/mcp",
      "headers": { "Authorization": "Bearer YOUR_TOKEN" }
    }
  }
}
```

## Stack

| | |
|---|---|
| Frontend | Next.js 14, React 18, TypeScript, Tailwind CSS |
| State | Zustand |
| Backend | PocketBase, SQLite |
| Deploy | Docker Compose, nginx |

```
src/app            Next.js routes (dashboard, project, public share, /docs, /api/v1, /mcp)
src/components     grid, brush, sharing, auth
src/lib            API client, planning rules, i18n, types
src/server         REST and MCP service layer
pocketbase         migrations, hooks and PocketBase image
nginx              reverse proxy
```

## Roadmap

Already in: dark mode, public links, CSV export, priorities, custom columns, filters, resource colors, REST API and MCP, user management.

Not yet: PDF and Excel export, long-lived API keys. Ideas past that — calendar sync, utilization charts, overallocation notices — belong in a GitHub issue.

## Contributing

Bug reports, ideas and pull requests are welcome. Please open an issue first for anything large.

## License

[MIT](LICENSE)

<div align="center">

[Report a bug](https://github.com/CeeFeS/Planvas/issues) · [Request a feature](https://github.com/CeeFeS/Planvas/issues)

</div>
