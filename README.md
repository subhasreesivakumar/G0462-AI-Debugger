# G0462 – AI Debugger

A 2D cyber-tech puzzle game concept about a friendly maintenance robot
exploring a futuristic AI laboratory and fixing system errors. The project is
built with HTML5, CSS3, vanilla JavaScript, and HTML5 Canvas, with no game
engine, paid APIs, or external libraries.

The game concept, visual direction, screen layouts, HUD, and two planned levels
are described in [GAME_DESIGN.md](GAME_DESIGN.md). The current build includes a
responsive main-menu prototype over a layered, animated 2D laboratory
background, plus a small animated DebugBot preview on the gameplay placeholder.
Gameplay has not been implemented.

## Project files

- `index.html` — the page structure, menu screens, background and character canvases, and links to the stylesheet and JavaScript.
- `css/style.css` — responsive cyber-tech styling, canvas placement, and menu transitions.
- `js/main.js` — switches menu screens and draws the layered lab background and animated DebugBot preview.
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
is not required for this menu and background preview.

## Phase boundary

Phase 01 established the project structure, Phase 02 documents the game design,
Phase 03 adds the menu UI, Phase 04 adds its decorative laboratory background,
and Phase 05 adds DebugBot's idle character preview. The menu's gameplay screen
is still a placeholder; robot movement, playable levels, actual puzzles,
enemies, and game logic are intentionally not implemented yet.
