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
  switches: [
    { id: "power-switch", label: "POWER", title: "POWER SWITCH", system: "power", x: 280, y: 520, interactionRadius: 92 },
    { id: "security-switch", label: "SECURITY", title: "SECURITY SWITCH", system: "security", x: 515, y: 520, interactionRadius: 88 },
    { id: "energy-switch", label: "ENERGY", title: "ENERGY SWITCH", system: "energy", x: 650, y: 520, interactionRadius: 88 },
    { id: "ai-core-switch", label: "AI CORE", title: "AI CORE SWITCH", system: "aiCore", x: 1080, y: 520, interactionRadius: 96 },
  ],
  doors: [
    {
      id: "server-energy-door",
      label: "ENERGY ROOM BULKHEAD",
      x: 426,
      y: 64,
      width: 200,
      height: 656,
      interactionRadius: 132,
      requiredSystems: ["power"],
    },
    {
      id: "energy-core-door",
      label: "AI CORE BULKHEAD",
      x: 853,
      y: 64,
      width: 200,
      height: 656,
      interactionRadius: 132,
      requiredSystems: ["power", "security", "energy"],
    },
  ],
};
