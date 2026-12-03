# G0462 – AI Debugger

A 2D cyber-tech puzzle game concept about a friendly maintenance robot
exploring a futuristic AI laboratory and fixing system errors. The project is
built with HTML5, CSS3, vanilla JavaScript, and HTML5 Canvas, with no game
engine, paid APIs, or external libraries.

The game concept, visual direction, screen layouts, HUD, and two planned levels
are described in [GAME_DESIGN.md](GAME_DESIGN.md). The current build includes a
responsive main menu over a layered, animated 2D laboratory. Level 1, the
Beginner Cyber Lab, is playable with DebugBot movement, solid obstacles, three
repairable terminals, and level completion and restart screens. A reusable
puzzle manager supplies the existing JavaScript challenges and shared score.
The Level 1 results screen reports score, completion time, puzzles solved,
unlimited attempts, and a performance rating. Completing Level 1 unlocks Level
2, which now has a distinct three-section Advanced Cyber Laboratory
environment. Phase 13 adds four togglable system switches, status feedback,
and doors that animate and open when their required systems are online. Phase
14 adds Level 2 energy and limited debugging attempts; Phase 15 adds the Cyber
Virus, energy hazards, and solid server racks. Level 1 remains an
unlimited-attempt practice level. Level 2 includes debugging puzzles at
multiple difficulty settings.

## Project files

- `index.html` — the page structure, menu screens, gameplay HUD, debug-terminal dialog, and linked canvases.
- `css/style.css` — responsive cyber-tech styling, canvas placement, menu transitions, and terminal interface.
- `js/main.js` — manages menu screens, DebugBot movement, Level 2 systems, the live HUD, countdown, pause state, and puzzle interactions.
- `js/level-one.js` — defines the Beginner Cyber Lab spawn, terminals, obstacles, and objective.
- `js/level-two.js` — defines Level 2 sections, switches, doors, solid server racks, hazards, starting position, and introduction.
- `js/debug-questions.js` — stores the Phase 08 questions and added puzzles, grouped by difficulty, level, and category.
- `js/puzzle-manager.js` — validates puzzle data, selects random uncompleted puzzles, checks answers, tracks progress, and calculates rewards.
- `js/sound-manager.js` — reuses local audio elements for gameplay sound effects and stores the player's sound preferences.
- `assets/images/` — reserved for image assets in a future phase.
- `assets/sounds/` — contains the short, original WAV effects used by the game.
- `GAME_DESIGN.md` — game concept, story, visual design, planned screens, levels, and HUD.
- `.gitignore` — excludes common local editor and operating-system files from Git.

## Run locally

No installation, external libraries, or paid APIs are required.

1. Open the project folder in VS Code or File Explorer.
2. Open `index.html` in a modern web browser.
3. To see edits, save the files and refresh the browser tab.

The project can also be hosted with any simple local static web server, but one
is not required to play the current level.

## GitHub Pages deployment

This is a static site, so it has no production build command or dependency
installation step. The workflow at `.github/workflows/pages.yml` publishes the
repository root when changes are pushed to `main` and can also be started
manually from the Actions tab. The workflow attempts to enable Pages on its
first run. If GitHub blocks that repository setting change, enable Pages in
**Settings → Pages** by selecting **GitHub Actions**. Then open the Actions tab,
choose **Deploy static game to GitHub Pages**, and run it on `main`.

The project-site URL is
<https://subhasreesivakumar.github.io/G0462-AI-Debugger/> after the deployment
workflow completes successfully.

## Phase boundary

Phase 01 established the project structure, Phase 02 documents the game design,
Phase 03 adds the menu UI, Phase 04 adds its decorative laboratory background,
Phase 05 adds DebugBot's character design, Phase 06 adds keyboard movement,
Phase 07 adds the interactive terminal, and Phase 08 adds five debugging
questions. Phase 09 adds randomized puzzle management. Phase 10 makes the
Beginner Cyber Lab playable with three terminals, obstacles, progress, and a
completion/restart flow. Phase 11 adds timed results, a completion bonus, and
retry/menu/continue actions. Additional Level 2 puzzles and saved progression
remain future work. Phase 12 adds the unlock-gated Level 2
introduction and its animated Server Room, Energy Control Room, and Main AI
Core environment.
Phase 13 adds the Power, Security, Energy, and AI Core switches, interactive
status feedback, and conditional animated doors. Level 1 remains unchanged.
Phase 14 adds a 100% energy meter, five Level 2 debugging attempts, generator
restoration, resource warnings, and a retryable game-over screen.
Phase 15 adds the patrolling Cyber Virus, electric floor, laser barrier, moving
energy field, hazard cooldown and damage feedback, and server-rack collisions.
Phase 16 adds local sound effects for movement, debugging, switches and doors,
energy warnings and restoration, hazards, and game states. The Settings screen
controls sound effects and master volume; preferences are saved in the
browser. Music is not included.
Phase 17 adds a responsive in-game HUD with a ten-minute countdown, live score,
level progress, Level 2 integrity/energy and attempts, and a pause/resume flow.
The timer ends a run at zero; Level 1's practice mode remains unlimited for
attempts, while its health bar is omitted because it has no health resource.
Phase 18 completes the result flows: Level 1 victory continues directly into
Level 2, Level 2 victory shows the final game results, and timeout or resource
failure offers a current-level retry or a return to the main menu.
