# Running DeedTree on Replit

## Development

- Use Node.js 22 or newer. Node 22 enables the built-in SQLite database used by the local setup.
- Install the locked dependencies with `npm ci`.
- Click **Run** to build the frontend and start the full-stack server.
- The Replit preview uses port `5000`. The API health check is available at `/api/health`.
- The server uses PostgreSQL when `DATABASE_URL` is available. Otherwise, it uses built-in SQLite and stores data in `server/data/deedtree.sqlite`.

For local development with Vite hot reload, run `npm run dev` and `npm run server` in separate terminals.
