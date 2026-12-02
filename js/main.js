// Switch between the menu's pre-built screens without reloading the page.
const screens = document.querySelectorAll("[data-screen]");
const defaultGameLevel = "Level 1 — Beginner Debugging Laboratory";
const puzzleManager = new window.PuzzleManager(window.DEBUG_QUESTIONS);
const gameState = {
  active: false,
  level: defaultGameLevel,
  x: 0,
  y: 0,
  keys: new Set(),
  score: 0,
  terminalCompleted: false,
  terminalOpen: false,
};
let gameFrameId = 0;
let previousGameFrameTime = 0;

function showScreen(screenName) {
  let activeScreen;

  screens.forEach((screen) => {
    const isActive = screen.dataset.screen === screenName;
    screen.hidden = !isActive;

    if (isActive) {
      activeScreen = screen;
    }
  });

  // Move keyboard focus to the new screen title so the change is announced.
  const heading = activeScreen?.querySelector("h1, h2");

  if (heading) {
    heading.setAttribute("tabindex", "-1");
    heading.focus({ preventScroll: true });
  }

  const activeLevelHeading = document.querySelector("#active-level-title");
  if (activeLevelHeading) {
    activeLevelHeading.textContent = gameState.level;
  }

  setGameActive(screenName === "game");
  setDebugBotPreview(screenName === "coming-soon");
}

document.addEventListener("click", (event) => {
  const target = event.target;

  if (!(target instanceof Element)) {
    return;
  }

  const closeTerminalButton = target.closest("[data-terminal-close]");
  if (closeTerminalButton) {
    closeDebugTerminal();
    return;
  }

  const nextQuestionButton = target.closest("[data-next-question]");
  if (nextQuestionButton) {
    advancePuzzle();
    return;
  }

  const answerButton = target.closest("[data-debug-answer]");
  if (answerButton) {
    submitDebugAnswer(answerButton.dataset.debugAnswer);
    return;
  }

  const navigationButton = target.closest("[data-screen-target]");

  if (navigationButton) {
    event.preventDefault();
    if (navigationButton.dataset.startLevel) {
      gameState.level = navigationButton.dataset.startLevel;
    }
    showScreen(navigationButton.dataset.screenTarget);
    return;
  }

  const levelButton = target.closest("[data-level]");

  if (levelButton) {
    gameState.level = levelButton.dataset.level;
    showScreen("game");
    return;
  }

  const toggleButton = target.closest(".toggle-button");

  if (toggleButton) {
    const isEnabled = toggleButton.getAttribute("aria-pressed") !== "true";
    toggleButton.setAttribute("aria-pressed", String(isEnabled));
    toggleButton.querySelector(".toggle-label").textContent = isEnabled ? "ON" : "OFF";
  }
});

document.addEventListener("change", (event) => {
  const target = event.target;
  if (!(target instanceof HTMLSelectElement) || target.id !== "puzzle-difficulty") {
    return;
  }

  puzzleManager.selectPuzzle({
    difficulty: target.value,
    level: getCurrentPuzzleLevel(),
  });
  renderPuzzleUI();
});

// Draw a decorative side-view laboratory behind the menu.
const backgroundCanvas = document.querySelector("#lab-canvas");
const backgroundContext = backgroundCanvas?.getContext("2d");
const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
const sceneWidth = 1280;
const sceneHeight = 720;

if (backgroundCanvas && backgroundContext) {
  let viewportWidth = 0;
  let viewportHeight = 0;
  let pixelRatio = 1;
  let sceneScale = 1;
  let sceneOffsetX = 0;
  let sceneOffsetY = 0;
  let particles = [];

  // Paint distant walls, structural panels, and the room's cool ambient light.
  function drawBackgroundLayer() {
    const wallGradient = backgroundContext.createLinearGradient(0, 0, 0, sceneHeight);
    wallGradient.addColorStop(0, "#0b1628");
    wallGradient.addColorStop(0.65, "#101c30");
    wallGradient.addColorStop(1, "#101827");
    backgroundContext.fillStyle = wallGradient;
    backgroundContext.fillRect(0, 0, sceneWidth, sceneHeight);

    const roomGlow = backgroundContext.createRadialGradient(640, 330, 40, 640, 330, 690);
    roomGlow.addColorStop(0, "rgba(36, 100, 134, 0.18)");
    roomGlow.addColorStop(0.58, "rgba(30, 55, 94, 0.09)");
    roomGlow.addColorStop(1, "rgba(7, 12, 23, 0)");
    backgroundContext.fillStyle = roomGlow;
    backgroundContext.fillRect(0, 0, sceneWidth, sceneHeight);

    backgroundContext.strokeStyle = "rgba(100, 151, 185, 0.08)";
    backgroundContext.lineWidth = 1;
    for (let x = 20; x < sceneWidth; x += 80) {
      backgroundContext.beginPath();
      backgroundContext.moveTo(x, 70);
      backgroundContext.lineTo(x, 566);
      backgroundContext.stroke();
    }

    // Wide wall sections keep the scene readable behind the menu text.
    for (let x = 36; x < sceneWidth; x += 256) {
      backgroundContext.fillStyle = "rgba(7, 13, 25, 0.27)";
      backgroundContext.fillRect(x, 180, 218, 350);
      backgroundContext.strokeStyle = "rgba(104, 151, 186, 0.11)";
      backgroundContext.strokeRect(x, 180, 218, 350);
      backgroundContext.fillStyle = "rgba(72, 224, 220, 0.08)";
      backgroundContext.fillRect(x + 14, 195, 3, 54);
    }

    backgroundContext.fillStyle = "rgba(5, 10, 20, 0.7)";
    backgroundContext.fillRect(0, 0, sceneWidth, 76);
    backgroundContext.fillStyle = "rgba(72, 224, 220, 0.12)";
    backgroundContext.fillRect(0, 75, sceneWidth, 2);

    // Recessed ceiling lights add depth without making the center too bright.
    for (let x = 72; x < sceneWidth; x += 284) {
      backgroundContext.fillStyle = "rgba(3, 9, 18, 0.72)";
      backgroundContext.fillRect(x, 34, 178, 16);
      backgroundContext.shadowColor = "#48e0dc";
      backgroundContext.shadowBlur = 12;
      backgroundContext.fillStyle = "rgba(72, 224, 220, 0.45)";
      backgroundContext.fillRect(x + 12, 40, 154, 2);
      backgroundContext.shadowBlur = 0;
    }
  }

  // Draw a glowing routed pipe with a darker metal casing underneath.
  function drawPipe(points, accent, width) {
    backgroundContext.save();
    backgroundContext.beginPath();
    backgroundContext.moveTo(points[0][0], points[0][1]);
    for (let index = 1; index < points.length; index += 1) {
      backgroundContext.lineTo(points[index][0], points[index][1]);
    }
    backgroundContext.lineCap = "round";
    backgroundContext.lineJoin = "round";
    backgroundContext.strokeStyle = "#18253a";
    backgroundContext.lineWidth = width + 8;
    backgroundContext.stroke();
    backgroundContext.shadowColor = accent;
    backgroundContext.shadowBlur = 10;
    backgroundContext.strokeStyle = accent;
    backgroundContext.globalAlpha = 0.6;
    backgroundContext.lineWidth = 2;
    backgroundContext.stroke();
    backgroundContext.restore();
  }

  // Circuit panels use simple original Canvas shapes instead of image assets.
  function drawCircuitPanel(x, y, width, height, accent, time) {
    backgroundContext.save();
    backgroundContext.fillStyle = "rgba(8, 17, 31, 0.92)";
    backgroundContext.fillRect(x, y, width, height);
    backgroundContext.strokeStyle = "rgba(132, 170, 201, 0.34)";
    backgroundContext.lineWidth = 2;
    backgroundContext.strokeRect(x, y, width, height);
    backgroundContext.fillStyle = accent;
    backgroundContext.globalAlpha = 0.58;
    backgroundContext.fillRect(x + 12, y + 11, width - 24, 3);
    backgroundContext.globalAlpha = 1;
    backgroundContext.strokeStyle = accent;
    backgroundContext.globalAlpha = 0.36;
    backgroundContext.lineWidth = 2;

    for (let row = 0; row < 3; row += 1) {
      const traceY = y + 36 + row * 22;
      backgroundContext.beginPath();
      backgroundContext.moveTo(x + 18, traceY);
      backgroundContext.lineTo(x + width * 0.42, traceY);
      backgroundContext.lineTo(x + width * 0.55, traceY + (row % 2 === 0 ? 9 : -9));
      backgroundContext.lineTo(x + width - 27, traceY + (row % 2 === 0 ? 9 : -9));
      backgroundContext.stroke();
    }

    backgroundContext.globalAlpha = 0.55 + Math.sin(time * 0.002) * 0.12;
    backgroundContext.shadowColor = accent;
    backgroundContext.shadowBlur = 9;
    backgroundContext.fillStyle = accent;
    for (let index = 0; index < 4; index += 1) {
      backgroundContext.beginPath();
      backgroundContext.arc(x + 22 + index * 36, y + height - 19, 3, 0, Math.PI * 2);
      backgroundContext.fill();
    }
    backgroundContext.restore();
  }

  // A monitor, status lights, and a metal stand form a simple lab terminal.
  function drawTerminal(x, y, width, time, accent, hasError) {
    const monitorHeight = 88;
    const screenX = x + 12;
    const screenY = y + 12;
    const screenWidth = width - 24;
    const pulse = 0.7 + Math.sin(time * 0.0025) * 0.12;

    backgroundContext.save();
    backgroundContext.fillStyle = "#172438";
    backgroundContext.fillRect(x, y, width, monitorHeight + 20);
    backgroundContext.strokeStyle = "rgba(144, 178, 205, 0.44)";
    backgroundContext.lineWidth = 2;
    backgroundContext.strokeRect(x, y, width, monitorHeight + 20);

    backgroundContext.fillStyle = "#07101d";
    backgroundContext.fillRect(screenX, screenY, screenWidth, monitorHeight - 14);
    backgroundContext.shadowColor = accent;
    backgroundContext.shadowBlur = 12;
    backgroundContext.strokeStyle = accent;
    backgroundContext.globalAlpha = 0.62;
    backgroundContext.strokeRect(screenX, screenY, screenWidth, monitorHeight - 14);
    backgroundContext.globalAlpha = 1;
    backgroundContext.shadowBlur = 0;

    backgroundContext.fillStyle = accent;
    backgroundContext.globalAlpha = 0.38;
    backgroundContext.fillRect(screenX + 9, screenY + 10, screenWidth * 0.48, 3);
    backgroundContext.globalAlpha = 0.22;
    for (let line = 0; line < 3; line += 1) {
      const lineY = screenY + 23 + line * 10;
      backgroundContext.fillRect(screenX + 9, lineY, screenWidth * (0.25 + line * 0.13), 2);
    }
    backgroundContext.globalAlpha = pulse;
    backgroundContext.fillRect(screenX + screenWidth - 32, screenY + 11, 18, 3);

    // A small red indicator blinks to suggest an unresolved lab alert.
    if (hasError && Math.sin(time * 0.004) > -0.3) {
      backgroundContext.globalAlpha = 0.85;
      backgroundContext.shadowColor = "#ff5364";
      backgroundContext.shadowBlur = 8;
      backgroundContext.fillStyle = "#ff5364";
      backgroundContext.beginPath();
      backgroundContext.arc(x + width - 15, y + monitorHeight + 9, 3, 0, Math.PI * 2);
      backgroundContext.fill();
    }

    backgroundContext.shadowBlur = 0;
    backgroundContext.globalAlpha = 1;
    backgroundContext.fillStyle = "#29374b";
    backgroundContext.fillRect(x + width * 0.42, y + monitorHeight + 20, width * 0.16, 20);
    backgroundContext.fillStyle = "#202d40";
    backgroundContext.fillRect(x + width * 0.26, y + monitorHeight + 40, width * 0.48, 8);
    backgroundContext.fillStyle = "#111d2d";
    backgroundContext.fillRect(x - 9, y + monitorHeight + 48, width + 18, 12);
    backgroundContext.restore();
  }

  function drawDoor(x, y, width, height, time) {
    backgroundContext.save();
    backgroundContext.fillStyle = "rgba(5, 11, 21, 0.95)";
    backgroundContext.fillRect(x, y, width, height);
    backgroundContext.strokeStyle = "rgba(112, 153, 183, 0.55)";
    backgroundContext.lineWidth = 5;
    backgroundContext.strokeRect(x, y, width, height);
    backgroundContext.fillStyle = "rgba(28, 43, 62, 0.9)";
    backgroundContext.fillRect(x + 12, y + 13, width / 2 - 15, height - 26);
    backgroundContext.fillRect(x + width / 2 + 3, y + 13, width / 2 - 15, height - 26);
    backgroundContext.strokeStyle = "rgba(72, 224, 220, 0.3)";
    backgroundContext.lineWidth = 2;
    backgroundContext.strokeRect(x + 20, y + 24, width - 40, height - 48);

    backgroundContext.shadowColor = "#48e0dc";
    backgroundContext.shadowBlur = 13;
    backgroundContext.globalAlpha = 0.5 + Math.sin(time * 0.002) * 0.12;
    backgroundContext.fillStyle = "#48e0dc";
    backgroundContext.fillRect(x + width / 2 - 2, y + 36, 4, height - 72);
    backgroundContext.globalAlpha = 1;
    backgroundContext.shadowBlur = 0;
    backgroundContext.fillStyle = "#a879ff";
    backgroundContext.fillRect(x + 18, y - 9, width - 36, 5);
    backgroundContext.restore();
  }

  // Midground equipment: cables, circuit boards, terminals, and a lab door.
  function drawLaboratoryObjectsLayer(time) {
    drawPipe([[0, 151], [275, 151], [302, 171], [302, 194]], "#48e0dc", 8);
    drawPipe([[1280, 151], [1005, 151], [978, 171], [978, 194]], "#a879ff", 8);
    drawPipe([[72, 76], [72, 112], [190, 112]], "#387fc1", 6);
    drawPipe([[1208, 76], [1208, 112], [1090, 112]], "#387fc1", 6);

    drawCircuitPanel(53, 210, 192, 124, "#48e0dc", time);
    drawCircuitPanel(1035, 210, 192, 124, "#a879ff", time);
    drawDoor(548, 211, 184, 354, time);
    drawTerminal(48, 405, 205, time, "#48e0dc", true);
    drawTerminal(1027, 405, 205, time, "#a879ff", false);

    backgroundContext.save();
    backgroundContext.fillStyle = "rgba(23, 37, 55, 0.92)";
    backgroundContext.fillRect(24, 558, 260, 12);
    backgroundContext.fillRect(996, 558, 260, 12);
    backgroundContext.fillStyle = "rgba(72, 224, 220, 0.55)";
    backgroundContext.fillRect(36, 558, 236, 2);
    backgroundContext.fillStyle = "rgba(168, 121, 255, 0.55)";
    backgroundContext.fillRect(1008, 558, 236, 2);
    backgroundContext.restore();
  }

  // Foreground floor plates, safety markings, and drifting ambient particles.
  function drawForegroundLayer(time) {
    const floorGradient = backgroundContext.createLinearGradient(0, 574, 0, sceneHeight);
    floorGradient.addColorStop(0, "#202b3c");
    floorGradient.addColorStop(0.18, "#151f30");
    floorGradient.addColorStop(1, "#090f1b");
    backgroundContext.fillStyle = floorGradient;
    backgroundContext.fillRect(0, 574, sceneWidth, sceneHeight - 574);

    backgroundContext.fillStyle = "rgba(72, 224, 220, 0.65)";
    backgroundContext.fillRect(0, 574, sceneWidth, 2);
    backgroundContext.strokeStyle = "rgba(112, 147, 177, 0.2)";
    backgroundContext.lineWidth = 1;
    for (let x = 24; x < sceneWidth; x += 96) {
      backgroundContext.beginPath();
      backgroundContext.moveTo(x, 584);
      backgroundContext.lineTo(x, sceneHeight);
      backgroundContext.stroke();
    }
    for (let y = 604; y < sceneHeight; y += 38) {
      backgroundContext.beginPath();
      backgroundContext.moveTo(0, y);
      backgroundContext.lineTo(sceneWidth, y);
      backgroundContext.stroke();
    }

    // Short hazard stripes and floor lights add detail at the far edges.
    backgroundContext.save();
    backgroundContext.globalAlpha = 0.46;
    for (let x = 42; x < 198; x += 22) {
      backgroundContext.fillStyle = x % 2 === 0 ? "#a879ff" : "#101827";
      backgroundContext.fillRect(x, 690, 12, 5);
    }
    for (let x = 1082; x < 1238; x += 22) {
      backgroundContext.fillStyle = x % 2 === 0 ? "#a879ff" : "#101827";
      backgroundContext.fillRect(x, 690, 12, 5);
    }
    backgroundContext.restore();

    particles.forEach((particle) => {
      const drift = reducedMotion.matches ? 0 : (time * particle.speed) % sceneWidth;
      const x = (particle.x * sceneWidth + drift) % sceneWidth;
      const y = particle.y * 560;
      const pulse = reducedMotion.matches ? 0.4 : 0.25 + (Math.sin(time * 0.001 + particle.phase) + 1) * 0.16;

      backgroundContext.globalAlpha = pulse;
      backgroundContext.fillStyle = particle.purple ? "#a879ff" : "#48e0dc";
      backgroundContext.beginPath();
      backgroundContext.arc(x, y, particle.size, 0, Math.PI * 2);
      backgroundContext.fill();
    });
    backgroundContext.globalAlpha = 1;
  }

  function drawScene(time, scheduleNextFrame = true) {
    backgroundContext.setTransform(1, 0, 0, 1, 0, 0);
    backgroundContext.clearRect(0, 0, backgroundCanvas.width, backgroundCanvas.height);

    // Cover the viewport without distorting the 16:9 scene artwork.
    backgroundContext.setTransform(
      sceneScale * pixelRatio,
      0,
      0,
      sceneScale * pixelRatio,
      sceneOffsetX * pixelRatio,
      sceneOffsetY * pixelRatio,
    );

    drawBackgroundLayer();
    drawLaboratoryObjectsLayer(time);
    drawForegroundLayer(time);

    if (!reducedMotion.matches && scheduleNextFrame) {
      requestAnimationFrame(drawScene);
    }
  }

  function resizeCanvas() {
    pixelRatio = Math.min(window.devicePixelRatio || 1, 1.5);
    viewportWidth = window.innerWidth;
    viewportHeight = window.innerHeight;
    backgroundCanvas.width = Math.round(viewportWidth * pixelRatio);
    backgroundCanvas.height = Math.round(viewportHeight * pixelRatio);

    sceneScale = Math.max(viewportWidth / sceneWidth, viewportHeight / sceneHeight);
    sceneOffsetX = (viewportWidth - sceneWidth * sceneScale) / 2;
    sceneOffsetY = (viewportHeight - sceneHeight * sceneScale) / 2;

    // Keep particle positions stable when the browser is resized.
    particles = Array.from({ length: 30 }, () => ({
      x: Math.random(),
      y: Math.random(),
      size: Math.random() * 1.5 + 0.5,
      phase: Math.random() * Math.PI * 2,
      speed: Math.random() * 0.012 + 0.004,
      purple: Math.random() > 0.72,
    }));

    drawScene(0, false);
  }

  window.addEventListener("resize", resizeCanvas);
  resizeCanvas();

  if (!reducedMotion.matches) {
    requestAnimationFrame(drawScene);
  }
}

// Draw DebugBot from original Canvas shapes for the gameplay preview screen.
const debugBotCanvas = document.querySelector("#debugbot-canvas");
const debugBotContext = debugBotCanvas?.getContext("2d");
let debugBotPixelRatio = 1;
let debugBotAnimationPending = false;

function drawRobotRoundedRect(x, y, width, height, radius, fill, stroke, lineWidth) {
  debugBotContext.beginPath();
  debugBotContext.moveTo(x + radius, y);
  debugBotContext.lineTo(x + width - radius, y);
  debugBotContext.quadraticCurveTo(x + width, y, x + width, y + radius);
  debugBotContext.lineTo(x + width, y + height - radius);
  debugBotContext.quadraticCurveTo(x + width, y + height, x + width - radius, y + height);
  debugBotContext.lineTo(x + radius, y + height);
  debugBotContext.quadraticCurveTo(x, y + height, x, y + height - radius);
  debugBotContext.lineTo(x, y + radius);
  debugBotContext.quadraticCurveTo(x, y, x + radius, y);
  debugBotContext.closePath();
  debugBotContext.fillStyle = fill;
  debugBotContext.fill();

  if (stroke) {
    debugBotContext.strokeStyle = stroke;
    debugBotContext.lineWidth = lineWidth || 2;
    debugBotContext.stroke();
  }
}

function drawRobotCircle(x, y, radius, fill, stroke) {
  debugBotContext.beginPath();
  debugBotContext.arc(x, y, radius, 0, Math.PI * 2);
  debugBotContext.fillStyle = fill;
  debugBotContext.fill();

  if (stroke) {
    debugBotContext.strokeStyle = stroke;
    debugBotContext.lineWidth = 2;
    debugBotContext.stroke();
  }
}

function drawDebugBot(time) {
  if (!debugBotContext) {
    return;
  }

  debugBotContext.setTransform(debugBotPixelRatio, 0, 0, debugBotPixelRatio, 0, 0);
  debugBotContext.clearRect(0, 0, 160, 140);

  const idleBob = reducedMotion.matches ? 0 : Math.sin(time * 0.0018) * 2;
  const eyeGlow = 0.7 + Math.sin(time * 0.003) * 0.22;

  // A soft floor shadow helps the robot feel grounded while it gently floats.
  debugBotContext.save();
  debugBotContext.globalAlpha = 0.3 + Math.sin(time * 0.0018) * 0.05;
  debugBotContext.fillStyle = "#48e0dc";
  debugBotContext.shadowColor = "#48e0dc";
  debugBotContext.shadowBlur = 12;
  debugBotContext.beginPath();
  debugBotContext.ellipse(80, 133, 31, 5, 0, 0, Math.PI * 2);
  debugBotContext.fill();
  debugBotContext.restore();

  debugBotContext.save();
  debugBotContext.translate(0, idleBob);

  // Short articulated legs and feet create a compact side-view silhouette.
  const armorGradient = debugBotContext.createLinearGradient(45, 40, 116, 128);
  armorGradient.addColorStop(0, "#f5f8fc");
  armorGradient.addColorStop(0.52, "#c8d6e5");
  armorGradient.addColorStop(1, "#8296ad");

  drawRobotRoundedRect(61, 113, 15, 17, 5, armorGradient, "#23364d", 2);
  drawRobotRoundedRect(84, 113, 15, 17, 5, armorGradient, "#23364d", 2);
  drawRobotRoundedRect(55, 126, 23, 8, 4, "#dce6f0", "#23364d", 2);
  drawRobotRoundedRect(82, 126, 23, 8, 4, "#dce6f0", "#23364d", 2);
  debugBotContext.fillStyle = "#48e0dc";
  debugBotContext.fillRect(61, 130, 10, 2);
  debugBotContext.fillRect(88, 130, 10, 2);

  // Small segmented arms remain at rest; they do not move or respond to input.
  drawRobotRoundedRect(40, 82, 14, 23, 6, armorGradient, "#23364d", 2);
  drawRobotRoundedRect(106, 82, 14, 23, 6, armorGradient, "#23364d", 2);
  drawRobotCircle(45, 103, 6, "#253a52", "#48e0dc");
  drawRobotCircle(115, 103, 6, "#253a52", "#48e0dc");
  drawRobotRoundedRect(37, 105, 10, 19, 4, "#9dafc2", "#23364d", 2);
  drawRobotRoundedRect(113, 105, 10, 19, 4, "#9dafc2", "#23364d", 2);
  drawRobotRoundedRect(34, 120, 14, 8, 3, "#e1eaf3", "#23364d", 2);
  drawRobotRoundedRect(112, 120, 14, 8, 3, "#e1eaf3", "#23364d", 2);
  debugBotContext.fillStyle = "#48e0dc";
  debugBotContext.fillRect(37, 123, 7, 2);
  debugBotContext.fillRect(116, 123, 7, 2);

  // Rounded white armor and a dark face screen keep the character friendly.
  drawRobotRoundedRect(56, 83, 48, 39, 11, armorGradient, "#23364d", 3);
  drawRobotRoundedRect(70, 77, 20, 12, 4, "#354b64", "#23364d", 2);
  drawRobotRoundedRect(65, 92, 30, 22, 6, "#17263b", "#48e0dc", 1.5);
  drawRobotRoundedRect(71, 97, 18, 12, 3, "#243953", "#8296ad", 1);
  debugBotContext.fillStyle = "#48e0dc";
  debugBotContext.fillRect(74, 101, 12, 2);
  drawRobotCircle(64, 87, 3, "#48e0dc");
  drawRobotCircle(96, 87, 3, "#a879ff");

  // The head has a cyan-lit face, a gentle glow, and a small antenna.
  drawRobotCircle(48, 59, 5, "#a8bbce", "#23364d");
  drawRobotCircle(112, 59, 5, "#a8bbce", "#23364d");
  drawRobotRoundedRect(47, 36, 66, 49, 16, armorGradient, "#23364d", 3);
  drawRobotRoundedRect(55, 46, 50, 30, 10, "#101c30", "#415c77", 2);

  debugBotContext.save();
  debugBotContext.globalAlpha = eyeGlow;
  debugBotContext.shadowColor = "#48e0dc";
  debugBotContext.shadowBlur = 10 + Math.sin(time * 0.003) * 3;
  drawRobotCircle(69, 60, 5, "#72fff6");
  drawRobotCircle(91, 60, 5, "#72fff6");
  debugBotContext.restore();

  debugBotContext.strokeStyle = "#48e0dc";
  debugBotContext.globalAlpha = 0.76;
  debugBotContext.lineWidth = 2;
  debugBotContext.beginPath();
  debugBotContext.moveTo(75, 69);
  debugBotContext.lineTo(85, 69);
  debugBotContext.stroke();
  debugBotContext.globalAlpha = 1;

  debugBotContext.strokeStyle = "#60768f";
  debugBotContext.lineWidth = 2;
  debugBotContext.beginPath();
  debugBotContext.moveTo(80, 36);
  debugBotContext.lineTo(80, 28);
  debugBotContext.stroke();
  debugBotContext.save();
  debugBotContext.shadowColor = "#a879ff";
  debugBotContext.shadowBlur = 9;
  drawRobotCircle(80, 26, 4, "#a879ff");
  debugBotContext.restore();

  debugBotContext.restore();
}

function resizeDebugBotCanvas() {
  if (!debugBotCanvas || !debugBotContext) {
    return;
  }

  debugBotPixelRatio = Math.min(window.devicePixelRatio || 1, 2);
  debugBotCanvas.width = Math.round(160 * debugBotPixelRatio);
  debugBotCanvas.height = Math.round(140 * debugBotPixelRatio);
  drawDebugBot(0);
}

function animateDebugBot(time) {
  debugBotAnimationPending = false;
  drawDebugBot(time);

  const previewScreen = debugBotCanvas?.closest("[data-screen]");
  if (!reducedMotion.matches && previewScreen && !previewScreen.hidden) {
    debugBotAnimationPending = true;
    requestAnimationFrame(animateDebugBot);
  }
}

function setDebugBotPreview(isVisible) {
  if (!debugBotCanvas || !debugBotContext) {
    return;
  }

  if (!isVisible) {
    return;
  }

  if (reducedMotion.matches) {
    drawDebugBot(0);
  } else if (!debugBotAnimationPending) {
    debugBotAnimationPending = true;
    requestAnimationFrame(animateDebugBot);
  }
}

if (debugBotCanvas && debugBotContext) {
  resizeDebugBotCanvas();
  window.addEventListener("resize", resizeDebugBotCanvas);
}

// Movement is enabled only on the active game screen.
const gameplayCanvas = document.querySelector("#gameplay-canvas");
const gameplayContext = gameplayCanvas?.getContext("2d");
const terminalPrompt = document.querySelector("#terminal-prompt");
const terminalOverlay = document.querySelector("#debug-terminal-overlay");
const scoreDisplays = document.querySelectorAll("#debug-score, #terminal-score");
const questionNumberDisplay = document.querySelector("#question-number");
const totalQuestionDisplay = document.querySelector("#total-question-count");
const questionDifficultyDisplay = document.querySelector("#question-difficulty");
const questionProgress = document.querySelector("#question-progress");
const questionProgressFill = document.querySelector("#question-progress-fill");
const questionPanel = document.querySelector("#debug-question-panel");
const completionPanel = document.querySelector("#all-bugs-fixed");
const difficultySelect = document.querySelector("#puzzle-difficulty");
const questionTitle = document.querySelector("#debug-question-title");
const questionCode = document.querySelector("#debug-code");
const questionPrompt = document.querySelector("#debug-terminal-question");
const answerContainer = document.querySelector("#terminal-answers");
const terminalFeedback = document.querySelector("#terminal-feedback");
const terminalExplanation = document.querySelector("#terminal-explanation");
const nextQuestionButton = document.querySelector("#next-question");
const puzzlePointsReward = document.querySelector("#puzzle-points-reward");
const finalScoreDisplay = document.querySelector("#final-score");
const finalExplanation = document.querySelector("#final-explanation");
const completionTitle = completionPanel.querySelector("h3");
const completionFeedback = document.querySelector("#final-feedback");
const completionMessage = document.querySelector("#puzzle-completion-message");
const robotWidth = 160;
const robotHeight = 140;
const movementSpeed = 280;
let gameplayPixelRatio = 1;

// This console is placed beside the central lab door in the same scene coordinates as DebugBot.
const debugTerminalPosition = {
  x: 700,
  y: 405,
  width: 140,
  height: 160,
  centerX: 770,
  centerY: 490,
  interactionRadius: 110,
};

function drawDebugTerminal(context, timestamp) {
  const { x, y, width, height } = debugTerminalPosition;
  const completed = gameState.terminalCompleted;
  const accent = completed ? "#55e69a" : "#48e0dc";
  const pulse = 0.65 + Math.sin(timestamp / 380) * 0.2;
  const screenX = x + 10;
  const screenY = y + 12;

  context.save();
  context.shadowColor = completed ? "#55e69a" : "#a879ff";
  context.shadowBlur = 12 + pulse * 8;
  context.fillStyle = "#101b2c";
  context.fillRect(x, y, width, height - 8);
  context.strokeStyle = completed ? "#55e69a" : "#6574b5";
  context.lineWidth = 2;
  context.strokeRect(x + 1, y + 1, width - 2, height - 10);
  context.shadowBlur = 0;

  // The screen, controls, and stand make this interaction point visible in the lab.
  context.fillStyle = "#07111e";
  context.fillRect(screenX, screenY, width - 20, 76);
  context.strokeStyle = accent;
  context.lineWidth = 1.5;
  context.strokeRect(screenX + 1, screenY + 1, width - 22, 74);
  context.fillStyle = completed ? "#55e69a" : "#9bcfff";
  context.font = "bold 8px Consolas, monospace";
  context.fillText(completed ? "ALL BUGS FIXED" : "DEBUG NODE", screenX + 7, screenY + 13);

  context.fillStyle = "rgba(72, 224, 220, 0.75)";
  context.fillRect(screenX + 8, screenY + 22, 38, 2);
  context.fillStyle = "rgba(168, 121, 255, 0.82)";
  context.fillRect(screenX + 8, screenY + 30, 65, 2);
  context.fillStyle = "rgba(72, 224, 220, 0.55)";
  context.fillRect(screenX + 8, screenY + 38, 52, 2);
  context.fillStyle = completed ? "#55e69a" : "#ff596d";
  context.beginPath();
  context.arc(x + width - 16, screenY + 12, 3, 0, Math.PI * 2);
  context.fill();

  context.fillStyle = "#26364b";
  context.fillRect(x + 8, y + 94, width - 16, 23);
  context.fillStyle = "#60718a";
  for (let key = 0; key < 8; key += 1) {
    context.fillRect(x + 14 + key * 14, y + 101, 8, 3);
    context.fillRect(x + 14 + key * 14, y + 108, 8, 3);
  }
  context.fillStyle = "#1a2a3e";
  context.fillRect(x + 49, y + 117, 42, 31);
  context.fillStyle = "#405878";
  context.fillRect(x + 22, y + 149, width - 44, 5);
  context.fillRect(x + 35, y + 154, width - 70, 5);

  const beaconX = x + width / 2;
  context.globalAlpha = pulse;
  context.strokeStyle = accent;
  context.lineWidth = 2;
  context.beginPath();
  context.moveTo(beaconX, y - 10);
  context.lineTo(beaconX, y - 2);
  context.stroke();
  context.beginPath();
  context.arc(beaconX, y - 13, 4, 0, Math.PI * 2);
  context.fillStyle = accent;
  context.fill();
  context.restore();
}

function isPlayerNearDebugTerminal() {
  const playerCenterX = gameState.x + robotWidth / 2;
  const playerCenterY = gameState.y + robotHeight / 2;
  const distance = Math.hypot(
    playerCenterX - debugTerminalPosition.centerX,
    playerCenterY - debugTerminalPosition.centerY,
  );

  return distance <= debugTerminalPosition.interactionRadius;
}

function updateTerminalPrompt() {
  if (!terminalPrompt) {
    return;
  }

  terminalPrompt.hidden = !(
    gameState.active &&
    !gameState.terminalOpen &&
    isPlayerNearDebugTerminal()
  );
}

function updateScoreDisplays() {
  scoreDisplays.forEach((display) => {
    display.textContent = String(gameState.score);
  });
}

function getCurrentPuzzleLevel() {
  return gameState.level.startsWith("Level 2") ? "level-2" : "level-1";
}

function renderPuzzleUI() {
  const difficulty = difficultySelect.value;
  const progress = puzzleManager.getProgress({
    difficulty,
    level: getCurrentPuzzleLevel(),
  });
  const puzzle = puzzleManager.currentPuzzle;
  const puzzleIsSolved = puzzleManager.isCurrentPuzzleCompleted();
  const showCompletion = !puzzle || progress.isComplete;

  gameState.terminalCompleted = progress.isComplete;
  questionNumberDisplay.textContent = String(progress.currentPuzzleNumber);
  totalQuestionDisplay.textContent = String(progress.totalCount);
  questionDifficultyDisplay.textContent = puzzle ? puzzle.difficulty : difficulty;
  questionProgress.setAttribute("aria-valuemax", String(Math.max(progress.totalCount, 1)));
  questionProgress.setAttribute("aria-valuenow", String(progress.completedCount));
  questionProgressFill.style.width = `${progress.progressPercent}%`;
  puzzlePointsReward.textContent = puzzle ? String(puzzle.pointsReward) : "0";
  questionPanel.hidden = showCompletion;
  completionPanel.hidden = !showCompletion;

  if (showCompletion) {
    const difficultyName = difficultySelect.options[difficultySelect.selectedIndex].text;
    completionTitle.textContent = progress.isComplete ? "ALL BUGS FIXED!" : "NO PUZZLES AVAILABLE";
    completionFeedback.hidden = !puzzle;
    completionFeedback.textContent = puzzle ? "BUG FIXED!" : "";
    finalExplanation.hidden = !puzzle;
    finalExplanation.textContent = puzzle ? puzzle.explanation : "";
    completionMessage.textContent = progress.isComplete
      ? `All ${difficultyName.toLowerCase()} puzzles for this level are complete.`
      : `No ${difficultyName.toLowerCase()} puzzles are available for this level.`;
    finalScoreDisplay.textContent = String(gameState.score);
    return;
  }

  questionTitle.textContent = puzzle.title;
  questionCode.textContent = puzzle.codeSnippet;
  questionPrompt.textContent = puzzle.question;
  answerContainer.replaceChildren();

  puzzle.choices.forEach((choice) => {
    const button = document.createElement("button");
    button.type = "button";
    button.dataset.debugAnswer = choice.id;
    button.textContent = choice.text;
    button.disabled = puzzleIsSolved;

    if (puzzleIsSolved && choice.id === puzzle.correctAnswer) {
      button.classList.add("is-correct");
    }

    answerContainer.append(button);
  });

  terminalFeedback.textContent = puzzleIsSolved
    ? "BUG FIXED!"
    : "Choose the code change that fixes the error. You can retry incorrect answers.";
  terminalFeedback.className = puzzleIsSolved
    ? "terminal-feedback is-correct"
    : "terminal-feedback";
  terminalExplanation.textContent = puzzle.explanation;
  terminalExplanation.hidden = !puzzleIsSolved;
  nextQuestionButton.hidden = !puzzleIsSolved;
  nextQuestionButton.textContent = "NEXT PUZZLE";
}

function openDebugTerminal() {
  if (
    !gameState.active ||
    gameState.terminalOpen ||
    !isPlayerNearDebugTerminal() ||
    !terminalOverlay
  ) {
    return;
  }

  gameState.terminalOpen = true;
  gameState.keys.clear();
  puzzleManager.selectPuzzle({
    difficulty: difficultySelect.value,
    level: getCurrentPuzzleLevel(),
  });
  renderPuzzleUI();
  terminalOverlay.hidden = false;
  updateScoreDisplays();
  updateTerminalPrompt();

  const firstAction =
    answerContainer.querySelector("button:not(:disabled)") ||
    (!nextQuestionButton.hidden && nextQuestionButton) ||
    terminalOverlay.querySelector("[data-terminal-close]");
  firstAction?.focus({ preventScroll: true });
}

function closeDebugTerminal() {
  if (!gameState.terminalOpen || !terminalOverlay) {
    return;
  }

  gameState.terminalOpen = false;
  gameState.keys.clear();
  terminalOverlay.hidden = true;
  updateTerminalPrompt();
  gameplayCanvas?.focus({ preventScroll: true });
}

function submitDebugAnswer(answer) {
  if (!gameState.active || !gameState.terminalOpen) {
    return;
  }

  const result = puzzleManager.checkAnswer(answer);
  if (result.alreadyCompleted) {
    return;
  }
  if (!result.isCorrect) {
    terminalFeedback.textContent = "INCORRECT! That answer does not fix this error. Try again.";
    terminalFeedback.className = "terminal-feedback is-incorrect";
    return;
  }

  gameState.score += result.pointsAwarded;
  updateScoreDisplays();
  renderPuzzleUI();

  const nextAction = gameState.terminalCompleted
    ? terminalOverlay.querySelector("[data-terminal-close]")
    : nextQuestionButton;
  nextAction?.focus({ preventScroll: true });
}

function advancePuzzle() {
  const nextPuzzle = puzzleManager.selectNextPuzzle();
  renderPuzzleUI();

  const nextAction = nextPuzzle
    ? answerContainer.querySelector("[data-debug-answer]")
    : terminalOverlay.querySelector("[data-terminal-close]");
  nextAction?.focus({ preventScroll: true });
}

function resizeGameplayCanvas() {
  if (!gameplayCanvas || !gameplayContext) {
    return;
  }

  gameplayPixelRatio = Math.min(window.devicePixelRatio || 1, 1.5);
  gameplayCanvas.width = Math.round(window.innerWidth * gameplayPixelRatio);
  gameplayCanvas.height = Math.round(window.innerHeight * gameplayPixelRatio);

  if (gameState.active) {
    const bounds = getPlayerBounds();
    gameState.x = Math.max(bounds.minX, Math.min(bounds.maxX, gameState.x));
    gameState.y = Math.max(bounds.minY, Math.min(bounds.maxY, gameState.y));
  }

  updateTerminalPrompt();
  drawPlayer();
}

function drawPlayer() {
  if (!gameplayCanvas || !gameplayContext) {
    return;
  }

  gameplayContext.setTransform(1, 0, 0, 1, 0, 0);
  gameplayContext.clearRect(0, 0, gameplayCanvas.width, gameplayCanvas.height);

  if (!gameState.active || !debugBotCanvas) {
    return;
  }

  const { scale, offsetX, offsetY } = getSceneTransform();
  gameplayContext.setTransform(
    scale * gameplayPixelRatio,
    0,
    0,
    scale * gameplayPixelRatio,
    offsetX * gameplayPixelRatio,
    offsetY * gameplayPixelRatio,
  );
  drawDebugTerminal(gameplayContext, performance.now());
  gameplayContext.drawImage(
    debugBotCanvas,
    gameState.x,
    gameState.y,
    robotWidth,
    robotHeight,
  );
}

// Keep the game view aligned with the same proportional crop as the backdrop.
function getSceneTransform() {
  const scale = Math.max(
    window.innerWidth / sceneWidth,
    window.innerHeight / sceneHeight,
  );
  return {
    scale,
    offsetX: (window.innerWidth - sceneWidth * scale) / 2,
    offsetY: (window.innerHeight - sceneHeight * scale) / 2,
  };
}

// Convert the visible canvas edges back into the laboratory's logical units.
function getPlayerBounds() {
  const { scale, offsetX, offsetY } = getSceneTransform();
  const minX = Math.max(0, -offsetX / scale);
  const minY = Math.max(0, -offsetY / scale);

  return {
    minX,
    minY,
    maxX: Math.max(
      minX,
      Math.min(sceneWidth - robotWidth, (window.innerWidth - offsetX) / scale - robotWidth),
    ),
    maxY: Math.max(
      minY,
      Math.min(sceneHeight - robotHeight, (window.innerHeight - offsetY) / scale - robotHeight),
    ),
  };
}

function updatePlayer(deltaSeconds) {
  if (!gameState.active || gameState.terminalOpen) {
    return;
  }

  let horizontal = 0;
  let vertical = 0;

  if (gameState.keys.has("ArrowLeft") || gameState.keys.has("KeyA")) horizontal -= 1;
  if (gameState.keys.has("ArrowRight") || gameState.keys.has("KeyD")) horizontal += 1;
  if (gameState.keys.has("ArrowUp") || gameState.keys.has("KeyW")) vertical -= 1;
  if (gameState.keys.has("ArrowDown") || gameState.keys.has("KeyS")) vertical += 1;

  // Normalize diagonal input so moving in two directions is not faster.
  const length = Math.hypot(horizontal, vertical);
  if (length > 0) {
    horizontal /= length;
    vertical /= length;
  }

  gameState.x += horizontal * movementSpeed * deltaSeconds;
  gameState.y += vertical * movementSpeed * deltaSeconds;

  // Clamp the whole sprite inside the portion of the scene visible in this viewport.
  const bounds = getPlayerBounds();
  gameState.x = Math.max(bounds.minX, Math.min(bounds.maxX, gameState.x));
  gameState.y = Math.max(bounds.minY, Math.min(bounds.maxY, gameState.y));
}

function runGameFrame(timestamp) {
  if (!gameState.active) {
    gameFrameId = 0;
    return;
  }

  const deltaSeconds = previousGameFrameTime
    ? Math.min((timestamp - previousGameFrameTime) / 1000, 0.05)
    : 0;
  previousGameFrameTime = timestamp;

  updatePlayer(deltaSeconds);
  drawDebugBot(timestamp);
  updateTerminalPrompt();
  drawPlayer();
  gameFrameId = requestAnimationFrame(runGameFrame);
}

function setGameActive(isActive) {
  gameState.active = isActive;
  gameState.terminalOpen = false;
  document.body.classList.toggle("game-active", isActive);
  gameState.keys.clear();
  previousGameFrameTime = 0;
  updateScoreDisplays();

  if (isActive) {
    gameState.terminalCompleted = puzzleManager.getProgress({
      difficulty: difficultySelect.value,
      level: getCurrentPuzzleLevel(),
    }).isComplete;
  }

  if (terminalOverlay) {
    terminalOverlay.hidden = true;
  }

  if (!isActive) {
    updateTerminalPrompt();
    drawPlayer();
    return;
  }

  const bounds = getPlayerBounds();
  gameState.x = (bounds.minX + bounds.maxX) / 2;
  gameState.y = Math.max(bounds.minY, Math.min(bounds.maxY, sceneHeight - robotHeight - 140));
  drawDebugBot(0);
  updateTerminalPrompt();
  resizeGameplayCanvas();

  if (!gameFrameId) {
    gameFrameId = requestAnimationFrame(runGameFrame);
  }
}

const movementKeys = new Set([
  "ArrowUp",
  "ArrowDown",
  "ArrowLeft",
  "ArrowRight",
  "KeyW",
  "KeyA",
  "KeyS",
  "KeyD",
]);

window.addEventListener("keydown", (event) => {
  if (gameState.terminalOpen && event.key === "Tab" && terminalOverlay) {
    const focusableElements = Array.from(
      terminalOverlay.querySelectorAll(
        "button:not(:disabled), select:not(:disabled), input:not(:disabled), a[href], [tabindex]:not([tabindex='-1'])",
      ),
    ).filter((element) => !element.closest("[hidden]"));
    const firstElement = focusableElements[0];
    const lastElement = focusableElements[focusableElements.length - 1];

    if (!focusableElements.includes(document.activeElement)) {
      event.preventDefault();
      (event.shiftKey ? lastElement : firstElement)?.focus();
    } else if (event.shiftKey && document.activeElement === firstElement) {
      event.preventDefault();
      lastElement?.focus();
    } else if (!event.shiftKey && document.activeElement === lastElement) {
      event.preventDefault();
      firstElement?.focus();
    }
    return;
  }

  if (gameState.terminalOpen && event.code === "Escape") {
    event.preventDefault();
    closeDebugTerminal();
    return;
  }

  if (!gameState.active) {
    return;
  }

  if (event.code === "KeyE") {
    if (!gameState.terminalOpen && isPlayerNearDebugTerminal()) {
      event.preventDefault();
      openDebugTerminal();
    }
    return;
  }

  if (gameState.terminalOpen || !movementKeys.has(event.code)) {
    return;
  }

  event.preventDefault();
  gameState.keys.add(event.code);
});

window.addEventListener("keyup", (event) => {
  if (movementKeys.has(event.code)) {
    gameState.keys.delete(event.code);
  }
});

window.addEventListener("blur", () => {
  gameState.keys.clear();
});

window.addEventListener("resize", resizeGameplayCanvas);
resizeGameplayCanvas();
