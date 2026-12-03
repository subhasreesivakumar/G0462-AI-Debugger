// Level 2's room layout and introduction are kept separate from game logic.
window.LEVEL_TWO_DATA = {
  id: "level-2",
  title: "Advanced Cyber Laboratory",
  difficulty: "MEDIUM",
  introduction:
    "DebugBot has reached the advanced laboratory. Explore the server room, energy control room, and main AI core. Avoid the Cyber Virus and marked hazard zones; contact drains energy.",
  startPosition: { x: 70, y: 500 },
  sections: [
    { id: "server-room", label: "A / SERVER ROOM", x: 0, width: 426, accent: "#3d9bff" },
    { id: "energy-control", label: "B / ENERGY CONTROL", x: 426, width: 427, accent: "#a879ff" },
    { id: "main-core", label: "C / MAIN AI CORE", x: 853, width: 427, accent: "#48e0dc" },
  ],
  // The lower rack bases stay passable so the existing switches remain reachable.
  solidObjects: [
    { id: "server-rack-01", x: 34, y: 262, width: 96, height: 236 },
    { id: "server-rack-02", x: 146, y: 262, width: 96, height: 236 },
    { id: "server-rack-03", x: 258, y: 262, width: 96, height: 236 },
  ],
  hazards: {
    cyberVirus: {
      label: "CYBER VIRUS",
      minX: 340,
      maxX: 378,
      y: 414,
      width: 46,
      height: 46,
      speed: 82,
    },
    electricFloor: {
      label: "LIVE FLOOR",
      x: 620,
      y: 620,
      width: 110,
      height: 28,
    },
    laserBarrier: {
      label: "LASER BARRIER",
      x: 790,
      y: 246,
      width: 14,
      height: 156,
    },
    movingEnergy: {
      label: "ENERGY FIELD",
      minX: 930,
      maxX: 978,
      y: 366,
      width: 56,
      height: 60,
      speed: 96,
    },
  },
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
