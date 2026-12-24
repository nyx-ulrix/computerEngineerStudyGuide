# User guide

- [Install the skill](#install-the-skill)
- [Build a game](#build-a-game)
- [Play](#play)
- [Use the tutor](#use-the-tutor)
- [Move or reset your progress](#move-or-reset-your-progress)
- [Host a game](#host-a-game)

## Install the skill

You need [Claude Code](https://claude.com/claude-code), Python 3 and `pdftotext`. Git for Windows includes `pdftotext`.

On Windows, run this in the repo folder:

```powershell
.\install.ps1
```

It creates a folder link in `~/.claude/skills/`. Running it again is harmless. It stops if a real folder with that name already exists.

On macOS or Linux:

```bash
ln -s "$PWD/skill" ~/.claude/skills/lecture-study-game
```

## Build a game

1. Put the lecture and tutorial PDFs in one folder. Convert slides and Word files to PDF first. Names such as `Lecture 3.pdf` and `Tutorial 7.pdf` keep the order right.
2. Open Claude Code and ask:

   > Make a study game from the lecture notes and tutorials in `C:\Courses\XYZ1234`.

3. Claude reads everything, plans the levels, builds `<Game>.html` in the course folder and tests it in a browser.
4. Check the coverage table on the game's Start tab against your course outline. Content that did not come from your notes should carry a visible label; check it against your lectures.

If a PDF or figure changes later, embed them again:

```powershell
python skill/scripts/build_syllabus.py "<course>/<Game>.html" "<course>" --skip "duplicate.pdf"
```

## Play

Open the HTML file, or serve its folder with `python -m http.server`.

![Start tab with the coverage table](media/start.webp)

- **Start at the top.** The tabs follow the course order. The Start tab shows where each question is practised.
- **Drag, or use the keyboard.** Tab to a chip, press Enter, Tab to a box, press Enter.
- **Press Check.** Each wrong item says what it is and why it does not fit.
- **Stuck?** Open the guide at the top of the level for hints one at a time. Spoilers are labelled.
- **✅ Done** marks finished exercises. A tab changes colour when all of its exercises are done.
- **Quiz.** Pick a topic. Tick "Only questions I haven't got right yet" to revise your gaps. 80 % earns the badge.

## Use the tutor

1. Open ⚙️ Settings, choose Claude or OpenAI and paste your own API key. The key is sent only to that provider. It is forgotten when the tab closes unless you tick "Remember".
2. Press **Test** to check it.
3. Open **Ask AI**, or press **Ask AI to critique my work here** in a level's guide.

Tutor mode gives hints first. Ask for the full working if you want it. Untick sharing if the tutor should not see your current level. Your provider charges you for each question; sending the syllabus gives better answers and costs more.

## Move or reset your progress

Settings has **Download my progress**, **Load progress from a file** and **Reset all progress**. Loading a file replaces what is there.

## Host a game

Hosting is optional. It adds a password, sync between devices and a tutor key that stays on the server.

1. Make a **private** repo with the files from [`skill/server/`](../skill/server) and your game saved as `index.html`. A game holds your course's text, so do not publish it.
2. Rename "Neuron Quest", `nq_session` and `nq_progress` if you like.
3. Run `node test.js`.
4. Deploy it as a Node app behind HTTPS. The session cookie needs HTTPS.
5. Set the [environment variables](REFERENCE.md#server-environment). At minimum: `SITE_PASSWORD` and `EXPIRES_AT`.
6. Open `/healthz`. It should show `"expired": false`.

Progress sync uses the data API of the owner's own hosting platform, Deployer, with a MariaDB database. On another host the password, takedown date and tutor proxy still work, and progress stays in each browser.
