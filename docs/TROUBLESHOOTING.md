# Troubleshooting

## Building

| Problem | Cause and fix |
|---|---|
| Claude does not use the skill | Check that `~/.claude/skills/lecture-study-game/SKILL.md` exists, then start a new session |
| `install.ps1` says the folder exists and is not a link | Move that folder away and run it again |
| PowerShell refuses to run `install.ps1` | Run `powershell -ExecutionPolicy Bypass -File .\install.ps1` |
| `pdftotext` not found | Add Git for Windows' `ucrt64\bin` folder to `PATH`, or install Poppler |
| "Embedded 0 documents" | The folder has no PDFs. Convert slides first |
| "syllabus placeholder not found" | The file is not based on the template, or its `syllabus` element was removed |
| Figures vanished after embedding | The script replaces all figures. Put every needed image in `<course>/figures/` |

## Playing

| Problem | Cause and fix |
|---|---|
| Formulas show as LaTeX source | KaTeX could not load. Connect to the internet and reload |
| Progress is gone | It is kept per browser and address. A private window, another browser or a different port starts empty |
| Tutor: key rejected (401) | Paste the key again in Settings |
| Tutor: rate limited (429) | Wait, or check the provider's billing |
| Tutor: model not found (404) | Choose another model |
| Tutor does not know the course | No syllabus is embedded. Run the syllabus builder |

## Hosting

| Problem | Cause and fix |
|---|---|
| Every page says "taken down" | `EXPIRES_AT` is unset or in the past. The built-in default has passed |
| "Not set up yet" | Set `SITE_PASSWORD` |
| "Too many wrong passwords" | Wait 15 minutes |
| Signing in returns to the password page | The cookie is `Secure`, so the site must use HTTPS |
| Progress does not sync | `GET /api/me` shows `"sync": false` until all four database variables are set |
| Server fails at start | `index.html` is missing next to `server.js` |

Known limits are listed in [Implementation](IMPLEMENTATION.md#12-limitations).
