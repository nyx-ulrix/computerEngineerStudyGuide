# Development

[`CLAUDE.md`](../CLAUDE.md) holds the working rules for this repo. This page covers setup, changes and checks.

## Preview the template

```bash
python -m http.server 8770 --bind 127.0.0.1 --directory skill/template
```

Open <http://127.0.0.1:8770/game-template.html>. Add `?v=2` after an edit if the browser shows an old copy. The same server is defined in [`.claude/launch.json`](../.claude/launch.json).

## Where to change things

| To | Edit |
|---|---|
| Change how games are built | [`skill/SKILL.md`](../skill/SKILL.md) section 3 for levels, section 4 for the tutor |
| Fix or extend the engine | The sections marked `// ====` in the template |
| Change the worked example | The sections marked `// ----` |
| Record a pitfall | "Pitfalls met last time" in `SKILL.md` |
| Change the server | `server.js` **and** `test.js` in [`skill/server/`](../skill/server) |

The skill folder is linked, not copied, so a saved edit is live in Claude Code at once.

### Add an exercise

1. Pick the closest [game type](REFERENCE.md#game-data-formats) and write its data. Give every item a `why`.
2. Use a new, unique `id`. It is the badge id and the save key.
3. Add the id to `tabOf` so the tab's done mark counts it.
4. Add it to the level with `card(...)`.
5. If it adds a quiz question, add its hint to `QH` in the same position.

## Checks

**Server**

```bash
cp skill/template/game-template.html skill/server/index.html
node skill/server/test.js
```

Expected: `all server checks passed`. The copy is git-ignored; do not commit it.

**Run the server locally**

```bash
AUTH_DISABLED=1 EXPIRES_AT=2099-01-01 PORT=3000 node skill/server/server.js
```

**Game syntax**

Save the longest `<script>` in the template to a `.js` file outside the repo and run `node --check` on it.

**Game behaviour**

There is no automated test. Follow section 6 of [`SKILL.md`](../skill/SKILL.md): no console errors, every game solvable, progress survives a reload, and no overflow at 320, 375, 768 and 1440 px.

## The demo game

[`demo/`](../demo) holds one small finished game, Bit Builder, made from the template and the short notes in [`demo/notes.md`](../demo/notes.md). It is a static folder with no build step:

```bash
python -m http.server 8771 --bind 127.0.0.1 --directory demo
```

Open <http://127.0.0.1:8771/>. To host it, serve the `demo/` folder.

- `index.html` is the game. Edit it directly. Its notes block must match `notes.md`.
- `katex/` is a local copy of KaTeX 0.16.47 (MIT), so the page makes no outside calls.
- The AI tutor and the server sync are removed, because they need a key and a server. Settings says so. Progress stays in `localStorage` under `bit-builder-save`.
- After any change to the content, run `node demo/check.js`. It works out every quiz, drag-game and generated answer a second way.

## Before committing

- `git diff --cached --stat` shows no PDF, no `syllabus/` file and no built game.
- The template still contains `(filled by scripts/build_syllabus.py)`.
- No keys, passwords, project ids or personal details.
- Every `FIG` image is used by a question.
