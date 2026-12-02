# G0462 – AI Debugger

A 2D cyber-tech puzzle game concept about a friendly maintenance robot
exploring a futuristic AI laboratory and fixing system errors. The project is
built with HTML5, CSS3, vanilla JavaScript, and HTML5 Canvas, with no game
engine, paid APIs, or external libraries.

The game concept, visual direction, screen layouts, HUD, and two planned levels
are described in [GAME_DESIGN.md](GAME_DESIGN.md). The current build includes a
responsive main-menu prototype over a layered, animated 2D laboratory
background, plus a bounded keyboard movement test using DebugBot. The game
screen includes an interactive debugging terminal with five beginner questions,
answer feedback, per-question explanations, progress, and a shared score.
Complete playable levels and progression are not implemented.

## Project files

- `index.html` — the page structure, menu screens, gameplay HUD, debug-terminal dialog, and linked canvases.
- `css/style.css` — responsive cyber-tech styling, canvas placement, menu transitions, and terminal interface.
- `js/main.js` — switches menu screens, animates DebugBot, runs movement, and manages terminal interaction and question progression.
- `js/debug-questions.js` — stores the five question prompts, code samples, answer choices, correct answers, explanations, and difficulty levels.
- `assets/images/` — reserved for image assets in a future phase.
- `assets/sounds/` — reserved for audio assets in a future phase.
- `GAME_DESIGN.md` — game concept, story, visual design, planned screens, levels, and HUD.
- `.gitignore` — excludes common local editor and operating-system files from Git.

## Run locally

No installation, external libraries, or paid APIs are required.

1. Open the project folder in VS Code or File Explorer.
2. Open `index.html` in a modern web browser.
3. To see edits, save the files and refresh the browser tab.

The project can also be hosted with any simple local static web server, but one
is not required for this menu and debugging prototype.

## Phase boundary

Phase 01 established the project structure, Phase 02 documents the game design,
Phase 03 adds the menu UI, Phase 04 adds its decorative laboratory background,
Phase 05 adds DebugBot's character design, Phase 06 adds bounded keyboard
movement, Phase 07 adds the interactive terminal, and Phase 08 adds five
progressive debugging questions. Enemies, complete playable levels, and level
progression are not implemented yet.
