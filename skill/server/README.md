# Neuron Quest

CEG2003 study game (`index.html`) plus a small Node server (`server.js`, no dependencies) that:

- asks for a site password (`SITE_PASSWORD`; 10 wrong tries lock an address out for 15 minutes);
- saves progress in one shared row in the Deployer project's MariaDB (table `nq_progress`, created automatically);
- proxies the AI tutor so the Claude key stays on the server;
- takes itself down at `EXPIRES_AT`: every page then answers 410 with a "taken down" notice.

> **Set `EXPIRES_AT` before you deploy.** The default in `server.js` is 3 December 2026, 2 pm Singapore time. That date has passed, so without the variable the site is closed from the start.

The server reads `index.html` from this folder when it starts, so copy a game here first (the file is git-ignored). The template will do:

```bash
cp ../template/game-template.html index.html
npm test
AUTH_DISABLED=1 EXPIRES_AT=2099-01-01 npm start      # http://localhost:3000, no password
```

`AUTH_DISABLED=1` is for local testing only. Routes, status codes and limits are in the [reference](../../docs/REFERENCE.md#server-routes).

## Environment variables (set in Deployer → app → Settings → Environment)

| Variable | Secret? | What |
|---|---|---|
| `SITE_PASSWORD` | **yes** | the password that opens the site |
| `ANTHROPIC_API_KEY` | **yes** | server-held Claude key |
| `PROGRESS_SOURCE_ID` | no | the MariaDB data source id in the Deployer project |
| `EXPIRES_AT` | no | takedown time (ISO 8601); needed now that the default has passed |
| `SESSION_SECRET` | **yes**, optional | signs the session cookie; derived from the password when unset |
| `PORT` | no, optional | port to listen on (default 3000) |

`DEPLOYER_URL`, `DEPLOYER_API_KEY` and `DEPLOYER_PROJECT_ID` are injected by Deployer when the project's service key is attached to the app.

The game's source of truth is `ANN-Minigame.html` in the course folder; copy it here as `index.html` before pushing.
