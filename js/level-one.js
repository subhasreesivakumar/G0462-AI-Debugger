// Level 1's world layout is kept separate from the rendering and input code.
window.LEVEL_ONE_DATA = {
  id: "level-1",
  title: "Beginner Cyber Lab",
  objective: "Find and fix all 3 corrupted terminals.",
  introduction:
    "DebugBot has entered the beginner laboratory. Locate each corrupted terminal, repair its code, and restore the lab network.",
  puzzleDifficulty: "EASY",
  startPosition: { x: 560, y: 540 },
  interactionRadius: 108,
  terminals: [
    { id: "terminal-01", label: "NODE 01", x: 48, y: 405, width: 205, height: 164 },
    { id: "terminal-02", label: "NODE 02", x: 538, y: 405, width: 205, height: 164 },
    { id: "terminal-03", label: "NODE 03", x: 1027, y: 405, width: 205, height: 164 },
  ],
  obstacles: [
    { id: "west-power-crate", label: "POWER CRATE", x: 330, y: 456, width: 126, height: 82 },
    { id: "east-power-crate", label: "POWER CRATE", x: 824, y: 456, width: 126, height: 82 },
    { id: "north-left-barrier", label: "WALL", x: 360, y: 284, width: 154, height: 28 },
    { id: "north-right-barrier", label: "WALL", x: 766, y: 284, width: 154, height: 28 },
  ],
};
