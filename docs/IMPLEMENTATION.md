# Implementation

How the worked example, Neuron Quest, is built. File references are to [`skill/template/game-template.html`](../skill/template/game-template.html) unless another file is named.

- [1. Problem](#1-problem)
- [2. Page structure and saved state](#2-page-structure-and-saved-state)
- [3. The drag engine](#3-the-drag-engine)
- [4. Exercise types](#4-exercise-types)
- [5. Algorithms](#5-algorithms)
- [6. Quiz and glossary](#6-quiz-and-glossary)
- [7. AI tutor](#7-ai-tutor)
- [8. Syllabus builder](#8-syllabus-builder)
- [9. Server](#9-server)
- [10. Edge cases](#10-edge-cases)
- [11. Testing and results](#11-testing-and-results)
- [12. Limitations](#12-limitations)

## 1. Problem

CEG2003 covers statistics, machine-learning workflow and neural networks. Most tutorial questions ask for a drawing, an ordering, a classification or a calculation. A static quiz can only mark such an answer right or wrong. The game has to:

1. let the student do the task (place, order, draw, calculate);
2. say *why* something is wrong without giving the answer;
3. use the course's own notation, such as counting the input layer as Layer 1;
4. work offline from one file and remember everything.

## 2. Page structure and saved state

`h(tag, attrs, ...children)` creates every element. `TABS` lists the 15 tabs, `show(id)` switches between them and the URL hash (`#gd`) selects one directly.

All progress is one object, `SAVE`, stored under `nq-save` in `localStorage`. [Reference](REFERENCE.md#saved-data) lists its sections.

```text
store(section, key, value):
    SAVE[section][key] = copy of value
    SAVE.updatedAt = now
    restart a 400 ms timer
    when it fires: write SAVE to localStorage, then push to the server if signed in
```

The timer groups a burst of typing into one write. `win(id)` records a badge once and adds 10 XP. A tab is marked done when every badge listed for it in `tabOf` is earned.

## 3. The drag engine

One set of document-level pointer listeners serves every draggable item, so mouse and touch share one path.

```mermaid
stateDiagram-v2
  [*] --> Idle
  Idle --> Pressed: pointerdown on a chip
  Pressed --> Picked: released before moving 5 px
  Pressed --> Dragging: moved 5 px
  Dragging --> Idle: pointerup, drop on the zone below
  Dragging --> Idle: Esc or pointercancel
  Picked --> Idle: click or Enter on a zone
  Picked --> Idle: Esc or same chip again
```

- **Dragging.** After 5 px the chip is cloned as a "ghost" that follows the pointer. `document.elementFromPoint` finds the nearest `[data-drop]` ancestor under it, which is highlighted.
- **Dropping.** Each zone stores its own drop function. The engine knows nothing about the game it serves.
- **Keyboard.** Enter or Space on a chip picks it up; Enter on a zone drops it. Changes are announced through a live region.
- A completed drag also fires a click in the browser. A one-tick flag stops that click from picking the chip up again.

## 4. Exercise types

### Sorting: `sortGame(cfg)`

Chips go into boxes. The exercise is pure data: items, boxes, and the text that explains each item. There are two modes:

| Mode | State | Correct when |
|---|---|---|
| Move (default) | `place[item] = box` | Each item is in one of its allowed boxes, and distractors are left out |
| Clone | `sets[box] = [items]` | Each box holds all required items and nothing outside required + optional |

`problems()` compares the state with the answer and returns typed problems: `wrong`, `distractor`, `unplaced`, `extra`, `missing`. **Check** and **Hint** both use this list, so they cannot disagree. For a wrong chip the feedback joins the meaning of the box with the item's own `why`.

Checking `n` items is O(n · b) for `b` boxes. Both are small.

### Ordering: `reorderGame(cfg)`

The state is a permutation. While a row is dragged, the target index is the start index plus the distance moved divided by the row height, clamped to the list. Rows in between slide by one row height to show the gap. Up, Down, Home and End move the focused row.

- The starting shuffle repeats until it differs from the answer.
- Rows with identical text (two pooling layers, for example) count as interchangeable.
- A saved order is used only if it is still a valid permutation of the current rows.

### Typed answers: `practice(id, rows)`

Each row has a prompt, a value, a tolerance and a hint. An answer is right when `|typed − value| ≤ tolerance`. A wrong answer shows the hint, never the number. A separate button reveals the answers.

## 5. Algorithms

### Normal distribution (Level A)

P(a ≤ x ≤ b) = Φ((b − X)/σ) − Φ((a − X)/σ), with Φ(z) = ½(1 + erf(z/√2)). JavaScript has no `erf`, so the game uses the Abramowitz and Stegun approximation 7.1.26, a five-term polynomial in `t = 1/(1 + 0.3275911x)` times `e^(−x²)`. The two bounds are draggable handles on the curve.

### Network diagram and equations (Level 2)

A network is an array of layers, `{n, act, bias}`. Four functions read the same array, so the picture, the table and the equations always agree:

| Function | Output |
|---|---|
| `drawNet` | SVG. Layers are evenly spaced columns; neurons are centred in each. Weight labels are drawn up to 24 edges and placed at different points along each line so they do not overlap |
| `netStats` | Weights = Σ nₗ₋₁·nₗ, biases = Σ nₗ where a layer has one, and the type: perceptron, neural network or deep neural network for 0, 1 or more hidden layers |
| `netEquations` | One line per neuron, then the full equation with every layer substituted into the next |
| `netTables` | One row per layer and one matrix per pair of layers |

The substituted equation grows as the product of the layer sizes, so it is left out above 1,500 characters. A weight matrix above 64 entries is described but not listed.

### Forward and backward propagation (Level 4)

One sigmoid neuron without a bias, taken through one full training step. Nine buttons reveal nine steps:

```text
forward    z0 = Σ xi·wi
           ŷ  = S(z0) = 1 / (1 + e^(−z0))
           L  = (ŷ − y)²
backward   ∂L/∂ŷ   = 2(ŷ − y)
           ∂ŷ/∂z0  = S(z0)(1 − S(z0))
           ∂z0/∂wi = xi
chain      ∂L/∂wi  = ∂L/∂ŷ · ∂ŷ/∂z0 · xi
update     wi'     = wi − α · ∂L/∂wi
check      run the forward pass again with the new weights
```

Each step prints the formula, the student's own numbers and a plain-English reason, such as why a gradient is negative. `chainSvg` draws the graph with forward arrows in blue and backward arrows in red.

![The four stages of training, with the maths and plain words](media/bp.webp)

### Gradient descent (Level 5)

The model is ŷ = m·x + b over eight fixed points.

```js
// gdRun(lr, N): one iteration, tidied up
const e = X.map((x, k) => m * x + b - Y[k]);
cost = sum(e.map(v => v * v)) / 8;                 // MSE
m -= lr * (2 / 8) * sum(e.map((v, k) => v * X[k]));
b -= lr * (2 / 8) * sum(e);
```

N iterations over 8 points cost O(8N). The student first drags two handles to fit the line (the target is an MSE below 0.25; the best possible is about 0.196), then runs the algorithm. The loss chart uses a log scale. A learning rate of 0.1 diverges on this data, which shows why the rate matters.

### Convolution and pooling (Level 7)

`opLab(mode)` drives both labs. The input is zero-padded by `P`, then a `k × k` window moves in steps of `S`:

```text
size = floor((N + 2P − k) / S) + 1
for each output (i, j):
    window = padded[i·S + u][j·S + v] for u, v in 0..k−1
    convolution: out = Σ window[u][v] · kernel[u][v]
    pooling:     out = max(window) or mean(window)
```

That is O(n · m · k²) for an `n × m` output. The kernel is not flipped, as is usual in neural-network libraries. Kernels with a scale, such as Gaussian ×1/16, show whole-number sums and state the scale separately. In **predict mode** the outputs become text boxes and the student fills them in.

![Convolution lab](media/conv.webp)

### Classification metrics (Level B)

Accuracy, precision, recall and F1 are worked out from a confusion matrix whose rows are actual classes and columns are predicted classes, which is the course's convention.

## 6. Quiz and glossary

`BANK` holds 115 questions. Each entry is an array: source reference, question, options (or a number), answer (or a tolerance), and explanation. `QH` holds one hint per question in the same order, so the two must stay the same length.

A run filters by topic, optionally drops questions already answered correctly, shuffles, and shows one at a time. Position and score are saved as indices into `BANK`, so a reload continues the same run. A score of 80 % or more earns the set's badge.

The glossary has search and a matching game that draws eight random terms per round.

## 7. AI tutor

1. `systemPrompt()` joins the role, the course conventions, the tutoring rules, the syllabus and the reply format.
2. `snapshot()` reads the current tab: visible text cut to 15,000 characters, typed values, and checked chips with their marks.
3. `askAI()` imports the SDK on first use and streams the reply. The Claude request marks the system prompt with `cache_control` and asks for low effort, because replies are meant to be short.
4. `mdLite()` escapes the reply, then turns pipe tables and bold text into HTML.

Keys live in `sessionStorage`, or `localStorage` if "remember" is ticked. The last 40 messages are kept with the progress. Any question can be edited or regenerated, which drops the messages after it.

## 8. Syllabus builder

[`build_syllabus.py`](../skill/scripts/build_syllabus.py) turns a course folder into data inside the game:

1. Find every PDF. Sort lectures before tutorials, then by the first number in the name, so Lecture 3 comes before Lecture 10.
2. Run `pdftotext` on each and collapse spaces and blank lines.
3. Escape `</script` so the text cannot close its own tag.
4. Replace the contents of the `syllabus` element and the `FIGS` block. Both replacements use a function, because `\` sequences in lecture text would be interpreted in a replacement string.
5. Stop if either placeholder is not found exactly once.

Figures from `figures/` become data URLs keyed by file name.

## 9. Server

[`server.js`](../skill/server/server.js) uses only Node's standard library.

- **Session.** The cookie is `base64url(payload).HMAC-SHA256(payload)`. It lasts 400 days and is renewed on every page load. The signing secret is derived from the password unless `SESSION_SECRET` is set, so changing the password signs everyone out.
- **Progress.** One row in `nq_progress`. The server tries an update and inserts only if the row does not exist. The table is created on first use.
- **Tutor proxy.** Forwards one path to Anthropic, adds the key, and passes the reply through chunk by chunk.
- **Takedown.** After `EXPIRES_AT` everything except `/healthz` answers 410.

## 10. Edge cases

| Case | Handling |
|---|---|
| Saved data refers to an item that no longer exists | Ignored on restore |
| An answer changes after it was checked | The saved "checked" flag is cleared, so old marks do not come back |
| Storage is blocked or full | The game keeps working without saving |
| KaTeX cannot load | The LaTeX source is shown |
| Gradient descent diverges | Values are shown as ∞ or NaN |
| Esc with several things open | Closes the topmost one: drag, picked chip, tutor, text field, open section, then back to Start |
| Another device has newer progress | It is taken, and badges earned only here are added to it |
| Upload over 8 MB | 413 |

## 11. Testing and results

| Check | Result |
|---|---|
| [`test.js`](../skill/server/test.js): login, lockout, session tampering, gzip, progress round trip, bad bodies, missing key, takedown | `all server checks passed` (December 2026, Node 26) |
| `node --check` on the game's main script | No errors |
| Eight of the tabs opened in headless Chrome for the screenshots here | Rendered |

There is no automated test for the exercises. [SKILL.md](../skill/SKILL.md) lists the manual checks to do on each new game.

## 12. Limitations

- Exercise answers are in the page source. The game is for self-study, not assessment.
- Sync keeps one record per site and the newest wins. It suits one student, not a class.
- The server's default takedown date has passed, so `EXPIRES_AT` must be set.
- The template's Settings text mentions a Google account, but the server signs in with a site password.
- `SKILL.md` describes the tutor as Claude only. The template still offers OpenAI with your own key.
- Running the syllabus builder on the bare template removes its four figures unless the course folder supplies files with the same names. Missing figures are skipped without a message.
- KaTeX and the AI libraries come from public CDNs, so formulas and the tutor need a connection.
