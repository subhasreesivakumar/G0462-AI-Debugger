// Level 2's room layout and introduction are kept separate from game logic.
window.LEVEL_TWO_DATA = {
  id: "level-2",
  title: "Advanced Cyber Laboratory",
  difficulty: "MEDIUM",
  introduction:
    "DebugBot has reached the advanced laboratory. Explore the server room, energy control room, and main AI core.",
  startPosition: { x: 70, y: 500 },
  sections: [
    { id: "server-room", label: "A / SERVER ROOM", x: 0, width: 426, accent: "#3d9bff" },
    { id: "energy-control", label: "B / ENERGY CONTROL", x: 426, width: 427, accent: "#a879ff" },
    { id: "main-core", label: "C / MAIN AI CORE", x: 853, width: 427, accent: "#48e0dc" },
  ],
};
