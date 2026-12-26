<div align="center">

# Study Guide

**A Claude Code skill that turns a folder of lecture notes into a one-file interactive study game.**

[**Live demo**](https://study-guide.liewjiaen.com) · [User guide](docs/USER_GUIDE.md) · [Implementation](docs/IMPLEMENTATION.md) · [Architecture](docs/ARCHITECTURE.md) · [Decisions](docs/DECISIONS.md)

![HTML](https://img.shields.io/badge/HTML-single_file-E34F26?logo=html5&logoColor=white)
![JavaScript](https://img.shields.io/badge/JavaScript-no_framework-F7DF1E?logo=javascript&logoColor=black)
![Node.js](https://img.shields.io/badge/Node.js-18%2B-5FA04E?logo=nodedotjs&logoColor=white)
![Python](https://img.shields.io/badge/Python-3-3776AB?logo=python&logoColor=white)
![Claude Code](https://img.shields.io/badge/Claude_Code-skill-D97757)

</div>

Slides are easy to re-read and hard to learn from. This project is for a student who has a folder of lecture PDFs and tutorials and wants something to practise with. The skill tells [Claude Code](https://claude.com/claude-code) how to read the whole course and build a game from it: drag exercises, live maths labs, worked examples, a quiz and a tutor that knows the syllabus.

It grew out of **Neuron Quest**, a game built for CEG2003 (Instrumentation and Data Analytics, Singapore Institute of Technology). That game, with the course text removed, is the template in this repo and its worked example.

![Gradient descent playground: drag the line to fit the points, then let gradient descent do it](docs/media/gd.webp)

## Features

**In every game**

- Drag-and-drop exercises where a wrong answer explains what the item really is and why it does not fit.
- A guide on every level that gives hints, not answers. Model answers stay behind a spoiler.
- Tutorial questions shown in full with the diagram they need.
- Plain-language concept tables, LaTeX formulas and diagrams that explain the *why*.
- Typed practice checked with a tolerance, a glossary with a matching game, and an exam quiz with a hint per question.
- Progress that survives a reload, with ✅ Done marks showing what is left.
- Mouse, touch and keyboard control.

**In the worked example (Neuron Quest)**

- 15 tabs: statistics, machine-learning workflow, eight neural-network levels, formulas, glossary, quiz, settings and a start page.
- 44 badges and 115 quiz questions.
- Live labs for the normal distribution, network building, activation functions, backpropagation, gradient descent, convolution and pooling.

**Optional**

- An AI tutor that reads the course text and critiques your current work, using your own API key.
- A Node server that puts the game behind a password, syncs progress between devices and takes the site down on a set date.

| Build a network | Convolution lab |
|---|---|
| ![Dragging neurons, biases and activations onto layer cards](docs/media/build.webp) | ![Sliding a kernel across an input grid with the sum written out](docs/media/conv.webp) |
| **Activation functions** | **Exam quiz** |
| ![Sigmoid curve and derivative with formulas](docs/media/act.webp) | ![A multiple-choice question with hint and Ask AI buttons](docs/media/quiz.webp) |

## Skills demonstrated

| Skill | Where to look |
|---|---|
| Neural-network maths from first principles | Forward pass, chain rule, gradient descent, convolution and pooling in plain JavaScript: [Implementation](docs/IMPLEMENTATION.md#5-algorithms) |
| Interaction design and accessibility | One pointer-event drag engine for mouse and touch with a keyboard fallback: [Implementation](docs/IMPLEMENTATION.md#3-the-drag-engine) |
| Front-end architecture without a framework | Data-driven games, local persistence and sync in [`game-template.html`](skill/template/game-template.html) |
| LLM integration | Prompt caching, streaming, untrusted-output escaping and work snapshots: [Architecture](docs/ARCHITECTURE.md#ai-tutor-request) |
| Server security | Signed sessions, constant-time comparison, a login lockout and a key-holding proxy in [`server.js`](skill/server/server.js) |
| Automation and prompt design | A repeatable build procedure for an agent in [`SKILL.md`](skill/SKILL.md) and an embedding script in [`build_syllabus.py`](skill/scripts/build_syllabus.py) |

## System diagram

```mermaid
flowchart LR
  notes["Course folder<br/>PDFs and tutorials"] --> claude["Claude Code<br/>+ SKILL.md"]
  template["game-template.html<br/>engine + worked example"] --> claude
  claude --> game["Your game<br/>one HTML file"]
  notes --> build["build_syllabus.py<br/>pdftotext"]
  figs["figures/<br/>cropped diagrams"] --> build
  build --> game
  game --> local["Open in a browser<br/>progress in localStorage"]
  game -. "optional" .-> server["Node server<br/>password, sync, AI proxy"]
  server --> db[("MariaDB<br/>one progress row")]
  server --> api["Claude API"]
  local -. "own API key" .-> api
```

## Data flow

1. Claude reads every PDF, lists the topics and questions, and maps each one to a level.
2. It copies the template, keeps the engine and replaces the content.
3. `build_syllabus.py` adds the extracted text (for the tutor) and the cropped figures to the HTML file.
4. In the browser each answer is saved to `localStorage` after 400 ms. When hosted, the same record is also sent to the server.
5. A tutor question carries the system prompt, the course text and, if you allow it, a snapshot of the level you are on.

More detail, with sequence diagrams: [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md).

## Engineering trade-offs

| Choice | Benefit | Cost |
|---|---|---|
| [One HTML file, no build step](docs/DECISIONS.md#1-one-html-file-with-no-build-step) | Opens by double-click and is easy to copy or host | A 1,690-line file that needs section comments to navigate |
| [A worked example as the template](docs/DECISIONS.md#2-a-complete-game-as-the-template) | A new game starts from tested code | Old content has to be replaced with care |
| [Games described by data](docs/DECISIONS.md#3-games-described-by-data) | Every game gets hints, saving and keyboard support | Unusual exercises need their own code |
| [Whole syllabus in the prompt](docs/DECISIONS.md#4-the-whole-syllabus-in-the-prompt) | No search index or vector database | A large prompt, softened by prompt caching |
| [Last write wins, badges merged](docs/DECISIONS.md#5-last-write-wins-with-badges-merged) | Sync is a few lines | Two devices used offline can lose typed answers |
| [Course files never committed](docs/DECISIONS.md#7-course-files-stay-out-of-the-repository) | The repo can be public | The tutor in the bare template has no syllabus |

## Tech stack

| Part | Built with |
|---|---|
| Game | HTML, CSS and JavaScript in one file, inline SVG, [KaTeX](https://katex.org) 0.16.11 from a CDN |
| Tutor | Anthropic and OpenAI browser SDKs, loaded from esm.sh only when used |
| Syllabus builder | Python 3 standard library and `pdftotext` |
| Server | Node.js standard library, MariaDB through a Deployer data API |

## Prerequisites

| To | You need |
|---|---|
| Play the template | A current browser. Formulas need a connection the first time |
| Build a game | [Claude Code](https://claude.com/claude-code), Python 3, `pdftotext` (ships with Git for Windows) |
| Host a game | Node.js 18 or newer |

## Quickstart

Try the worked example:

```bash
git clone https://github.com/nyx-ulrix/computerEngineerStudyGuide
cd computerEngineerStudyGuide
python -m http.server 8770 --bind 127.0.0.1 --directory skill/template
```

Open <http://127.0.0.1:8770/game-template.html>.

Install the skill on Windows:

```powershell
.\install.ps1
```

On macOS or Linux:

```bash
ln -s "$PWD/skill" ~/.claude/skills/lecture-study-game
```

Both link the repo's `skill/` folder into `~/.claude/skills/`, so edits here apply straight away. Then ask Claude Code, for example:

> Make a study game from the lecture notes and tutorials in `C:\Courses\XYZ1234`.

The full walkthrough is in the [user guide](docs/USER_GUIDE.md).

## Configuration

The game needs none. The tutor's provider, model and key are set on its Settings tab. The server reads environment variables such as `SITE_PASSWORD` and `EXPIRES_AT`; see the [reference](docs/REFERENCE.md#server-environment).

> **Set `EXPIRES_AT` when you host a game.** The built-in default is 3 December 2026, which has passed, so without it the server answers every page with "taken down".

## Testing

```bash
cp skill/template/game-template.html skill/server/index.html   # git-ignored
node skill/server/test.js
```

This runs the server against a stand-in database and prints `all server checks passed`. Checks for the game itself are in [Development](docs/DEVELOPMENT.md#checks).

## Deployment

A game is a static file and can be opened directly. To add a password, sync and a server-held key, use [`skill/server/`](skill/server/README.md) and follow [Hosting a game](docs/USER_GUIDE.md#host-a-game).

## Project structure

```text
skill/
  SKILL.md                      instructions Claude follows
  template/game-template.html   engine and worked example
  scripts/build_syllabus.py     embeds PDF text and figures
  server/                       optional Node server and its tests
docs/                           documentation and screenshots
demo/                           a small sample game, its notes and an answer check
install.ps1                     links the skill on Windows
CLAUDE.md                       rules for working on this repo
```

## Documentation

| Document | Contents |
|---|---|
| [User guide](docs/USER_GUIDE.md) | Build, play and host a game |
| [Architecture](docs/ARCHITECTURE.md) | Components, build, sync and tutor flows |
| [Implementation](docs/IMPLEMENTATION.md) | Every module and algorithm, step by step |
| [Reference](docs/REFERENCE.md) | Game data formats, saved data, server routes and settings |
| [Decisions](docs/DECISIONS.md) | What was chosen and what it costs |
| [Development](docs/DEVELOPMENT.md) | Changing the engine, checks and rules |
| [Troubleshooting](docs/TROUBLESHOOTING.md) | Common problems and known limits |
| [SKILL.md](skill/SKILL.md) | The full build procedure and requirements list |

## Course material

Lecture PDFs and games with embedded course text stay out of this repo (see [`.gitignore`](.gitignore)). Build games in your course folder, not here. The template keeps four cropped figures that its questions cannot be answered without; they belong to the CEG2003 course.
