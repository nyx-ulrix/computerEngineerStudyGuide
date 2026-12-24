# Reference

- [Game data formats](#game-data-formats)
- [Saved data](#saved-data)
- [Engine functions](#engine-functions)
- [Syllabus builder](#syllabus-builder)
- [Server routes](#server-routes)
- [Server environment](#server-environment)
- [Keyboard](#keyboard)

## Game data formats

### `sortGame`

```js
sortGame({
  id: 'learn-types',                 // unique; also the badge id
  prompt: 'Drag each task…',
  items: [{ id, t, bin, why, hint }],  // bin: one id, a list of ids, or null for a distractor
  bins:  [{ id, label, desc, hint, cap }], // cap: most chips the box holds
  explain: '<p>Model answer…</p>',   // behind the spoiler button
  hint: 'General hint',
  noSave: false,
})
```

With `clone: true`, chips are copied and each box carries `answer: [ids]` and an `optional: [ids]` list instead of items carrying `bin`.

### `reorderGame`

```js
reorderGame({ id, prompt, items: ['first', 'second'], whys: ['why it is first', '…'], explain })
```

`items` is written in the correct order. The game shuffles it.

### `practice`

```js
practice(id, [[prompt, answer, tolerance, hint]], intro)
```

### Other content

| Name | Shape |
|---|---|
| `TABS` | Tab id and title, in order |
| `BANK` | `[ref, question, options, correctIndex, explanation]`, or `[ref, question, number, tolerance, explanation]` for a typed answer |
| `QH` | One hint per `BANK` entry, same order |
| `GLOSS` | `[term, definition, sourceKey]`; `GSRC` names the sources |
| `GUIDES` | `{tab: {look: [...], hints: [...]}}` |
| `CONCEPTS` | `{tab: [[concept, explanation]]}` |
| `tabOf` | Badge ids that make each tab complete |
| `FIG` | `{name: dataUrl}`, written by the syllabus builder |

## Saved data

Browser storage keys:

| Key | Where | Holds |
|---|---|---|
| `nq-save` | `localStorage` | All progress |
| `nq-ai` | `sessionStorage`, or `localStorage` with "remember" | Tutor provider, model, key and options |
| `neuronquest.aiPanelWidth` | `localStorage` | Tutor panel width |

Sections of `nq-save`:

| Section | Holds |
|---|---|
| `badges` | Earned badge ids |
| `games` | Chip placements and whether they were checked |
| `order` | Row order in ordering games |
| `inputs`, `checks` | Typed answers and whether they were checked |
| `quiz`, `quizRight` | Current run; question indices answered correctly at least once |
| `net`, `ui` | The network being built; small interface choices |
| `chat` | The last 40 tutor messages |
| `updatedAt` | Milliseconds; decides which copy is newer |

Settings can download this record as JSON and load it again. A file without `badges` is refused.

## Engine functions

| Function | Purpose |
|---|---|
| `h(tag, attrs, ...children)` | Create an element |
| `draggable(el, data)`, `zone(el, onDrop, label)` | Join the drag engine |
| `store(section, key, value)`, `win(id)`, `markDone(el, id)` | Save, award a badge, show ✅ Done |
| `card`, `refs`, `model`, `figure` | Layout, source tags, spoiler, course figure |
| `tex(src, display)` | Render LaTeX |
| `drawNet`, `netStats`, `netTables`, `netEquations` | Views of a network array |
| `gdRun(rate, steps, m, b, onStep)` | Gradient descent on the lecture data |

## Syllabus builder

```bash
python skill/scripts/build_syllabus.py <game.html> <course folder> [--skip "file.pdf" ...]
```

| Input | Result |
|---|---|
| Every `.pdf` under the folder | Text in the `syllabus` element, lectures first |
| `.webp`, `.png`, `.jpg` in `<course folder>/figures/` | `FIG` entries named after each file |

It prints the number of documents, characters, estimated tokens and figures. It replaces the previous syllabus and figures each time, so it is safe to run again.

## Server routes

| Route | Reply |
|---|---|
| `GET /healthz` | 200 `{ok, expired}`, always available |
| `GET /auth/login` | Password page |
| `POST /auth/login` | 302 with a session cookie; 401 wrong password; 429 locked out; 503 no password configured |
| `/auth/logout` | Clears the cookie |
| `GET /`, `/index.html` | The game (gzip when accepted); renews the session |
| `GET /api/me` | `{user, ai: {anthropic}, sync, expiresAt}` |
| `GET /api/progress` | `{updatedAt, data}`; 404 `none_yet` |
| `PUT /api/progress` | Body `{updatedAt: number, data: string}`; 200, or 422 `bad_body` |
| `POST /api/anthropic/v1/messages` | The Claude reply, streamed |

Shared errors: 401 `signed_out`, 410 after the takedown date, 413 over 8 MB, 502 for an upstream failure, 503 when sync or the Claude key is not configured.

Progress table:

```sql
CREATE TABLE nq_progress (id CHAR(64) PRIMARY KEY, updated_at BIGINT NOT NULL, data LONGTEXT NOT NULL)
```

## Server environment

| Variable | Needed for | Default |
|---|---|---|
| `SITE_PASSWORD` | Signing in | None; the site stays closed |
| `EXPIRES_AT` | Takedown time, ISO 8601 | 3 December 2026, 14:00 SGT (already passed) |
| `ANTHROPIC_API_KEY` | Tutor without a personal key | Tutor needs the student's key |
| `PROGRESS_SOURCE_ID` | Sync | Sync off |
| `DEPLOYER_URL`, `DEPLOYER_API_KEY`, `DEPLOYER_PROJECT_ID` | Sync; injected by the hosting platform | Sync off |
| `SESSION_SECRET` | Signing cookies | Derived from the password |
| `AUTH_DISABLED=1` | Local testing without a password | Off |
| `PORT` | Listening port | 3000 |

## Keyboard

| Key | Action |
|---|---|
| Tab, then Enter or Space | Pick up a chip; Enter on a box drops it |
| Up, Down, Home, End | Move a focused row in an ordering game |
| Left, Right | Switch tabs when the tab bar has focus; nudge a focused handle (Up and Down in the gradient descent lab) |
| 1 to 4 | Answer a multiple-choice question |
| `/` or Ctrl+F | Search on the Formulas and Glossary tabs |
| Esc | Cancel or close the topmost thing, then return to Start |
