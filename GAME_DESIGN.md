# G0462 – AI Debugger: Game Design

## 1. Game overview

**G0462 – AI Debugger** is a 2D cyber-tech puzzle game set inside a futuristic
AI research laboratory. Players explore lab spaces, investigate system errors,
and repair malfunctioning systems by solving puzzles.

The design aims to make debugging feel like a friendly adventure: errors are
presented as understandable challenges, instructions are clear, and each
success visibly restores part of the laboratory.

**Technology direction:** HTML5, CSS3, vanilla JavaScript, and HTML5 Canvas.
The project will not use a game engine, paid APIs, or external libraries.

## 2. Story

The G0462 research laboratory has suffered a chain of software failures. Its
central AI can no longer coordinate the lab's systems, leaving important
equipment in safe mode. The player is a small maintenance AI robot assigned to
inspect the facility and restore its systems one error at a time.

The story is a simple setting for the puzzles. It can be expanded as the game
design develops.

## 3. Player objective

Explore each laboratory, understand the system's instructions, and resolve its
errors. The player progresses from a guided beginner lab to a more demanding
cyber lab. Completing a level restores its systems and unlocks the next step
of the mission.

The experience should reward careful observation, logical thinking, and
learning from mistakes. The player should always be able to understand the
current goal and how much progress remains.

## 4. Player character

The player character is **DebugBot**, a small, friendly maintenance AI robot.

- **Silhouette:** Compact body with a rounded head, readable from the
  side-view game camera.
- **Appearance:** White armor panels over a dark navy frame, with cyan neon
  trim, small mechanical arms and legs, and a friendly cyan digital face.
- **Technology details:** A small antenna status light and simple chest
  indicators add character without making the silhouette busy.
- **Animation and controls:** A gentle floating idle pose and softly pulsing
  eyes make the character feel active. Basic arrow-key/WASD movement is
  available in a bounded test area; walking animation is future work.

## 5. Visual design

Use a clean, high-contrast cyber-tech interface that stays readable while
showing a futuristic laboratory. Dark navy surfaces form the background.
Neon cyan identifies useful objects and active interface elements; purple
marks advanced technology. Red and green communicate error and success states.

Keep the screen uncluttered: use consistent spacing, short labels, and clear
separation between the play area and HUD. Reserve glow effects for important
interactions so they do not compete with puzzle instructions.

### Color palette

| Purpose | Color | Hex |
| --- | --- | --- |
| Main background | Dark navy | `#080D18` |
| Panel and play-area surface | Deep blue navy | `#0B1321` |
| Primary highlight and active UI | Neon cyan | `#48E0DC` |
| Advanced technology effects | Electric purple | `#A879FF` |
| Error and warning indicators | Alert red | `#FF5364` |
| Success and repaired indicators | Signal green | `#55E69A` |
| Main text | Cool white | `#E8EEF8` |
| Secondary text | Muted blue-grey | `#8D9BB2` |

Use color together with icons, labels, or shapes so that important states are
not communicated by color alone.

## 6. Screen layout

The Canvas is the main visual area for the future game. Menus and status
information should use a consistent interface around or within it. These are
design descriptions only; the screens are not built in Phase 02.

### Main menu

- Show the game title and a prominent **Start** action.
- Offer **Level Select** and **How to Play** as secondary actions.
- Include a small settings area for sound and display options when those
  features exist.
- Keep the background restrained so the title and choices are easy to read.

### Level selection

- Show each level as a clearly named card with its difficulty and completion
  status.
- Make the beginner laboratory the first available level.
- Show later levels as unavailable until the required earlier level is
  completed.

### Game screen

- Keep the playable laboratory in the central Canvas area.
- Put the level name and objective near the top of the play area.
- Keep the HUD in a stable strip at the top or bottom, outside the main puzzle
  action area where possible.
- Show system errors and instructions next to the relevant system.

### Pause screen

- Pause the action and place a readable overlay over the game screen.
- Offer **Resume**, **Restart Level**, and **Main Menu** choices.
- Keep the current level and progress visible behind or within the overlay.

### Victory screen

- Clearly state that the laboratory system is repaired.
- Summarize score and debugging progress.
- Offer **Continue** when another level is unlocked, plus **Replay** and
  **Main Menu** options.

### Game over screen

- Explain that the current run has ended, using calm and helpful language.
- Show the final score and remaining-attempt outcome.
- Offer **Retry Level** and **Main Menu** choices.

## 7. Level 1: Beginner Debugging Laboratory

**Difficulty:** Easy  
**Purpose:** Teach the basic idea of finding and correcting a system error.

The first level takes place in a clean, well-lit diagnostic lab. Cyan guidance
markers draw attention to the system that needs attention. Instructions appear
before the first task and use short, plain language.

- Introduce one error at a time, such as a disconnected data link or a
  mismatched system setting.
- Use simple, self-contained puzzles with a small number of choices.
- Provide hints or a clear visual indication of which system needs inspection.
- Show immediate feedback when a step is correct or needs another attempt.
- Finish with a clear repaired-system message and an introduction to the next
  lab.

This design helps players learn the interface before they face more complex
systems. Puzzle interactions themselves are future implementation work.

## 8. Level 2: Advanced Cyber Laboratory

**Difficulty:** Medium  
**Purpose:** Combine learned debugging ideas and introduce environmental
switches and limited debugging resources.

The second level is a darker, more complex laboratory with purple technology
accents and more interconnected systems. Players must pay attention to both
the system status and the environment.

- Present more complex system errors that require multiple reasoning steps.
- Use environmental switches that change which systems are powered or
  accessible. The Phase 13 prototype implements four system switches and
  conditional doors.
- Give the player a limited number of debugging attempts or tools. The exact
  resource and amount should be balanced during gameplay development.
- Explain the resource limit before the player commits to an action.
- Use clear warning signals and permit recovery through level restart or other
  designed retry options.

This level builds on the beginner lab without relying on confusing instructions
or surprise penalties. Switch puzzles and resource tracking were not
implemented in Phase 02; Phase 13 adds system switches and conditional doors,
and Phase 14 adds a limited energy and debugging-attempt system for Level 2.

## 9. HUD design

The HUD should be compact and consistently placed so it provides useful
information without covering the puzzles.

| HUD item | What it tells the player |
| --- | --- |
| Score | Points earned for progress, correct solutions, or other rewards defined during balancing. |
| Timer | A ten-minute countdown for each active level; it pauses with gameplay and ends the run at zero. |
| Current level | The level number and laboratory name. |
| Debugging progress | Level 1 terminals fixed; Level 2 switches activated and puzzles solved, shown as a percentage. |
| Health / energy | Level 2's existing energy value, which is depleted by hazards and incorrect answers. Level 1 has no health system. |
| Remaining attempts | Level 1 is unlimited; Level 2 shows the five-attempt resource count. |

Use text and simple icons alongside the palette colors. Make the timer optional
or non-pressuring unless testing shows that a time limit improves the intended
experience.

## 10. Future gameplay features

These remain future features beyond the current Level 1 and Level 2 prototypes:

- Expanded exploration, walking animation, and more interactive objects.
- More interactive systems and varied puzzle rules.
- Further resource tuning and balancing.
- Persistent level progression and saved progress.
- Music and additional accessibility options.
- More laboratories, puzzle variations, hints, and difficulty tuning.

## 11. Phase 07–10 debugging prototype

Phase 07 introduced an interactive debug terminal. DebugBot approaches a
terminal and presses **E** to open its interface. Phase 08 expanded the
terminal to five JavaScript questions about a bad condition, wrong variable
value, missing check, comparison operator, and loop condition. Phase 09 keeps
these questions, adds more puzzles, and introduces reusable puzzle management.

Phase 09 moves the questions into reusable puzzle data and a `PuzzleManager`.
Puzzles can be grouped by level and category, and are randomly selected from
the chosen difficulty without repeating completed puzzles during the session.
Easy, Medium, and Hard pools are available for both current levels.
The five Phase 08 questions remain in Level 1; new puzzles populate Level 2 and
the Level 1 Hard pool so puzzle completion stays specific to each lab.

Each puzzle has three choices, an explanation, a difficulty, and a point
reward. Correct answers award points once; incorrect answers allow a retry.
The progress bar reflects the selected level and difficulty pool. The dialog
can be closed with its close buttons or **Escape**, and DebugBot cannot move
while it is open.

Phase 10 turns Level 1 into the Beginner Cyber Lab. DebugBot starts at a fixed
spawn point, navigates around solid barriers and crates, and repairs three
distinct terminals. The HUD tracks the objective and terminals remaining.
Completing the three easy puzzles completes their corresponding terminals and
opens a level-results screen with restart and future-level options. The
terminal introduction pauses movement until the player starts; restarting
resets terminal and puzzle progress for a fresh run. Level 2 is unlocked when
all Level 1 terminals have been repaired.
Enemies, saved progression, and additional level systems are not implemented.

Phase 11 adds a live Level 1 timer and a victory-results screen. The results
report the final score, a 100-point completion bonus, completion time, puzzles
solved, unlimited remaining attempts, and a performance rating based on
incorrect answers. Retry starts a fresh Level 1 run and Main Menu returns to
the menu. Phase 18 updates Continue to open the Level 2 introduction directly.

Phase 12 adds a separate 2D Advanced Cyber Laboratory backdrop with three
visual sections: blue-lit server racks and data displays, purple energy
generators and warning indicators, and a cyan/red Main AI Core. Animated
lighting and particles use original Canvas shapes. Level 2 has an introduction
screen and reuses the existing movement and terminal systems; switches,
limited resources, and new puzzles are not part of this phase.

## 12. Phase 13 Level 2 interactions

Level 2 has Power, Security, Energy, and AI Core switches. Press **E**
near a switch to toggle it and see the updated status panel and feedback.
Power opens the first bulkhead; Power, Security, and Energy together open
the second. Closed doors block movement and slide open or closed as their
requirements change. Activating the AI Core adds a short visual pulse.
No local sound assets are present, so switch interactions are visual only.
Level 1, the existing Level 2 terminal, and the Level 2 introduction remain
unchanged.

## 13. Phase 14 Level 2 resources

Level 2 starts with 100% energy and five debugging attempts per run. An
incorrect answer removes 10% energy and one attempt; a correct answer awards
the existing puzzle points and restores 5% energy. Energy is clamped between
zero and 100%. The Energy Switch can restore 25% once per run when energy is
below full. The HUD changes from cyan to orange below 30%, and red below 15%;
one remaining attempt also produces a warning. Reaching zero energy or
exhausting attempts pauses play and opens a Game Over screen with retry and
Main Menu choices. Retry resets Level 2 resources, switches, and doors while
preserving already-earned score and puzzle completion. Level 1 remains an
unlimited-attempt practice level.

## 14. Phase 15 Level 2 hazards

The Advanced Cyber Laboratory now has a patrolling Cyber Virus, a live electric
floor section, a laser barrier, and a moving energy field. Red warning labels
and pulsing effects identify the danger zones. Touching a hazard drains 15%
energy; a shared damage cooldown and brief DebugBot flash prevent continuous
damage while contact persists. Server racks block movement, while a lower
maintenance lane keeps the existing switches and routes accessible. Hazards
are limited to Level 2, and opening its debug terminal pauses hazard movement
and damage.

## 15. Phase 16 sound effects

The game uses short, original WAV files stored locally in `assets/sounds/`.
A reusable sound manager shares one audio element per effect, applies the
master volume, and safely ignores audio that cannot be loaded or played.
Sound effects remain silent until the player interacts with the page, in line
with browser autoplay rules.

Sound cues cover movement, opening a debug terminal, correct and incorrect
answers, system switches, doors, low and critical energy, energy restoration,
hazard damage, Level 1 completion, and game over. The Settings screen can turn
effects off or adjust their shared volume. Both preferences are saved in the
browser using local storage. Music is not included.

## 16. Phase 17 HUD

The in-game HUD shows the live score, current level, and a ten-minute countdown.
The countdown only advances during active gameplay; pausing freezes player
movement, hazards, doors, and the timer. Reaching zero ends the run and offers
retry or return to the main menu.

The progress percentage reflects repaired terminals in Level 1. In Level 2 it
combines the four system switches with completed puzzles for the selected
difficulty. Level 2's existing energy meter is presented as player
integrity/energy and continues to use the Phase 14 resource logic. Level 1 has
no health resource, so its HUD clearly shows unlimited debugging attempts and
does not display a fabricated health bar.

## 17. Phase 18 win and lose results

Completing all three Level 1 terminals awards the existing completion bonus,
shows the final score and active-play completion time, and unlocks Level 2.
Continue enters the Level 2 introduction directly. Level 2 victory requires
all four lab switches to be active and every puzzle in a non-empty selected
difficulty pool to be solved; its final screen reports the score, time,
systems, puzzles, and remaining energy.

Timer expiry and Level 2 resource failure stop gameplay and show a failure
reason, final score, and retry or main-menu actions. Retrying resets the
current level's progress, timer, and applicable resources without resetting
the shared score. Result guards prevent duplicate completion or failure
screens.

## Phase 02 scope

Phase 02 defines the concept and design only. Later phases add the menu,
laboratory backdrop, DebugBot preview, and a bounded movement test. Actual
puzzles, enemies, and complete playable levels were not implemented in Phase
02; Phase 10 adds the first playable level while keeping the advanced lab as a
preview.
