# Architecture

Four parts work together. Only the game is needed to study; the others build or host it.

| Part | File | Runs |
|---|---|---|
| Skill | [`skill/SKILL.md`](../skill/SKILL.md) | In Claude Code, while a game is being built |
| Game | [`skill/template/game-template.html`](../skill/template/game-template.html) | In the browser |
| Syllabus builder | [`skill/scripts/build_syllabus.py`](../skill/scripts/build_syllabus.py) | Once per build, on the author's computer |
| Server | [`skill/server/server.js`](../skill/server/server.js) | Optional, on a host |

## Inside the game

```mermaid
flowchart TB
  subgraph content["Content, replaced per course"]
    levels["Level sections"]
    bank["BANK and QH<br/>quiz and hints"]
    text["FORMULAS, GLOSS,<br/>GUIDES, CONCEPTS"]
    embedded["Syllabus text and FIG images"]
  end
  subgraph engine["Engine, kept"]
    games["sortGame, reorderGame, practice"]
    drag["Drag engine"]
    draw["drawNet, plot, chainSvg, tex"]
    save["SAVE, store, win"]
    tutor["askAI, snapshot, chat panel"]
    sync["syncPush, syncPull"]
  end
  levels --> games
  levels --> draw
  games --> drag
  games --> save
  bank --> save
  embedded --> tutor
  save --> sync
```

Each level is a self-contained function that builds its own elements and adds them to its tab. Levels never call each other. They share the engine and the saved record.

## Building a game

```mermaid
sequenceDiagram
  actor Student
  participant Claude as Claude Code
  participant Folder as Course folder
  participant Script as build_syllabus.py
  Student->>Claude: Make a study game from this folder
  Claude->>Folder: Read every lecture and tutorial
  Claude->>Claude: List topics, terms, formulas and questions
  Claude->>Folder: Copy the template as a new game
  Claude->>Folder: Replace the content, crop needed figures
  Claude->>Script: Run with the game and course paths
  Script->>Folder: Embed PDF text and figures
  Claude->>Claude: Check syntax and test in a browser
  Claude-->>Student: One HTML file
```

## Saving and syncing

```mermaid
sequenceDiagram
  participant Page as Game
  participant Local as localStorage
  participant Server as Node server
  participant DB as MariaDB
  Page->>Page: store(section, key, value)
  Note over Page: wait 400 ms for more changes
  Page->>Local: Write nq-save
  opt Hosted and signed in
    Page->>Server: PUT /api/progress
    Server->>DB: Update the owner row, insert if missing
  end
  Note over Page: later, when the tab becomes visible
  Page->>Server: GET /api/progress
  Server-->>Page: updatedAt and data
  alt Server copy is newer
    Page->>Local: Take it, keep badges earned here
    Page->>Page: Reload
  else This device is newer
    Page->>Server: PUT /api/progress
  end
```

Opened as a file, the game never calls the server and works from `localStorage` alone.

## AI tutor request

```mermaid
sequenceDiagram
  actor Student
  participant Page as Game
  participant Proxy as Node server
  participant API as Claude API
  Student->>Page: Ask, or press Critique my work
  Page->>Page: Add a snapshot of the level if sharing is on
  alt Own key in Settings
    Page->>API: Stream request from the browser
  else Key held by the server
    Page->>Proxy: POST /api/anthropic/v1/messages
    Proxy->>API: Same body with the key added
    API-->>Proxy: Stream
  end
  API-->>Page: Text as it is written
  Page->>Page: Escape HTML, then render tables and bold
```

- The system prompt holds the course conventions, the tutoring rules and the whole syllabus, marked for prompt caching so later questions reuse it.
- A snapshot contains the visible text (at most 15,000 characters), typed values, and which placed chips were marked right or wrong.
- Model output is treated as untrusted. It is escaped before any formatting is applied.
- OpenAI also works with your own key. The server only proxies Claude.

## Server

One Node process with no packages. It reads `index.html` once at start, keeps a gzip copy in memory and answers a handful of [routes](REFERENCE.md#server-routes).

```mermaid
flowchart TB
  req["Request"] --> health{"/healthz?"}
  health -- yes --> ok["200 with expired flag"]
  health -- no --> exp{"Past EXPIRES_AT?"}
  exp -- yes --> gone["410 taken down"]
  exp -- no --> auth{"/auth/ route?"}
  auth -- yes --> login["Login or logout"]
  auth -- no --> session{"Valid session cookie?"}
  session -- no --> deny["Login page, or 401 for the API"]
  session -- yes --> route["Game, progress or AI proxy"]
```

### Security

| Risk | Handling |
|---|---|
| Guessing the password | 10 wrong tries from one address lock it out for 15 minutes |
| Timing attacks | Password hashes and signatures are compared in constant time |
| Forged sessions | Cookie signed with HMAC-SHA256; `HttpOnly`, `Secure`, `SameSite=Lax` |
| Leaking the Claude key | The key stays on the server; only `/v1/messages` is proxied |
| Large uploads | Bodies over 8 MB are refused |
| SQL injection | The only value placed in SQL text is a hex SHA-256 hash |

The lockout trusts the `cf-connecting-ip` and `x-forwarded-for` headers, so the server belongs behind a proxy that sets them. The lockout is held in memory and resets on restart.
