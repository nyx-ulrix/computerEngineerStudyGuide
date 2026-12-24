# Decisions

Written from the code, its comments and the commit history. Each entry gives the context, the decision and what follows from it.

| # | Decision | Date |
|---|---|---|
| 1 | [One HTML file with no build step](#1-one-html-file-with-no-build-step) | 2 Dec 2026 |
| 2 | [A complete game as the template](#2-a-complete-game-as-the-template) | 2 Dec 2026 |
| 3 | [Games described by data](#3-games-described-by-data) | 2 Dec 2026 |
| 4 | [The whole syllabus in the prompt](#4-the-whole-syllabus-in-the-prompt) | 2 Dec 2026 |
| 5 | [Last write wins, with badges merged](#5-last-write-wins-with-badges-merged) | 2 Dec 2026 |
| 6 | [One password and one progress row](#6-one-password-and-one-progress-row) | 2 Dec 2026 |
| 7 | [Course files stay out of the repository](#7-course-files-stay-out-of-the-repository) | 2 and 20 Dec 2026 |

Dates are when the choice reached this repo. The original game was built elsewhere before that.

## 1. One HTML file with no build step

**Context.** A game is generated per course and used by one student, often straight from a folder.

**Decision.** Markup, styles, engine, content, figures and syllabus live in one file, with no framework. Only KaTeX and the AI libraries are fetched, and only when needed.

**Consequences.** It opens by double-click, copies as one file and needs no toolchain. The file is long and compact, so section comments are the main way to find things.

## 2. A complete game as the template

**Context.** The owner's feedback on Neuron Quest had already shaped the engine and the level layout.

**Decision.** Ship the finished game with its course text stripped, and tell Claude to keep the engine and replace the content. `SKILL.md` gives the reason: so the first version of a new game already has everything asked for last time.

**Consequences.** New games start from working code with examples of every exercise type. Old content must be removed carefully, and engine fixes made in a game have to be copied back by hand.

## 3. Games described by data

**Context.** The rules ask every level for the same things: saving, hints, explanations, keyboard control and a spoiler.

**Decision.** `sortGame`, `reorderGame` and `practice` take a plain object. The function provides the behaviour.

**Consequences.** Adding an exercise is mostly writing good explanations. One fix reaches every game. Labs such as gradient descent do not fit the pattern and are written individually.

## 4. The whole syllabus in the prompt

**Context.** The tutor must answer in the course's own terms.

**Decision.** Send all the extracted course text as part of the system prompt and mark it for prompt caching, instead of building a search index.

**Consequences.** No retrieval step can miss a page, and there is nothing to host. The first question in a chat costs more; the Settings tab shows the estimated size and lets the student switch the text off.

## 5. Last write wins, with badges merged

**Context.** One student uses several devices, usually one at a time.

**Decision.** Each save carries `updatedAt`. The newer copy replaces the older one, except that badges from both are kept.

**Consequences.** Sync is two short functions and one database row. If two devices are used offline, the older one's typed answers and placements are lost, but no badge is.

## 6. One password and one progress row

**Context.** The code comment states that one person uses the site.

**Decision.** A shared site password instead of accounts, a 400-day session renewed on each visit, and a single `owner` row.

**Consequences.** Each device signs in once. Anyone with the password shares, and can overwrite, the same progress. Hosting it for a class would need accounts.

## 7. Course files stay out of the repository

**Context.** The repo is public and lecture material belongs to the school.

**Decision.** PDFs, `syllabus/` and built games are git-ignored. The template keeps an empty syllabus placeholder. Four cropped figures stay because their questions cannot be answered without them; this was decided on 2 December, after they had first been removed.

**Consequences.** The repo can be shared. The template's tutor knows only the course outline until a syllabus is embedded.
