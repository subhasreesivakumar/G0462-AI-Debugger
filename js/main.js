// Switch between the menu's pre-built screens without reloading the page.
const screens = document.querySelectorAll("[data-screen]");
const defaultGameLevel = "Level 1 — Beginner Debugging Laboratory";
const levelTwoGameLevel = "Level 2 — Advanced Cyber Laboratory";
const levelThreeGameLevel = "Level 3 — LOGIC MASTER";
const levelFourGameLevel = "Level 4 — CYBER SECURITY CHALLENGE";
const levelFiveGameLevel = "Level 5 — ULTIMATE AI CORE";
const levelTimerDurationMilliseconds = 10 * 60 * 1000;
const puzzleManager = new window.PuzzleManager(window.DEBUG_QUESTIONS);
const gameState = {
  active: false,
  paused: false,
  level: defaultGameLevel,
  x: 0,
  y: 0,
  keys: new Set(),
  score: 0,
  gameOver: false,
  terminalCompleted: false,
  terminalOpen: false,
  levelCompleted: false,
  completedTerminalIds: new Set(),
  currentTerminalId: null,
  levelScoreStart: 0,
  levelElapsedMilliseconds: 0,
  levelTimeRemainingMilliseconds: levelTimerDurationMilliseconds,
  incorrectAnswerCount: 0,
  completionBonus: 0,
  levelTwoUnlocked: false,
  levelThreeUnlocked: false,
  levelFourUnlocked: false,
  levelFiveUnlocked: false,
  levelTwoSystems: {
    power: false,
    security: false,
    energy: false,
    aiCore: false,
  },
  levelTwoDoors: [],
  levelTwoResources: {
    energy: 100,
    attempts: 5,
    energyRestorationUsed: false,
  },
  levelTwoHazards: {
    cyberVirusX: 0,
    cyberVirusDirection: 1,
    movingEnergyX: 0,
    movingEnergyDirection: 1,
    damageCooldownUntil: 0,
    damageFlashStartedAt: 0,
    damageFlashUntil: 0,
  },
  aiCoreActivationFlashUntil: 0,
};
const levelOneCompletionBonus = 100;
const levelTwoMaximumEnergy = 100;
const levelTwoStartingAttempts = 5;
const levelFiveStartingAttempts = 4;
const levelTwoGeneratorRestoreAmount = 25;
const progressStorageKey = "g0462-ai-debugger-progress";

gameState.completedLevels = new Set();
gameState.bestScores = {};

function loadProgress() {
  try {
    const saved = JSON.parse(window.localStorage.getItem(progressStorageKey) || "{}");
    const completedLevels = Array.isArray(saved.completedLevels)
      ? saved.completedLevels
      : [];
    gameState.completedLevels = new Set(
      completedLevels.filter((level) => /^level-[1-5]$/.test(level)),
    );
    gameState.bestScores = saved.bestScores &&
      typeof saved.bestScores === "object"
      ? saved.bestScores
      : {};

    gameState.levelTwoUnlocked = gameState.completedLevels.has("level-1");
    gameState.levelThreeUnlocked = gameState.completedLevels.has("level-2");
    gameState.levelFourUnlocked = gameState.completedLevels.has("level-3");
    gameState.levelFiveUnlocked = gameState.completedLevels.has("level-4");
  } catch (error) {
    gameState.completedLevels = new Set();
    gameState.bestScores = {};
  }
}

function saveProgress() {
  try {
    window.localStorage.setItem(progressStorageKey, JSON.stringify({
      completedLevels: Array.from(gameState.completedLevels),
      bestScores: gameState.bestScores,
    }));
  } catch (error) {
    // Progress remains available for the current session if storage is unavailable.
  }
}

function recordCompletedLevel(levelId, score) {
  gameState.completedLevels.add(levelId);
  const previousBest = Number(gameState.bestScores[levelId] || 0);
  if (Number.isFinite(score) && score > previousBest) {
    gameState.bestScores[levelId] = score;
  }
  saveProgress();
  updateLevelTwoUnlockUI();
}

loadProgress();
const soundManager = new window.SoundManager({
  movement: { src: "assets/sounds/movement.wav", gain: 0.13, cooldownMs: 440 },
  terminalOpen: { src: "assets/sounds/terminal-open.wav", gain: 0.42, cooldownMs: 300 },
  debugSuccess: { src: "assets/sounds/debug-success.wav", gain: 0.4, cooldownMs: 240 },
  debugError: { src: "assets/sounds/debug-error.wav", gain: 0.32, cooldownMs: 240 },
  switch: { src: "assets/sounds/switch-activate.wav", gain: 0.38, cooldownMs: 240 },
  doorOpen: { src: "assets/sounds/door-open.wav", gain: 0.36, cooldownMs: 650 },
  lowEnergy: { src: "assets/sounds/energy-low.wav", gain: 0.32, cooldownMs: 1800 },
  criticalEnergy: { src: "assets/sounds/energy-critical.wav", gain: 0.4, cooldownMs: 1200 },
  energyRestore: { src: "assets/sounds/energy-restore.wav", gain: 0.38, cooldownMs: 260 },
  damage: { src: "assets/sounds/damage.wav", gain: 0.4, cooldownMs: 1100 },
  levelComplete: { src: "assets/sounds/level-complete.wav", gain: 0.45, cooldownMs: 700 },
  gameOver: { src: "assets/sounds/game-over.wav", gain: 0.42, cooldownMs: 700 },
});
let gameFrameId = 0;
let previousGameFrameTime = 0;
let redrawGameBackground = () => {};
let levelTwoNotificationTimeout = 0;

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
    activeLevelHeading.textContent = isLevelOneSelected()
      ? window.LEVEL_ONE_DATA.title
      : gameState.level;
  }

  const isLevelOneEntry = screenName === "game" && isLevelOneSelected();
  const isLevelTwoEntry = screenName === "game" && isLevelTwoSelected();
  const isLevelThreeEntry = screenName === "game" && isLevelThreeSelected();
  const isLevelFourEntry = screenName === "game" && isLevelFourSelected();
  const isLevelFiveEntry = screenName === "game" && isLevelFiveSelected();
  setLevelOneInterface(isLevelOneEntry, isLevelTwoEntry, isLevelThreeEntry, isLevelFourEntry, isLevelFiveEntry);
  if (isLevelOneEntry) {
    prepareLevelOne();
  }
  if (isLevelTwoEntry) {
    prepareLevelTwo();
  }
  if (isLevelThreeEntry) {
    prepareLevelThree();
  }
  if (isLevelFourEntry) {
    prepareLevelFour();
  }
  if (isLevelFiveEntry) {
    prepareLevelFive();
  }
  setGameActive(
    screenName === "game" &&
    !isLevelOneEntry &&
    !isLevelTwoEntry &&
    !isLevelThreeEntry &&
    !isLevelFourEntry &&
    !isLevelFiveEntry
  );
  levelOneIntroOverlay.hidden = !isLevelOneEntry;
  levelTwoIntroOverlay.hidden = !isLevelTwoEntry;
  levelThreeIntroOverlay.hidden = !isLevelThreeEntry;
  levelFourIntroOverlay.hidden = !isLevelFourEntry;
  levelFiveIntroOverlay.hidden = !isLevelFiveEntry;
  levelOneCompletionOverlay.hidden = true;
  levelTwoGameOverOverlay.hidden = true;
  levelTwoCompletionOverlay.hidden = true;
  levelThreeCompletionOverlay.hidden = true;
  levelFourCompletionOverlay.hidden = true;
  levelFiveCompletionOverlay.hidden = true;
  pauseOverlay.hidden = true;
  timerExpiredOverlay.hidden = true;
  setDebugBotPreview(screenName === "coming-soon");
  updateLevelTwoUnlockUI();
  redrawGameBackground();

  if (isLevelOneEntry) {
    levelOneIntroduction.textContent = window.LEVEL_ONE_DATA.introduction;
    beginLevelOneButton.focus({ preventScroll: true });
  }
  if (isLevelTwoEntry) {
    levelTwoIntroduction.textContent = window.LEVEL_TWO_DATA.introduction;
    beginLevelTwoButton.focus({ preventScroll: true });
  }
  if (isLevelThreeEntry) {
    levelThreeIntroduction.textContent = window.LEVEL_THREE_DATA.introduction;
    beginLevelThreeButton.focus({ preventScroll: true });
  }
  if (isLevelFourEntry) {
    levelFourIntroduction.textContent = window.LEVEL_FOUR_DATA.introduction;
    beginLevelFourButton.focus({ preventScroll: true });
  }
  if (isLevelFiveEntry) {
    levelFiveIntroduction.textContent = window.LEVEL_FIVE_DATA.introduction;
    beginLevelFiveButton.focus({ preventScroll: true });
  }
}

document.addEventListener("click", (event) => {
  const target = event.target;

  if (!(target instanceof Element)) {
    return;
  }

  soundManager.unlock();

  if (target.closest("#begin-level-one")) {
    startLevelOne();
    return;
  }

  if (target.closest("#begin-level-two")) {
    startLevelTwo();
    return;
  }

  if (target.closest("#begin-level-three")) {
    startLevelThree();
    return;
  }

  if (target.closest("#begin-level-four")) {
    startLevelFour();
    return;
  }

  if (target.closest("#begin-level-five")) {
    startLevelFive();
    return;
  }

  if (target.closest("#pause-game")) {
    pauseGame();
    return;
  }

  if (target.closest("#resume-game")) {
    resumeGame();
    return;
  }

  if (target.closest("#retry-timed-level")) {
    if (isLevelOneSelected()) {
      restartLevelOne();
    } else if (isLevelFiveSelected()) {
      restartLevelFive();
    } else if (isLevelFourSelected()) {
      restartLevelFour();
    } else if (isLevelThreeSelected()) {
      restartLevelThree();
    } else {
      restartLevelTwo();
    }
    return;
  }

  if (target.closest("#retry-level-two")) {
    if (isLevelFiveSelected()) {
      restartLevelFive();
    } else if (isLevelFourSelected()) {
      restartLevelFour();
    } else if (isLevelThreeSelected()) {
      restartLevelThree();
    } else {
      restartLevelTwo();
    }
    return;
  }

  if (target.closest("#replay-level-three")) {
    restartLevelThree();
    return;
  }

  if (target.closest("#replay-level-four")) {
    restartLevelFour();
    return;
  }

  if (target.closest("#replay-level-five")) {
    restartLevelFive();
    return;
  }

  if (target.closest("#restart-level-one")) {
    restartLevelOne();
    return;
  }

  if (target.closest("#continue-level-one")) {
    if (
      !gameState.levelCompleted ||
      !gameState.levelTwoUnlocked ||
      !isLevelOneSelected()
    ) {
      return;
    }
    gameState.level = levelTwoGameLevel;
    showScreen("game");
    return;
  }

  if (target.closest("#continue-level-two")) {
    if (!gameState.levelCompleted || !gameState.levelThreeUnlocked || !isLevelTwoSelected()) {
      return;
    }
    gameState.level = levelThreeGameLevel;
    showScreen("game");
    return;
  }

  if (target.closest("#continue-level-three")) {
    if (!gameState.levelCompleted || !gameState.levelFourUnlocked || !isLevelThreeSelected()) {
      return;
    }
    gameState.level = levelFourGameLevel;
    showScreen("game");
    return;
  }

  if (target.closest("#continue-level-four")) {
    if (!gameState.levelCompleted || !gameState.levelFiveUnlocked || !isLevelFourSelected()) {
      return;
    }
    gameState.level = levelFiveGameLevel;
    showScreen("game");
    return;
  }

  if (target.closest("#replay-level-two-victory")) {
    restartLevelTwo();
    return;
  }

  if (target.closest("#continue-after-final-victory")) {
    showScreen("main-menu");
    return;
  }

  const closeTerminalButton = target.closest("[data-terminal-close]");
  if (closeTerminalButton) {
    closeDebugTerminal();
    return;
  }

  const nextQuestionButton = target.closest("[data-next-question]");
  if (nextQuestionButton) {
    if (isLevelOneActive()) {
      closeDebugTerminal();
    } else {
      advancePuzzle();
    }
    return;
  }

  const answerButton = target.closest("[data-debug-answer]");
  if (answerButton) {
    submitDebugAnswer(answerButton.dataset.debugAnswer);
    return;
  }

  const soundEffectsToggle = target.closest("#sound-effects-toggle");
  if (soundEffectsToggle) {
    soundManager.setEnabled(!soundManager.isEnabled());
    updateAudioSettingsControls();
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
    if (
      levelButton.disabled ||
      (levelButton.dataset.level.startsWith("Level 2") && !gameState.levelTwoUnlocked) ||
      (levelButton.dataset.level.startsWith("Level 3") && !gameState.levelThreeUnlocked) ||
      (levelButton.dataset.level.startsWith("Level 4") && !gameState.levelFourUnlocked) ||
      (levelButton.dataset.level.startsWith("Level 5") && !gameState.levelFiveUnlocked)
    ) {
      return;
    }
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
  if (target instanceof HTMLInputElement && target.id === "master-volume") {
    soundManager.setMasterVolume(Number(target.value) / 100);
    updateAudioSettingsControls();
    return;
  }

  if (!(target instanceof HTMLSelectElement) || target.id !== "puzzle-difficulty") {
    return;
  }

  puzzleManager.selectPuzzle({
    difficulty: target.value,
    level: getCurrentPuzzleLevel(),
  });
  renderPuzzleUI();
  updateLevelProgressDisplay();
  if (isLevelTwoActive()) {
    completeLevelTwo();
  }
  if (isLevelFourActive()) {
    completeLevelFour();
  }
  if (isLevelThreeActive()) {
    completeLevelThree();
  }
});

document.addEventListener("input", (event) => {
  const target = event.target;
  if (!(target instanceof HTMLInputElement) || target.id !== "master-volume") {
    return;
  }

  soundManager.setMasterVolume(Number(target.value) / 100, false);
  updateAudioSettingsControls();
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

  function drawAmbientParticles(time) {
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

    drawAmbientParticles(time);
  }

  function drawLevelTwoPipe(points, accent, width) {
    backgroundContext.save();
    backgroundContext.beginPath();
    backgroundContext.moveTo(points[0][0], points[0][1]);
    points.slice(1).forEach(([x, y]) => backgroundContext.lineTo(x, y));
    backgroundContext.lineCap = "round";
    backgroundContext.lineJoin = "round";
    backgroundContext.strokeStyle = "#141c31";
    backgroundContext.lineWidth = width + 8;
    backgroundContext.stroke();
    backgroundContext.shadowColor = accent;
    backgroundContext.shadowBlur = 12;
    backgroundContext.strokeStyle = accent;
    backgroundContext.globalAlpha = 0.72;
    backgroundContext.lineWidth = 2;
    backgroundContext.stroke();
    backgroundContext.restore();
  }

  function drawLevelTwoServerRack(x, y, rackNumber, time) {
    const width = 96;
    const height = 276;
    const rackGradient = backgroundContext.createLinearGradient(x, y, x + width, y);
    rackGradient.addColorStop(0, "#111b2d");
    rackGradient.addColorStop(0.5, "#202e45");
    rackGradient.addColorStop(1, "#101929");

    backgroundContext.save();
    backgroundContext.shadowColor = "#3d9bff";
    backgroundContext.shadowBlur = 12;
    backgroundContext.fillStyle = rackGradient;
    backgroundContext.fillRect(x, y, width, height);
    backgroundContext.shadowBlur = 0;
    backgroundContext.strokeStyle = "rgba(80, 161, 255, 0.72)";
    backgroundContext.lineWidth = 2;
    backgroundContext.strokeRect(x + 1, y + 1, width - 2, height - 2);
    backgroundContext.fillStyle = "#0a1424";
    backgroundContext.fillRect(x + 8, y + 9, width - 16, 25);
    backgroundContext.fillStyle = "#83caff";
    backgroundContext.font = "bold 7px Consolas, monospace";
    backgroundContext.fillText(`AI SERVER 0${rackNumber}`, x + 12, y + 25);

    for (let slot = 0; slot < 6; slot += 1) {
      const slotY = y + 45 + slot * 34;
      backgroundContext.fillStyle = "#0b1423";
      backgroundContext.fillRect(x + 9, slotY, width - 18, 27);
      backgroundContext.strokeStyle = "rgba(82, 142, 194, 0.35)";
      backgroundContext.strokeRect(x + 9, slotY, width - 18, 27);
      backgroundContext.fillStyle = "rgba(61, 155, 255, 0.65)";
      backgroundContext.fillRect(x + 15, slotY + 7, 42 + (slot % 3) * 7, 2);
      backgroundContext.fillStyle = "rgba(72, 224, 220, 0.5)";
      backgroundContext.fillRect(x + 15, slotY + 14, 27 + (slot % 2) * 12, 2);

      const warningIsLit = Math.sin(time * 0.004 + rackNumber + slot) > -0.25;
      backgroundContext.globalAlpha = warningIsLit ? 0.95 : 0.24;
      backgroundContext.fillStyle = slot === 4 ? "#ff5364" : "#48e0dc";
      backgroundContext.beginPath();
      backgroundContext.arc(x + width - 18, slotY + 14, 2.5, 0, Math.PI * 2);
      backgroundContext.fill();
    }

    backgroundContext.globalAlpha = 1;
    backgroundContext.fillStyle = "#090f1d";
    backgroundContext.fillRect(x + 8, y + height - 6, width - 16, 6);
    backgroundContext.restore();
  }

  function drawLevelTwoDisplay(x, y, width, height, accent, time) {
    backgroundContext.save();
    backgroundContext.fillStyle = "#111c30";
    backgroundContext.fillRect(x, y, width, height);
    backgroundContext.strokeStyle = "rgba(144, 173, 206, 0.48)";
    backgroundContext.lineWidth = 2;
    backgroundContext.strokeRect(x, y, width, height);
    backgroundContext.fillStyle = "#07101d";
    backgroundContext.fillRect(x + 8, y + 8, width - 16, height - 20);
    backgroundContext.shadowColor = accent;
    backgroundContext.shadowBlur = 10;
    backgroundContext.strokeStyle = accent;
    backgroundContext.globalAlpha = 0.72;
    backgroundContext.strokeRect(x + 8, y + 8, width - 16, height - 20);
    backgroundContext.shadowBlur = 0;
    backgroundContext.globalAlpha = 0.3 + (Math.sin(time * 0.002 + x) + 1) * 0.17;
    backgroundContext.fillStyle = accent;
    for (let line = 0; line < 3; line += 1) {
      backgroundContext.fillRect(x + 15, y + 18 + line * 10, (width - 34) * (0.45 + line * 0.14), 2);
    }
    backgroundContext.globalAlpha = 1;
    backgroundContext.fillStyle = "#25364c";
    backgroundContext.fillRect(x + width * 0.42, y + height, width * 0.16, 14);
    backgroundContext.fillRect(x + width * 0.22, y + height + 14, width * 0.56, 6);
    backgroundContext.restore();
  }

  function drawLevelTwoGenerator(centerX, centerY, time, offset) {
    const energyActive = gameState.levelTwoSystems.energy;
    const pulse = (0.55 + (Math.sin(time * 0.003 + offset) + 1) * 0.18) *
      (energyActive ? 1 : 0.22);

    backgroundContext.save();
    backgroundContext.fillStyle = "#151a31";
    backgroundContext.fillRect(centerX - 40, centerY + 54, 80, 22);
    backgroundContext.strokeStyle = "rgba(168, 121, 255, 0.7)";
    backgroundContext.strokeRect(centerX - 40, centerY + 54, 80, 22);
    backgroundContext.shadowColor = "#a879ff";
    backgroundContext.shadowBlur = 18;
    backgroundContext.globalAlpha = pulse;
    backgroundContext.strokeStyle = "#b994ff";
    backgroundContext.lineWidth = 4;
    backgroundContext.beginPath();
    backgroundContext.ellipse(centerX, centerY, 36, 67, time * 0.00018 + offset, 0, Math.PI * 2);
    backgroundContext.stroke();
    backgroundContext.beginPath();
    backgroundContext.ellipse(centerX, centerY, 25, 55, -time * 0.0002 - offset, 0, Math.PI * 2);
    backgroundContext.stroke();
    backgroundContext.fillStyle = "#b994ff";
    backgroundContext.fillRect(centerX - 8, centerY - 43, 16, 88);
    backgroundContext.globalAlpha = 1;
    backgroundContext.shadowBlur = 0;
    backgroundContext.fillStyle = "#ff5364";
    backgroundContext.globalAlpha = gameState.levelTwoSystems.security
      ? Math.sin(time * 0.004 + offset) > -0.2 ? 0.95 : 0.2
      : 0.12;
    backgroundContext.beginPath();
    backgroundContext.arc(centerX, centerY + 66, 4, 0, Math.PI * 2);
    backgroundContext.fill();
    backgroundContext.restore();
  }

  function drawLevelTwoWarning(x, y, time, label, isActive) {
    const isLit = Math.sin(time * 0.004 + x) > -0.3;
    backgroundContext.save();
    backgroundContext.globalAlpha = isActive ? isLit ? 0.95 : 0.28 : 0.2;
    backgroundContext.shadowColor = "#ff5364";
    backgroundContext.shadowBlur = 10;
    backgroundContext.fillStyle = "#ff5364";
    backgroundContext.beginPath();
    backgroundContext.moveTo(x, y + 18);
    backgroundContext.lineTo(x + 18, y - 14);
    backgroundContext.lineTo(x + 36, y + 18);
    backgroundContext.closePath();
    backgroundContext.fill();
    backgroundContext.shadowBlur = 0;
    backgroundContext.fillStyle = "#211324";
    backgroundContext.font = "bold 13px Consolas, monospace";
    backgroundContext.fillText("!", x + 15, y + 9);
    backgroundContext.globalAlpha = 1;
    backgroundContext.fillStyle = "#ff9aa4";
    backgroundContext.font = "bold 7px Consolas, monospace";
    backgroundContext.fillText(label, x - 3, y + 29);
    backgroundContext.restore();
  }

  function drawLevelTwoPlatform(x, y, width, accent) {
    const platformGradient = backgroundContext.createLinearGradient(x, y, x, y + 16);
    platformGradient.addColorStop(0, "#35435a");
    platformGradient.addColorStop(1, "#131d30");

    backgroundContext.save();
    backgroundContext.fillStyle = platformGradient;
    backgroundContext.fillRect(x, y, width, 15);
    backgroundContext.strokeStyle = accent;
    backgroundContext.lineWidth = 2;
    backgroundContext.beginPath();
    backgroundContext.moveTo(x, y + 1);
    backgroundContext.lineTo(x + width, y + 1);
    backgroundContext.stroke();
    backgroundContext.fillStyle = "#18243a";
    backgroundContext.fillRect(x + 16, y + 15, 8, 10);
    backgroundContext.fillRect(x + width - 24, y + 15, 8, 10);
    backgroundContext.restore();
  }

  function drawLevelTwoSwitch(switchItem, time) {
    const isOn = gameState.levelTwoSystems[switchItem.system];
    const accent = switchItem.system === "security" ? "#ff5364" : "#48e0dc";
    const x = switchItem.x;
    const y = switchItem.y;
    const pulse = 0.7 + Math.sin(time * 0.004 + x) * 0.18;

    backgroundContext.save();
    backgroundContext.fillStyle = "#101a2d";
    backgroundContext.fillRect(x - 34, y - 70, 68, 80);
    backgroundContext.strokeStyle = isOn ? accent : "rgba(120, 146, 177, 0.5)";
    backgroundContext.lineWidth = 2;
    backgroundContext.strokeRect(x - 34, y - 70, 68, 80);
    backgroundContext.fillStyle = "#1c2940";
    backgroundContext.fillRect(x - 27, y - 61, 54, 28);
    backgroundContext.fillStyle = isOn ? accent : "#61718a";
    backgroundContext.globalAlpha = isOn ? pulse : 0.55;
    backgroundContext.shadowColor = accent;
    backgroundContext.shadowBlur = isOn ? 16 : 0;
    backgroundContext.fillRect(x - 22, y - 56, 44, 4);
    backgroundContext.globalAlpha = 1;
    backgroundContext.shadowBlur = 0;
    backgroundContext.fillStyle = "#d6e5f4";
    backgroundContext.font = "bold 8px Consolas, monospace";
    backgroundContext.textAlign = "center";
    backgroundContext.fillText(switchItem.label, x, y - 40);
    backgroundContext.fillStyle = isOn ? "#7cffbf" : "#ff7180";
    backgroundContext.font = "bold 9px Consolas, monospace";
    backgroundContext.fillText(isOn ? "ON" : "OFF", x, y - 16);
    backgroundContext.fillStyle = "#34445d";
    backgroundContext.fillRect(x - 4, y - 9, 8, 24);
    backgroundContext.fillStyle = isOn ? accent : "#718199";
    backgroundContext.fillRect(x - 11, y - (isOn ? 12 : 1), 22, 7);
    backgroundContext.fillStyle = "#26354c";
    backgroundContext.fillRect(x - 42, y + 10, 84, 7);
    backgroundContext.restore();
  }

  function drawLevelTwoDoor(door, time) {
    const openAmount = getLevelTwoDoorOpenAmount(door.id);
    const systemsOnline = areLevelTwoDoorRequirementsMet(door);
    const panelWidth = door.width / 2;
    const leftPanelX = door.x - panelWidth - openAmount * panelWidth;
    const rightPanelX = door.x + openAmount * panelWidth;
    const accent = systemsOnline ? "#48e0dc" : "#ff5364";
    const panelGradient = backgroundContext.createLinearGradient(door.x, door.y, door.x, door.y + door.height);
    panelGradient.addColorStop(0, "#35445d");
    panelGradient.addColorStop(0.5, "#172338");
    panelGradient.addColorStop(1, "#0b1322");

    backgroundContext.save();
    backgroundContext.fillStyle = "#070c17";
    backgroundContext.fillRect(door.x - door.width / 2 - 8, door.y - 7, door.width + 16, door.height + 14);
    backgroundContext.strokeStyle = accent;
    backgroundContext.lineWidth = 2;
    backgroundContext.strokeRect(door.x - door.width / 2 - 8, door.y - 7, door.width + 16, door.height + 14);
    [leftPanelX, rightPanelX].forEach((panelX) => {
      backgroundContext.fillStyle = panelGradient;
      backgroundContext.fillRect(panelX, door.y, panelWidth, door.height);
      backgroundContext.strokeStyle = "rgba(156, 185, 218, 0.55)";
      backgroundContext.strokeRect(panelX + 5, door.y + 8, panelWidth - 10, door.height - 16);
      backgroundContext.fillStyle = accent;
      backgroundContext.globalAlpha = systemsOnline ? 0.8 : Math.sin(time * 0.004) > 0 ? 0.9 : 0.28;
      backgroundContext.fillRect(panelX + panelWidth / 2 - 2, door.y + 22, 4, door.height - 44);
    });
    backgroundContext.globalAlpha = 1;
    backgroundContext.fillStyle = "#d4e5f5";
    backgroundContext.font = "bold 8px Consolas, monospace";
    backgroundContext.textAlign = "center";
    backgroundContext.fillText(systemsOnline ? "UNLOCKED" : "LOCKED", door.x, door.y - 15);
    backgroundContext.restore();
  }

  function drawLevelTwoCore(time) {
    const centerX = 1065;
    const centerY = 346;
    const isActive = gameState.levelTwoSystems.aiCore;
    const isActivating = performance.now() < gameState.aiCoreActivationFlashUntil;
    const pulse = 0.75 + Math.sin(time * 0.002) * 0.12 + (isActive ? 0.2 : 0);

    backgroundContext.save();
    backgroundContext.translate(centerX, centerY);
    backgroundContext.shadowColor = isActivating ? "#a879ff" : "#48e0dc";
    backgroundContext.shadowBlur = isActivating ? 52 : isActive ? 38 : 28;
    backgroundContext.globalAlpha = pulse;
    backgroundContext.strokeStyle = "#48e0dc";
    backgroundContext.lineWidth = 4;
    backgroundContext.beginPath();
    backgroundContext.arc(0, 0, 116, 0, Math.PI * 2);
    backgroundContext.stroke();
    backgroundContext.rotate(time * 0.00012);
    backgroundContext.setLineDash([12, 9]);
    backgroundContext.lineWidth = 2;
    backgroundContext.beginPath();
    backgroundContext.arc(0, 0, 101, 0, Math.PI * 2);
    backgroundContext.stroke();
    backgroundContext.setLineDash([]);

    const coreGradient = backgroundContext.createRadialGradient(-12, -16, 8, 0, 0, 76);
    coreGradient.addColorStop(0, "#8bffff");
    coreGradient.addColorStop(0.42, "#168ba7");
    coreGradient.addColorStop(1, "#14213b");
    backgroundContext.fillStyle = coreGradient;
    backgroundContext.beginPath();
    backgroundContext.arc(0, 0, 76, 0, Math.PI * 2);
    backgroundContext.fill();
    if (isActive) {
      backgroundContext.globalAlpha = isActivating ? 1 : 0.68;
      backgroundContext.strokeStyle = "#a879ff";
      backgroundContext.lineWidth = isActivating ? 5 : 3;
      backgroundContext.beginPath();
      backgroundContext.arc(0, 0, isActivating ? 132 : 126, 0, Math.PI * 2);
      backgroundContext.stroke();
    }
    backgroundContext.strokeStyle = "#ff5364";
    backgroundContext.globalAlpha = Math.sin(time * 0.003) > 0.25 ? 0.9 : 0.35;
    backgroundContext.lineWidth = 3;
    backgroundContext.beginPath();
    backgroundContext.arc(0, 0, 86, Math.PI * 0.1, Math.PI * 0.55);
    backgroundContext.stroke();
    backgroundContext.restore();
  }

  function drawAdvancedLaboratory(time) {
    const sections = window.LEVEL_TWO_DATA.sections;
    const wallGradient = backgroundContext.createLinearGradient(0, 0, 0, sceneHeight);
    wallGradient.addColorStop(0, "#080d1b");
    wallGradient.addColorStop(0.68, "#11172b");
    wallGradient.addColorStop(1, "#090e19");
    backgroundContext.fillStyle = wallGradient;
    backgroundContext.fillRect(0, 0, sceneWidth, sceneHeight);

    sections.forEach((section, index) => {
      const glow = backgroundContext.createRadialGradient(
        section.x + section.width / 2,
        330,
        30,
        section.x + section.width / 2,
        330,
        340,
      );
      glow.addColorStop(0, index === 1 ? "rgba(133, 67, 196, 0.16)" : "rgba(48, 101, 174, 0.13)");
      glow.addColorStop(1, "rgba(6, 11, 24, 0)");
      backgroundContext.fillStyle = glow;
      backgroundContext.fillRect(section.x, 70, section.width, 510);

      backgroundContext.fillStyle = "rgba(4, 9, 20, 0.72)";
      backgroundContext.fillRect(section.x + 14, 124, section.width - 28, 38);
      backgroundContext.strokeStyle = `${section.accent}88`;
      backgroundContext.strokeRect(section.x + 14, 124, section.width - 28, 38);
      backgroundContext.fillStyle = section.accent;
      backgroundContext.font = "bold 12px Consolas, monospace";
      backgroundContext.fillText(section.label, section.x + 27, 148);

      for (let panelX = section.x + 18; panelX < section.x + section.width; panelX += 72) {
        backgroundContext.strokeStyle = "rgba(127, 154, 195, 0.08)";
        backgroundContext.beginPath();
        backgroundContext.moveTo(panelX, 126);
        backgroundContext.lineTo(panelX, 560);
        backgroundContext.stroke();
      }
    });

    backgroundContext.fillStyle = "rgba(5, 9, 20, 0.94)";
    backgroundContext.fillRect(0, 0, sceneWidth, 56);
    backgroundContext.fillStyle = "#15223a";
    backgroundContext.fillRect(0, 54, sceneWidth, 10);
    backgroundContext.fillStyle = "#a879ff";
    backgroundContext.globalAlpha = 0.7;
    backgroundContext.fillRect(0, 60, sceneWidth, 2);
    backgroundContext.globalAlpha = 1;

    drawLevelTwoPipe([[0, 174], [358, 174], [426, 204], [566, 204]], "#3d9bff", 8);
    drawLevelTwoPipe([[426, 173], [858, 173], [925, 203], [1280, 203]], "#a879ff", 8);
    drawLevelTwoPipe([[858, 112], [858, 208], [915, 245]], "#ff5364", 5);

    backgroundContext.fillStyle = "#202c41";
    backgroundContext.fillRect(0, 574, sceneWidth, 146);
    backgroundContext.fillStyle = "#26344b";
    backgroundContext.fillRect(0, 568, sceneWidth, 12);
    backgroundContext.fillStyle = "#4a9cff";
    backgroundContext.globalAlpha = 0.78;
    backgroundContext.fillRect(0, 568, sceneWidth, 2);
    backgroundContext.globalAlpha = 1;
    backgroundContext.strokeStyle = "rgba(105, 142, 183, 0.2)";
    for (let x = 26; x < sceneWidth; x += 86) {
      backgroundContext.beginPath();
      backgroundContext.moveTo(x, 584);
      backgroundContext.lineTo(x, sceneHeight);
      backgroundContext.stroke();
    }
    for (let y = 606; y < sceneHeight; y += 38) {
      backgroundContext.beginPath();
      backgroundContext.moveTo(0, y);
      backgroundContext.lineTo(sceneWidth, y);
      backgroundContext.stroke();
    }

    // Section A: tall server cabinets and diagnostic data displays.
    drawLevelTwoServerRack(34, 262, 1, time);
    drawLevelTwoServerRack(146, 262, 2, time);
    drawLevelTwoServerRack(258, 262, 3, time);
    drawLevelTwoDisplay(58, 178, 134, 58, "#3d9bff", time);
    drawLevelTwoDisplay(232, 178, 134, 58, "#48e0dc", time + 180);

    // Section B: suspended cables, generators, and a violet control screen.
    drawLevelTwoDisplay(560, 214, 154, 98, "#a879ff", time + 90);
    drawLevelTwoPipe([[476, 192], [476, 280], [500, 300]], "#a879ff", 5);
    drawLevelTwoPipe([[802, 192], [802, 280], [782, 300]], "#a879ff", 5);
    drawLevelTwoGenerator(490, 414, time, 0.3);
    drawLevelTwoGenerator(800, 414, time, 1.8);
    drawLevelTwoWarning(443, 223, time, "HIGH VOLTAGE", gameState.levelTwoSystems.security);
    drawLevelTwoWarning(807, 223, time + 400, "ENERGY ALERT", gameState.levelTwoSystems.security);

    // Section C: a large animated AI core framed by advanced equipment.
    drawLevelTwoServerRack(882, 300, 4, time + 220);
    drawLevelTwoServerRack(1152, 300, 5, time + 420);
    drawLevelTwoCore(time);
    drawLevelTwoDisplay(884, 476, 112, 62, "#48e0dc", time);
    drawLevelTwoDisplay(1134, 476, 112, 62, "#ff5364", time + 160);
    drawLevelTwoWarning(1230, 206, time + 250, "CORE ALERT", gameState.levelTwoSystems.security);

    // Lit section dividers, equipment platforms, and glowing floor guides.
    sections.forEach((section) => {
      drawLevelTwoPlatform(
        section.x + 22,
        542,
        section.width - 44,
        section.accent,
      );
    });
    [426, 853].forEach((divider, index) => {
      const accent = index === 0 ? "#3d9bff" : "#a879ff";
      backgroundContext.fillStyle = "#0b1222";
      backgroundContext.fillRect(divider - 7, 132, 14, 426);
      backgroundContext.shadowColor = accent;
      backgroundContext.shadowBlur = 14;
      backgroundContext.fillStyle = accent;
      backgroundContext.globalAlpha = 0.72;
      backgroundContext.fillRect(divider - 2, 142, 4, 398);
      backgroundContext.globalAlpha = 1;
      backgroundContext.shadowBlur = 0;
      backgroundContext.fillStyle = "#26344b";
      backgroundContext.fillRect(divider - 28, 542, 56, 16);
    });
    backgroundContext.fillStyle = "rgba(61, 155, 255, 0.7)";
    backgroundContext.fillRect(22, 590, 190, 3);
    backgroundContext.fillStyle = "rgba(168, 121, 255, 0.7)";
    backgroundContext.fillRect(472, 590, 170, 3);
    backgroundContext.fillStyle = "rgba(72, 224, 220, 0.7)";
    backgroundContext.fillRect(960, 590, 248, 3);

    window.LEVEL_TWO_DATA.switches.forEach((switchItem) => {
      drawLevelTwoSwitch(switchItem, time);
    });
    window.LEVEL_TWO_DATA.doors.forEach((door) => {
      drawLevelTwoDoor(door, time);
    });
    drawAmbientParticles(time);
  }

  function drawScene(time, scheduleNextFrame = true) {
    const sceneTransform = getSceneTransform();
    sceneScale = sceneTransform.scale;
    sceneOffsetX = sceneTransform.offsetX;
    sceneOffsetY = sceneTransform.offsetY;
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

    if (isLevelTwoSelected()) {
      drawAdvancedLaboratory(time);
    } else {
      drawBackgroundLayer();
      drawLaboratoryObjectsLayer(time);
      drawForegroundLayer(time);
    }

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
  redrawGameBackground = () => drawScene(performance.now(), false);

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
const levelOneHud = document.querySelector("#level-one-hud");
const levelObjectiveText = document.querySelector("#level-objective-text");
const levelTerminalProgress = document.querySelector("#level-terminal-progress");
const levelTerminalProgressFill = document.querySelector("#level-terminal-progress-fill");
const levelTerminalProgressCount = document.querySelector("#level-terminal-progress-count");
const levelRemainingTerminals = document.querySelector("#level-remaining-terminals");
const levelOneIntroOverlay = document.querySelector("#level-one-intro");
const levelOneIntroduction = document.querySelector("#level-one-introduction");
const beginLevelOneButton = document.querySelector("#begin-level-one");
const levelTwoIntroOverlay = document.querySelector("#level-two-intro");
const levelTwoIntroduction = document.querySelector("#level-two-introduction");
const beginLevelTwoButton = document.querySelector("#begin-level-two");
const levelOneCompletionOverlay = document.querySelector("#level-one-completion");
const levelOneCompletionProgress = document.querySelector("#level-one-completion-progress");
const levelOneEarnedScore = document.querySelector("#level-one-earned-score");
const levelProgressPercent = document.querySelector("#level-progress-percent");
const levelOneFinalScore = document.querySelector("#level-one-final-score");
const levelOneCompletionTime = document.querySelector("#level-one-completion-time");
const levelOnePuzzlesSolved = document.querySelector("#level-one-puzzles-solved");
const levelOneAttemptsRemaining = document.querySelector("#level-one-attempts-remaining");
const levelOnePerformanceRating = document.querySelector("#level-one-performance-rating");
const levelOnePerformanceDetail = document.querySelector("#level-one-performance-detail");
const levelOneCompletionBonusDisplay = document.querySelector("#level-one-completion-bonus");
const levelTwoCard = document.querySelector("#level-two-card");
const levelTwoStatus = document.querySelector("#level-two-status");
const levelTwoDescription = document.querySelector("#level-two-description");
const levelTwoAction = document.querySelector("#level-two-action");
const levelThreeCard = document.querySelector("#level-three-card");
const levelThreeStatus = document.querySelector("#level-three-status");
const levelThreeDescription = document.querySelector("#level-three-description");
const levelThreeAction = document.querySelector("#level-three-action");
const levelFourCard = document.querySelector("#level-four-card");
const levelFourStatus = document.querySelector("#level-four-status");
const levelFourDescription = document.querySelector("#level-four-description");
const levelFourAction = document.querySelector("#level-four-action");
const levelFiveCard = document.querySelector("#level-five-card");
const levelFiveStatus = document.querySelector("#level-five-status");
const levelFiveDescription = document.querySelector("#level-five-description");
const levelFiveAction = document.querySelector("#level-five-action");
const levelOneStatus = document.querySelector("#level-one-status");
const levelTwoSystemsPanel = document.querySelector("#level-two-systems-panel");
const levelTwoResourcesPanel = document.querySelector("#level-two-resources-panel");
const levelTwoEnergyTrack = document.querySelector("#level-two-energy-track");
const levelTwoEnergyFill = document.querySelector("#level-two-energy-fill");
const levelTwoEnergyValue = document.querySelector("#level-two-energy-value");
const levelTwoEnergyWarning = document.querySelector("#level-two-energy-warning");
const levelTwoAttemptsValue = document.querySelector("#level-two-attempts-value");
const levelTwoAttemptsWarning = document.querySelector("#level-two-attempts-warning");
const levelAttemptsMax = document.querySelector("#level-attempts-max");
const gameCountdownTimer = document.querySelector("#game-countdown-timer");
const levelOneTimerDisplay = document.querySelector("#game-countdown-value");
const gameOverlay = document.querySelector(".game-overlay");
const gameSimulationStatus = document.querySelector("#game-simulation-status");
const currentLevelIndicator = document.querySelector("#current-level-indicator");
const levelProgressKicker = document.querySelector("#level-progress-kicker");
const pauseButton = document.querySelector("#pause-game");
const pauseOverlay = document.querySelector("#pause-overlay");
const resumeGameButton = document.querySelector("#resume-game");
const timerExpiredOverlay = document.querySelector("#timer-expired-overlay");
const timerExpiredScore = document.querySelector("#timer-expired-score");
const timerExpiredProgress = document.querySelector("#timer-expired-progress");
const retryTimedLevelButton = document.querySelector("#retry-timed-level");
const levelTwoGameOverOverlay = document.querySelector("#level-two-game-over");
const levelTwoGameOverReason = document.querySelector("#level-two-game-over-reason");
const levelTwoGameOverScore = document.querySelector("#level-two-game-over-score");
const levelTwoGameOverEnergy = document.querySelector("#level-two-game-over-energy");
const levelTwoGameOverAttempts = document.querySelector("#level-two-game-over-attempts");
const levelTwoGameOverProgress = document.querySelector("#level-two-game-over-progress");
const levelTwoCompletionOverlay = document.querySelector("#level-two-completion");
const levelTwoCompletionProgress = document.querySelector("#level-two-completion-progress");
const levelTwoCompletionScore = document.querySelector("#level-two-completion-score");
const levelTwoCompletionTime = document.querySelector("#level-two-completion-time");
const levelTwoCompletionSystems = document.querySelector("#level-two-completion-systems");
const levelTwoCompletionPuzzles = document.querySelector("#level-two-completion-puzzles");
const levelTwoCompletionEnergy = document.querySelector("#level-two-completion-energy");
const levelThreeIntroOverlay = document.querySelector("#level-three-intro");
const levelThreeIntroduction = document.querySelector("#level-three-introduction");
const beginLevelThreeButton = document.querySelector("#begin-level-three");
const levelThreeCompletionOverlay = document.querySelector("#level-three-completion");
const levelThreeCompletionProgress = document.querySelector("#level-three-completion-progress");
const levelThreeCompletionScore = document.querySelector("#level-three-completion-score");
const levelThreeCompletionTime = document.querySelector("#level-three-completion-time");
const levelThreeCompletionPuzzles = document.querySelector("#level-three-completion-puzzles");
const levelThreeCompletionAttempts = document.querySelector("#level-three-completion-attempts");
const levelThreeCompletionEnergy = document.querySelector("#level-three-completion-energy");
const levelFourIntroOverlay = document.querySelector("#level-four-intro");
const levelFourIntroduction = document.querySelector("#level-four-introduction");
const beginLevelFourButton = document.querySelector("#begin-level-four");
const levelFourCompletionOverlay = document.querySelector("#level-four-completion");
const levelFourCompletionProgress = document.querySelector("#level-four-completion-progress");
const levelFourCompletionScore = document.querySelector("#level-four-completion-score");
const levelFourCompletionTime = document.querySelector("#level-four-completion-time");
const levelFourCompletionPuzzles = document.querySelector("#level-four-completion-puzzles");
const levelFourCompletionAttempts = document.querySelector("#level-four-completion-attempts");
const levelFourCompletionEnergy = document.querySelector("#level-four-completion-energy");
const levelFiveIntroOverlay = document.querySelector("#level-five-intro");
const levelFiveIntroduction = document.querySelector("#level-five-introduction");
const beginLevelFiveButton = document.querySelector("#begin-level-five");
const levelFiveCompletionOverlay = document.querySelector("#level-five-completion");
const levelFiveCompletionProgress = document.querySelector("#level-five-completion-progress");
const levelFiveTotalScore = document.querySelector("#level-five-total-score");
const levelFiveCompletionTime = document.querySelector("#level-five-completion-time");
const levelFiveCompletedLevels = document.querySelector("#level-five-completed-levels");
const levelFiveCompletionPuzzles = document.querySelector("#level-five-completion-puzzles");
const levelFiveCompletionAttempts = document.querySelector("#level-five-completion-attempts");
const levelFiveLevelScore = document.querySelector("#level-five-level-score");
const levelFiveCompletionEnergy = document.querySelector("#level-five-completion-energy");
const timerExpiredLevel = document.querySelector("#timer-expired-level");
const timerExpiredReason = document.querySelector("#timer-expired-reason");
const levelTwoSystemStatus = {
  power: document.querySelector("#level-two-power-status"),
  security: document.querySelector("#level-two-security-status"),
  energy: document.querySelector("#level-two-energy-status"),
  aiCore: document.querySelector("#level-two-core-status"),
};
const levelTwoNotification = document.querySelector("#level-two-notification");
const difficultyControl = document.querySelector("#puzzle-difficulty-control");
const gameControlCopy = document.querySelector("#game-control-copy");
const soundEffectsToggle = document.querySelector("#sound-effects-toggle");
const masterVolumeInput = document.querySelector("#master-volume");
const masterVolumeValue = document.querySelector("#master-volume-value");
const terminalKicker = document.querySelector("#terminal-kicker");
const terminalTitle = document.querySelector("#debug-terminal-title");
const terminalPromptLabel = document.querySelector("#terminal-prompt-label");
const terminalPromptKey = document.querySelector("#terminal-prompt-key");
const terminalPromptAction = document.querySelector("#terminal-prompt-action");
const robotWidth = 160;
const robotHeight = 140;
const movementSpeed = 280;
let gameplayPixelRatio = 1;

function isLevelOneSelected() {
  return gameState.level.startsWith("Level 1");
}

function isLevelOneActive() {
  return gameState.active && isLevelOneSelected();
}

function isLevelTwoSelected() {
  return gameState.level.startsWith("Level 2");
}

function isLevelTwoActive() {
  return gameState.active && isLevelTwoSelected();
}

function isLevelThreeSelected() {
  return gameState.level.startsWith("Level 3");
}

function isLevelThreeActive() {
  return gameState.active && isLevelThreeSelected();
}

function isLevelFourSelected() {
  return gameState.level.startsWith("Level 4");
}

function isLevelFourActive() {
  return gameState.active && isLevelFourSelected();
}

function isLevelFiveSelected() {
  return gameState.level.startsWith("Level 5");
}

function isLevelFiveActive() {
  return gameState.active && isLevelFiveSelected();
}

function pauseGame() {
  if (!gameState.active || gameState.paused || gameState.gameOver || gameState.levelCompleted) {
    return;
  }

  gameState.paused = true;
  gameState.keys.clear();
  previousGameFrameTime = 0;
  pauseOverlay.hidden = false;
  pauseButton.setAttribute("aria-pressed", "true");
  gameSimulationStatus.textContent = "SIMULATION PAUSED";
  resumeGameButton.focus({ preventScroll: true });
}

function resumeGame() {
  if (!gameState.active || !gameState.paused) {
    return;
  }

  gameState.paused = false;
  gameState.keys.clear();
  previousGameFrameTime = 0;
  pauseOverlay.hidden = true;
  pauseButton.setAttribute("aria-pressed", "false");
  gameSimulationStatus.textContent = "ACTIVE SIMULATION";
  if (gameState.terminalOpen) {
    terminalOverlay.querySelector("[data-terminal-close]")?.focus({ preventScroll: true });
  } else {
    gameplayCanvas?.focus({ preventScroll: true });
  }
}

function updateAudioSettingsControls() {
  const enabled = soundManager.isEnabled();
  soundEffectsToggle.setAttribute("aria-pressed", String(enabled));
  soundEffectsToggle.querySelector(".toggle-label").textContent = enabled ? "ON" : "OFF";
  masterVolumeInput.value = String(Math.round(soundManager.getMasterVolume() * 100));
  masterVolumeValue.textContent = `${masterVolumeInput.value}%`;
}

updateAudioSettingsControls();

function updateLevelTwoUnlockUI() {
  const levelOneBest = Number(gameState.bestScores["level-1"] || 0);
  levelOneStatus.textContent = gameState.completedLevels.has("level-1")
    ? `COMPLETED${levelOneBest ? ` • BEST ${levelOneBest}` : ""}`
    : "BEGINNER";

  const isUnlocked = gameState.levelTwoUnlocked;
  levelTwoCard.disabled = !isUnlocked;
  levelTwoCard.setAttribute("aria-disabled", String(!isUnlocked));
  levelTwoCard.classList.toggle("is-unlocked", isUnlocked);
  const levelTwoBest = Number(gameState.bestScores["level-2"] || 0);
  levelTwoStatus.textContent = isUnlocked
    ? `UNLOCKED${levelTwoBest ? ` • BEST ${levelTwoBest}` : ""}`
    : "LOCKED";
  levelTwoDescription.textContent = isUnlocked
    ? "Explore the Server Room, Energy Control Room, and Main AI Core."
    : "Complete Level 1 to unlock this laboratory.";
  levelTwoAction.firstChild.textContent = isUnlocked
    ? "ENTER ADVANCED LAB "
    : "LOCKED — COMPLETE LEVEL 1 ";

  const isLevelThreeUnlocked = gameState.levelThreeUnlocked;
  levelThreeCard.disabled = !isLevelThreeUnlocked;
  levelThreeCard.setAttribute("aria-disabled", String(!isLevelThreeUnlocked));
  levelThreeCard.classList.toggle("is-unlocked", isLevelThreeUnlocked);
  const levelThreeBest = Number(gameState.bestScores["level-3"] || 0);
  levelThreeStatus.textContent = isLevelThreeUnlocked
    ? `UNLOCKED${levelThreeBest ? ` • BEST ${levelThreeBest}` : ""}`
    : "LOCKED";
  levelThreeDescription.textContent = isLevelThreeUnlocked
    ? "Solve the hardest conditions, loops, variables, and operator puzzles."
    : "Complete Level 2 to unlock this laboratory.";
  levelThreeAction.firstChild.textContent = isLevelThreeUnlocked
    ? "ENTER LOGIC MASTER "
    : "LOCKED — COMPLETE LEVEL 2 ";

  const levelFourBest = Number(gameState.bestScores["level-4"] || 0);
  levelFourStatus.textContent = gameState.levelFourUnlocked
    ? `UNLOCKED${levelFourBest ? ` • BEST ${levelFourBest}` : ""}`
    : "LOCKED";
  levelFourCard.classList.toggle("is-unlocked", gameState.levelFourUnlocked);
  levelFourCard.disabled = !gameState.levelFourUnlocked;
  levelFourCard.setAttribute("aria-disabled", String(!gameState.levelFourUnlocked));
  levelFourDescription.textContent = gameState.levelFourUnlocked
    ? "Repair password, input, access-control, suspicious-code, and error-handling flaws."
    : "Complete Level 3 to unlock the security chamber.";
  levelFourAction.firstChild.textContent = gameState.levelFourUnlocked
    ? "ENTER SECURITY CHALLENGE "
    : "LOCKED — COMPLETE LEVEL 3 ";

  const levelFiveBest = Number(gameState.bestScores["level-5"] || 0);
  levelFiveStatus.textContent = gameState.levelFiveUnlocked
    ? `UNLOCKED${levelFiveBest ? ` • BEST ${levelFiveBest}` : ""}`
    : "LOCKED";
  levelFiveCard.classList.toggle("is-unlocked", gameState.levelFiveUnlocked);
  levelFiveCard.disabled = !gameState.levelFiveUnlocked;
  levelFiveCard.setAttribute("aria-disabled", String(!gameState.levelFiveUnlocked));
  levelFiveDescription.textContent = gameState.levelFiveUnlocked
    ? "Level 5 is unlocked for the next challenge."
    : "Complete Level 4 to unlock the final laboratory.";
  levelFiveAction.firstChild.textContent = gameState.levelFiveUnlocked
    ? "ENTER ULTIMATE AI CORE "
    : "LOCKED — COMPLETE LEVEL 4 ";
}

function updateLevelTwoSystemsPanel() {
  Object.entries(levelTwoSystemStatus).forEach(([system, status]) => {
    const isOn = gameState.levelTwoSystems[system];
    status.textContent = isOn ? "ONLINE" : "OFFLINE";
    status.classList.toggle("is-on", isOn);
    status.classList.toggle("is-off", !isOn);
  });
}

function updateLevelTwoResourceDisplay() {
  const { energy, attempts } = gameState.levelTwoResources;
  const isLowEnergy = energy < 30 && energy >= 15;
  const isCriticalEnergy = energy < 15;

  levelTwoEnergyFill.style.width = `${energy}%`;
  levelTwoEnergyValue.textContent = `${energy}%`;
  levelTwoEnergyTrack.setAttribute("aria-valuenow", String(energy));
  levelTwoResourcesPanel.classList.toggle("is-low-energy", isLowEnergy);
  levelTwoResourcesPanel.classList.toggle("is-critical-energy", isCriticalEnergy);
  levelTwoEnergyWarning.textContent = isCriticalEnergy
    ? "CRITICAL ENERGY"
    : isLowEnergy
      ? "LOW ENERGY"
      : "";
  levelTwoEnergyWarning.hidden = energy >= 30;
  levelTwoAttemptsValue.textContent = String(attempts);
  levelTwoAttemptsWarning.hidden = attempts !== 1;
}

function resetLevelCountdown() {
  gameState.levelTimeRemainingMilliseconds = levelTimerDurationMilliseconds;
  gameState.levelElapsedMilliseconds = 0;
  updateLevelCountdownDisplay();
}

function resetLevelTwoResources() {
  gameState.levelTwoResources.energy = levelTwoMaximumEnergy;
  gameState.levelTwoResources.attempts = levelTwoStartingAttempts;
  gameState.levelTwoResources.energyRestorationUsed = false;
  updateLevelTwoResourceDisplay();
}

function changeLevelTwoEnergy(amount) {
  const previousEnergy = gameState.levelTwoResources.energy;
  const nextEnergy = Math.max(
    0,
    Math.min(levelTwoMaximumEnergy, previousEnergy + amount),
  );
  gameState.levelTwoResources.energy = nextEnergy;
  updateLevelTwoResourceDisplay();

  if (previousEnergy >= 15 && nextEnergy < 15) {
    showLevelTwoNotification("CRITICAL ENERGY — RESTORE POWER IMMEDIATELY.", "error");
    if (nextEnergy > 0) {
      soundManager.play("criticalEnergy");
    }
  } else if (previousEnergy >= 30 && nextEnergy < 30) {
    showLevelTwoNotification("LOW ENERGY — USE THE ENERGY GENERATOR.", "warning");
    soundManager.play("lowEnergy");
  }

  if (nextEnergy === 0) {
    showLevelTwoGameOver(
      gameState.levelTwoResources.attempts === 0
        ? "ENERGY DEPLETED AND NO DEBUGGING ATTEMPTS REMAIN."
        : "ENERGY DEPLETED.",
    );
  }

  return nextEnergy - previousEnergy;
}

function setLevelOneInterface(isVisible, isLevelTwoVisible = false, isLevelThreeVisible = false, isLevelFourVisible = false, isLevelFiveVisible = false) {
  const isPlayingLevel = isVisible || isLevelTwoVisible || isLevelThreeVisible || isLevelFourVisible || isLevelFiveVisible;
  gameOverlay.classList.toggle("is-level-two", isLevelTwoVisible);
  gameOverlay.classList.toggle("is-level-one", isVisible);
  gameOverlay.classList.toggle("is-level-three", isLevelThreeVisible);
  if (levelOneHud) {
    levelOneHud.hidden = !isPlayingLevel;
  }
  if (difficultyControl) {
    difficultyControl.hidden = isVisible || isLevelThreeVisible || isLevelFourVisible || isLevelFiveVisible;
  }
  if (difficultySelect) {
    difficultySelect.disabled = isVisible || isLevelThreeVisible || isLevelFourVisible || isLevelFiveVisible;
  }
  if (gameCountdownTimer) {
    gameCountdownTimer.hidden = !isPlayingLevel;
  }
  if (levelAttemptsMax) {
    levelAttemptsMax.textContent =
      isLevelFiveVisible ? ` / ${levelFiveStartingAttempts}` : ` / ${levelTwoStartingAttempts}`;
  }
  if (levelTwoSystemsPanel) {
    levelTwoSystemsPanel.hidden = !isLevelTwoVisible;
  }
  if (levelTwoResourcesPanel) {
    levelTwoResourcesPanel.hidden = !isLevelTwoVisible && !isLevelThreeVisible && !isLevelFourVisible && !isLevelFiveVisible;
  }
  if (gameControlCopy) {
    gameControlCopy.textContent = isVisible
      ? "Arrow keys / W, A, S, D to move. Find all three terminals, press E, and repair the corrupted code."
      : isLevelTwoVisible
        ? "Move with arrows / W, A, S, D. Avoid the Cyber Virus and marked hazards; contact costs 15% energy. Wrong answers cost 10% energy and 1 attempt."
        : isLevelThreeVisible
          ? "Move with arrows / W, A, S, D to reach the Logic Core. Incorrect answers cost 10% energy and 1 attempt."
        : isLevelFourVisible
          ? "Move with arrows / W, A, S, D to reach the Security Core. Cyber hazards and wrong answers drain energy."
        : isLevelFiveVisible
          ? "Navigate to the Ultimate AI Core. Cyber hazards are active; wrong answers cost 12% energy and 1 attempt."
        : "Arrow keys / W, A, S, D to move. Reach the terminal, press E, and solve its debugging puzzle.";
  }
  if (gameplayCanvas) {
    gameplayCanvas.setAttribute(
      "aria-label",
      isVisible
        ? "Beginner Cyber Lab. Move DebugBot using arrow keys or W, A, S, D. Find three terminals and press E nearby."
        : isLevelTwoVisible
          ? "Advanced Cyber Laboratory. Avoid the Cyber Virus and marked energy hazards; contact drains energy. Press E near switches and the debug terminal."
          : isLevelThreeVisible
            ? "LOGIC MASTER laboratory. Reach the Logic Core terminal and solve five advanced debugging puzzles."
            : isLevelFourVisible
              ? "CYBER SECURITY CHALLENGE. Reach the Security Core and repair five security flaws."
            : isLevelFiveVisible
              ? "ULTIMATE AI CORE. Repair all five final core subsystems."
          : "Laboratory preview. Move DebugBot using arrow keys or W, A, S, D. Approach the debug terminal and press E.",
    );
    gameplayCanvas.textContent = isVisible
      ? "Move DebugBot using the arrow keys or W, A, S, D. Find three terminals and press E nearby."
      : isLevelTwoVisible
        ? "Explore all three lab sections. Avoid the Cyber Virus and red hazard zones; contact costs 15% energy. The Energy Switch restores energy once per run."
        : isLevelThreeVisible
          ? "Reach the Logic Core terminal and repair conditions, loops, variables, and logical operators."
        : isLevelFourVisible
          ? "Reach the Security Core and repair password, input, access, suspicious-code, and error-handling flaws."
        : isLevelFiveVisible
          ? "Reach the Ultimate AI Core and complete all five final repair stages."
        : "Move DebugBot using the arrow keys or W, A, S, D. Approach the debug terminal and press E.";
  }

  if (isVisible) {
    levelObjectiveText.textContent = window.LEVEL_ONE_DATA.objective;
    difficultySelect.value = window.LEVEL_ONE_DATA.puzzleDifficulty;
  } else if (isLevelTwoVisible) {
    levelObjectiveText.textContent =
      "Activate the four lab switches and solve the available debugging puzzles.";
    difficultySelect.value = window.LEVEL_TWO_DATA.difficulty;
    updateLevelTwoSystemsPanel();
  } else if (isLevelThreeVisible) {
    levelObjectiveText.textContent = window.LEVEL_THREE_DATA.objective;
    difficultySelect.value = window.LEVEL_THREE_DATA.difficulty;
  } else if (isLevelFourVisible) {
    levelObjectiveText.textContent = window.LEVEL_FOUR_DATA.objective;
    difficultySelect.value = window.LEVEL_FOUR_DATA.difficulty;
  } else if (isLevelFiveVisible) {
    levelObjectiveText.textContent = window.LEVEL_FIVE_DATA.objective;
    difficultySelect.value = window.LEVEL_FIVE_DATA.difficulty;
  }
  currentLevelIndicator.textContent = isVisible
    ? "LEVEL 01"
    : isLevelTwoVisible
      ? "LEVEL 02"
      : isLevelThreeVisible
        ? "LEVEL 03"
      : isLevelFourVisible
        ? "LEVEL 04"
      : isLevelFiveVisible
        ? "LEVEL 05"
      : "SIMULATION";
  levelProgressKicker.textContent = isPlayingLevel
    ? "LEVEL OBJECTIVE / PROGRESS"
    : "LEVEL PROGRESS";
  updateLevelProgressDisplay();
}

function prepareLevelTwo() {
  levelTwoGameOverOverlay.hidden = true;
  levelTwoCompletionOverlay.hidden = true;
  puzzleManager.resetProgress();
  gameState.levelTwoSystems.power = false;
  gameState.levelTwoSystems.security = false;
  gameState.levelTwoSystems.energy = false;
  gameState.levelTwoSystems.aiCore = false;
  gameState.levelScoreStart = gameState.score;
  gameState.levelCompleted = false;
  gameState.terminalCompleted = false;
  gameState.currentTerminalId = null;
  gameState.levelTwoDoors = window.LEVEL_TWO_DATA.doors.map((door) => ({
    id: door.id,
    openAmount: 0,
  }));
  resetLevelTwoHazards();
  gameState.gameOver = false;
  resetLevelCountdown();
  resetLevelTwoResources();
  gameState.aiCoreActivationFlashUntil = 0;
  if (levelTwoNotificationTimeout) {
    window.clearTimeout(levelTwoNotificationTimeout);
    levelTwoNotificationTimeout = 0;
  }
  levelTwoNotification.hidden = true;
  updateLevelTwoSystemsPanel();
  updateLevelProgressDisplay();
  updateTerminalPrompt();
}

function prepareLevelThree() {
  levelThreeCompletionOverlay.hidden = true;
  puzzleManager.resetProgress();
  gameState.levelScoreStart = gameState.score;
  gameState.levelCompleted = false;
  gameState.terminalCompleted = false;
  gameState.currentTerminalId = null;
  gameState.gameOver = false;
  resetLevelCountdown();
  resetLevelTwoResources();
  updateLevelTwoResourceDisplay();
  updateLevelProgressDisplay();
  updateTerminalPrompt();
}

function prepareLevelFour() {
  levelFourCompletionOverlay.hidden = true;
  levelTwoGameOverOverlay.hidden = true;
  puzzleManager.resetProgress();
  gameState.levelScoreStart = gameState.score;
  gameState.levelCompleted = false;
  gameState.terminalCompleted = false;
  gameState.currentTerminalId = null;
  gameState.gameOver = false;
  resetLevelCountdown();
  resetLevelTwoResources();
  resetLevelTwoHazards();
  updateLevelTwoResourceDisplay();
  updateLevelProgressDisplay();
  updateTerminalPrompt();
}

function prepareLevelFive() {
  levelFiveCompletionOverlay.hidden = true;
  levelTwoGameOverOverlay.hidden = true;
  puzzleManager.resetProgress();
  gameState.levelScoreStart = gameState.score;
  gameState.levelCompleted = false;
  gameState.terminalCompleted = false;
  gameState.currentTerminalId = null;
  gameState.gameOver = false;
  resetLevelCountdown();
  resetLevelTwoResources();
  gameState.levelTwoResources.attempts = levelFiveStartingAttempts;
  resetLevelTwoHazards();
  updateLevelTwoResourceDisplay();
  updateLevelProgressDisplay();
  updateTerminalPrompt();
}

function prepareLevelOne() {
  gameState.completedTerminalIds.clear();
  gameState.currentTerminalId = null;
  gameState.gameOver = false;
  gameState.levelCompleted = false;
  gameState.terminalCompleted = false;
  gameState.levelScoreStart = gameState.score;
  resetLevelCountdown();
  gameState.incorrectAnswerCount = 0;
  gameState.completionBonus = 0;
  puzzleManager.resetProgress();
  terminalOverlay.hidden = true;
  levelOneCompletionOverlay.hidden = true;
  levelTwoCompletionOverlay.hidden = true;
  updateScoreDisplays();
  updateLevelOneProgress();
}

function startLevelOne() {
  if (!isLevelOneSelected()) {
    return;
  }

  levelOneIntroOverlay.hidden = true;
  resetLevelCountdown();
  setGameActive(true);
  gameplayCanvas?.focus({ preventScroll: true });
}

function startLevelTwo() {
  if (!isLevelTwoSelected() || !gameState.levelTwoUnlocked) {
    return;
  }

  levelTwoIntroOverlay.hidden = true;
  resetLevelCountdown();
  setGameActive(true);
  gameplayCanvas?.focus({ preventScroll: true });
}

function startLevelThree() {
  if (!isLevelThreeSelected() || !gameState.levelThreeUnlocked) {
    return;
  }

  levelThreeIntroOverlay.hidden = true;
  resetLevelCountdown();
  setGameActive(true);
  gameplayCanvas?.focus({ preventScroll: true });
}

function restartLevelThree() {
  if (!isLevelThreeSelected()) {
    return;
  }

  levelThreeCompletionOverlay.hidden = true;
  prepareLevelThree();
  setGameActive(true);
  gameplayCanvas?.focus({ preventScroll: true });
}

function startLevelFour() {
  if (!isLevelFourSelected() || !gameState.levelFourUnlocked) {
    return;
  }

  levelFourIntroOverlay.hidden = true;
  resetLevelCountdown();
  setGameActive(true);
  gameplayCanvas?.focus({ preventScroll: true });
}

function restartLevelFour() {
  if (!isLevelFourSelected()) {
    return;
  }

  levelFourCompletionOverlay.hidden = true;
  prepareLevelFour();
  setGameActive(true);
  gameplayCanvas?.focus({ preventScroll: true });
}

function startLevelFive() {
  if (!isLevelFiveSelected() || !gameState.levelFiveUnlocked) {
    return;
  }

  levelFiveIntroOverlay.hidden = true;
  resetLevelCountdown();
  setGameActive(true);
  gameplayCanvas?.focus({ preventScroll: true });
}

function restartLevelFive() {
  if (!isLevelFiveSelected()) {
    return;
  }

  levelFiveCompletionOverlay.hidden = true;
  prepareLevelFive();
  setGameActive(true);
  gameplayCanvas?.focus({ preventScroll: true });
}

function restartLevelTwo() {
  if (!isLevelTwoSelected()) {
    return;
  }

  levelTwoGameOverOverlay.hidden = true;
  prepareLevelTwo();
  setGameActive(true);
  gameplayCanvas?.focus({ preventScroll: true });
}

function restartLevelOne() {
  if (!isLevelOneSelected()) {
    return;
  }

  prepareLevelOne();
  levelOneIntroOverlay.hidden = true;
  resetLevelCountdown();
  setGameActive(true);
  gameplayCanvas?.focus({ preventScroll: true });
}

function formatLevelOneTime(milliseconds) {
  const totalSeconds = Math.floor(milliseconds / 1000);
  const hours = Math.floor(totalSeconds / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = totalSeconds % 60;

  if (hours > 0) {
    return `${String(hours).padStart(2, "0")}:${String(minutes).padStart(2, "0")}:${String(seconds).padStart(2, "0")}`;
  }
  return `${String(minutes).padStart(2, "0")}:${String(seconds).padStart(2, "0")}`;
}

function updateLevelCountdownDisplay() {
  const formattedTime = formatLevelOneTime(gameState.levelTimeRemainingMilliseconds);
  if (levelOneTimerDisplay.textContent !== formattedTime) {
    levelOneTimerDisplay.textContent = formattedTime;
  }
  gameCountdownTimer.classList.toggle(
    "is-time-low",
    gameState.levelTimeRemainingMilliseconds <= 60_000,
  );
}

function updateLevelCountdown(deltaSeconds) {
  if (!gameState.active || gameState.paused || gameState.levelCompleted || gameState.gameOver) {
    return;
  }

  const elapsedMilliseconds = deltaSeconds * 1000;
  gameState.levelTimeRemainingMilliseconds = Math.max(
    0,
    gameState.levelTimeRemainingMilliseconds - elapsedMilliseconds,
  );
  gameState.levelElapsedMilliseconds += elapsedMilliseconds;
  updateLevelCountdownDisplay();

  if (gameState.levelTimeRemainingMilliseconds === 0) {
    showTimerExpired();
  }
}

function getLevelOnePerformance(incorrectAnswers) {
  if (incorrectAnswers === 0) {
    return { rating: "S", detail: "CLEAN RUN — NO INCORRECT ANSWERS" };
  }
  if (incorrectAnswers <= 2) {
    return { rating: "A", detail: `${incorrectAnswers} INCORRECT ANSWER${incorrectAnswers === 1 ? "" : "S"}` };
  }
  return { rating: "B", detail: `${incorrectAnswers} INCORRECT ANSWERS — SYSTEM RESTORED` };
}

function stopGameplayForResult(status) {
  gameState.active = false;
  gameState.paused = false;
  gameState.terminalOpen = false;
  gameState.keys.clear();
  previousGameFrameTime = 0;
  document.body.classList.remove("game-active");
  pauseOverlay.hidden = true;
  pauseButton.setAttribute("aria-pressed", "false");
  gameSimulationStatus.textContent = status;
  if (terminalOverlay) {
    terminalOverlay.hidden = true;
  }
  if (levelTwoNotificationTimeout) {
    window.clearTimeout(levelTwoNotificationTimeout);
    levelTwoNotificationTimeout = 0;
  }
  levelTwoNotification.hidden = true;
  updateTerminalPrompt();
  drawPlayer();
  if (gameFrameId) {
    window.cancelAnimationFrame(gameFrameId);
    gameFrameId = 0;
  }
}

function completeLevelOne() {
  const total = window.LEVEL_ONE_DATA.terminals.length;
  if (
    !isLevelOneActive() ||
    gameState.levelCompleted ||
    gameState.completedTerminalIds.size !== total
  ) {
    return;
  }

  soundManager.play("levelComplete");
  gameState.levelCompleted = true;
  if (gameState.completionBonus === 0) {
    gameState.completionBonus = levelOneCompletionBonus;
    gameState.score += gameState.completionBonus;
  }

  const puzzleProgress = puzzleManager.getProgress({
    difficulty: window.LEVEL_ONE_DATA.puzzleDifficulty,
    level: window.LEVEL_ONE_DATA.id,
  });
  const performance = getLevelOnePerformance(gameState.incorrectAnswerCount);
  gameState.keys.clear();
  gameState.levelTwoUnlocked = true;
  recordCompletedLevel("level-1", gameState.score - gameState.levelScoreStart);
  updateLevelTwoUnlockUI();
  levelOneCompletionProgress.textContent = `${total} / ${total} terminals fixed`;
  levelOneEarnedScore.textContent = String(
    gameState.score - gameState.levelScoreStart - gameState.completionBonus,
  );
  levelOneFinalScore.textContent = String(gameState.score);
  levelOneCompletionTime.textContent = formatLevelOneTime(gameState.levelElapsedMilliseconds);
  levelOnePuzzlesSolved.textContent = `${puzzleProgress.completedCount} / ${puzzleProgress.totalCount}`;
  levelOneAttemptsRemaining.textContent = "UNLIMITED";
  levelOnePerformanceRating.textContent = performance.rating;
  levelOnePerformanceDetail.textContent = performance.detail;
  levelOneCompletionBonusDisplay.textContent = `+${gameState.completionBonus}`;
  updateScoreDisplays();
  stopGameplayForResult("LEVEL COMPLETED");
  levelOneCompletionOverlay.hidden = false;
  updateTerminalPrompt();
  levelOneCompletionOverlay.querySelector("#restart-level-one").focus({ preventScroll: true });
}

function updateLevelOneProgress() {
  updateLevelProgressDisplay();
}

function getCurrentLevelProgress() {
  if (isLevelOneSelected()) {
    const total = window.LEVEL_ONE_DATA.terminals.length;
    const completed = gameState.completedTerminalIds.size;
    const remaining = Math.max(0, total - completed);
    return {
      completed,
      total,
      remainingDescription: remaining === 1
        ? "1 terminal remaining"
        : `${remaining} terminals remaining`,
    };
  }

  if (isLevelThreeSelected()) {
    const puzzleProgress = puzzleManager.getProgress({
      difficulty: window.LEVEL_THREE_DATA.difficulty,
      level: window.LEVEL_THREE_DATA.id,
    });
    const remainingPuzzles = puzzleProgress.totalCount - puzzleProgress.completedCount;
    return {
      completed: puzzleProgress.completedCount,
      total: puzzleProgress.totalCount,
      remainingDescription: remainingPuzzles === 1
        ? "1 logic puzzle remaining"
        : `${remainingPuzzles} logic puzzles remaining`,
    };
  }

  if (isLevelFourSelected()) {
    const puzzleProgress = puzzleManager.getProgress({
      difficulty: window.LEVEL_FOUR_DATA.difficulty,
      level: window.LEVEL_FOUR_DATA.id,
    });
    const remainingPuzzles = puzzleProgress.totalCount - puzzleProgress.completedCount;
    return {
      completed: puzzleProgress.completedCount,
      total: puzzleProgress.totalCount,
      remainingDescription: remainingPuzzles === 1
        ? "1 security puzzle remaining"
        : `${remainingPuzzles} security puzzles remaining`,
    };
  }

  if (isLevelFiveSelected()) {
    const puzzleProgress = puzzleManager.getProgress({
      difficulty: window.LEVEL_FIVE_DATA.difficulty,
      level: window.LEVEL_FIVE_DATA.id,
    });
    const remainingPuzzles = puzzleProgress.totalCount - puzzleProgress.completedCount;
    return {
      completed: puzzleProgress.completedCount,
      total: puzzleProgress.totalCount,
      remainingDescription: remainingPuzzles === 1
        ? "1 ultimate core stage remaining"
        : `${remainingPuzzles} ultimate core stages remaining`,
    };
  }

  const puzzleProgress = puzzleManager.getProgress({
    difficulty: difficultySelect.value,
    level: window.LEVEL_TWO_DATA.id,
  });
  const activeSystems = Object.values(gameState.levelTwoSystems)
    .filter(Boolean)
    .length;
  const total = 4 + puzzleProgress.totalCount;
  const completed = activeSystems + puzzleProgress.completedCount;
  const remainingSystems = 4 - activeSystems;
  const remainingPuzzles = puzzleProgress.totalCount - puzzleProgress.completedCount;
  const switchLabel = remainingSystems === 1 ? "switch" : "switches";
  const puzzleLabel = remainingPuzzles === 1 ? "puzzle" : "puzzles";
  return {
    completed,
    total,
    remainingDescription:
      `${remainingSystems} ${switchLabel} and ${remainingPuzzles} ${puzzleLabel} remaining`,
  };
}

function updateLevelProgressDisplay() {
  if (!levelTerminalProgress) {
    return;
  }

  const { completed, total, remainingDescription } = getCurrentLevelProgress();
  const percent = total > 0 ? Math.round((completed / total) * 100) : 0;
  levelTerminalProgress.setAttribute("aria-valuemax", "100");
  levelTerminalProgress.setAttribute("aria-valuenow", String(percent));
  levelTerminalProgressFill.style.width = `${percent}%`;
  levelProgressPercent.textContent = `${percent}%`;
  levelTerminalProgressCount.textContent = `${completed} / ${total}`;
  levelRemainingTerminals.textContent = remainingDescription;
}

function completeLevelTwo() {
  if (
    !isLevelTwoActive() ||
    gameState.levelCompleted ||
    gameState.gameOver
  ) {
    return false;
  }

  const puzzleProgress = puzzleManager.getProgress({
    difficulty: difficultySelect.value,
    level: window.LEVEL_TWO_DATA.id,
  });
  const progress = getCurrentLevelProgress();
  if (
    puzzleProgress.totalCount === 0 ||
    !puzzleProgress.isComplete ||
    progress.total === 0 ||
    progress.completed !== progress.total
  ) {
    return false;
  }

  const activeSystems = Object.values(gameState.levelTwoSystems)
    .filter(Boolean)
    .length;

  gameState.levelCompleted = true;
  gameState.levelThreeUnlocked = true;
  recordCompletedLevel("level-2", gameState.score - gameState.levelScoreStart);
  updateLevelTwoUnlockUI();
  soundManager.play("levelComplete");
  levelTwoCompletionProgress.textContent =
    `All ${activeSystems} lab switches activated and ${puzzleProgress.completedCount} debugging puzzles solved.`;
  levelTwoCompletionScore.textContent = String(gameState.score);
  levelTwoCompletionTime.textContent = formatLevelOneTime(gameState.levelElapsedMilliseconds);
  levelTwoCompletionSystems.textContent = `${activeSystems} / 4`;
  levelTwoCompletionPuzzles.textContent =
    `${puzzleProgress.completedCount} / ${puzzleProgress.totalCount}`;
  levelTwoCompletionEnergy.textContent = `${gameState.levelTwoResources.energy}%`;
  updateScoreDisplays();
  stopGameplayForResult("LEVEL 2 COMPLETED");
  levelTwoCompletionOverlay.hidden = false;
  levelTwoCompletionOverlay.querySelector("#continue-level-two")
    .focus({ preventScroll: true });
  return true;
}

function completeLevelThree() {
  if (!isLevelThreeActive() || gameState.levelCompleted || gameState.gameOver) {
    return false;
  }

  const puzzleProgress = puzzleManager.getProgress({
    difficulty: window.LEVEL_THREE_DATA.difficulty,
    level: window.LEVEL_THREE_DATA.id,
  });
  if (!puzzleProgress.isComplete) {
    return false;
  }

  gameState.levelCompleted = true;
  gameState.levelThreeUnlocked = true;
  gameState.levelFourUnlocked = true;
  recordCompletedLevel("level-3", gameState.score - gameState.levelScoreStart);
  updateLevelTwoUnlockUI();
  soundManager.play("levelComplete");
  levelThreeCompletionProgress.textContent =
    `${puzzleProgress.completedCount} / ${puzzleProgress.totalCount} advanced puzzles solved`;
  levelThreeCompletionScore.textContent = String(gameState.score);
  levelThreeCompletionTime.textContent = formatLevelOneTime(gameState.levelElapsedMilliseconds);
  levelThreeCompletionPuzzles.textContent =
    `${puzzleProgress.completedCount} / ${puzzleProgress.totalCount}`;
  levelThreeCompletionAttempts.textContent =
    `${gameState.levelTwoResources.attempts} / ${levelTwoStartingAttempts}`;
  levelThreeCompletionEnergy.textContent =
    `${gameState.levelTwoResources.energy}%`;
  updateScoreDisplays();
  stopGameplayForResult("LOGIC MASTER COMPLETE");
  levelThreeCompletionOverlay.hidden = false;
  levelThreeCompletionOverlay.querySelector("#replay-level-three")
    .focus({ preventScroll: true });
  return true;
}

function completeLevelFour() {
  if (!isLevelFourActive() || gameState.levelCompleted || gameState.gameOver) {
    return false;
  }

  const puzzleProgress = puzzleManager.getProgress({
    difficulty: window.LEVEL_FOUR_DATA.difficulty,
    level: window.LEVEL_FOUR_DATA.id,
  });
  if (!puzzleProgress.isComplete) {
    return false;
  }

  gameState.levelCompleted = true;
  gameState.levelFiveUnlocked = true;
  recordCompletedLevel("level-4", gameState.score - gameState.levelScoreStart);
  updateLevelTwoUnlockUI();
  soundManager.play("levelComplete");
  levelFourCompletionProgress.textContent =
    `${puzzleProgress.completedCount} / ${puzzleProgress.totalCount} security puzzles solved`;
  levelFourCompletionScore.textContent = String(gameState.score);
  levelFourCompletionTime.textContent = formatLevelOneTime(gameState.levelElapsedMilliseconds);
  levelFourCompletionPuzzles.textContent =
    `${puzzleProgress.completedCount} / ${puzzleProgress.totalCount}`;
  levelFourCompletionAttempts.textContent =
    `${gameState.levelTwoResources.attempts} / ${levelTwoStartingAttempts}`;
  levelFourCompletionEnergy.textContent =
    `${gameState.levelTwoResources.energy}%`;
  updateScoreDisplays();
  stopGameplayForResult("CYBER SECURITY COMPLETE");
  levelFourCompletionOverlay.hidden = false;
  levelFourCompletionOverlay.querySelector("#replay-level-four")
    .focus({ preventScroll: true });
  return true;
}

function completeLevelFive() {
  if (!isLevelFiveActive() || gameState.levelCompleted || gameState.gameOver) {
    return false;
  }

  const puzzleProgress = puzzleManager.getProgress({
    difficulty: window.LEVEL_FIVE_DATA.difficulty,
    level: window.LEVEL_FIVE_DATA.id,
  });
  if (!puzzleProgress.isComplete) {
    return false;
  }

  gameState.levelCompleted = true;
  recordCompletedLevel("level-5", gameState.score - gameState.levelScoreStart);
  soundManager.play("levelComplete");
  const levelScore = gameState.score - gameState.levelScoreStart;
  levelFiveCompletionProgress.textContent =
    `${puzzleProgress.completedCount} / ${puzzleProgress.totalCount} final repair stages complete`;
  levelFiveTotalScore.textContent = String(gameState.score);
  levelFiveCompletionTime.textContent = formatLevelOneTime(gameState.levelElapsedMilliseconds);
  levelFiveCompletedLevels.textContent = "5 / 5";
  levelFiveCompletionPuzzles.textContent =
    `${puzzleProgress.completedCount} / ${puzzleProgress.totalCount}`;
  levelFiveCompletionAttempts.textContent =
    `${gameState.levelTwoResources.attempts} / ${levelFiveStartingAttempts}`;
  levelFiveLevelScore.textContent = String(levelScore);
  levelFiveCompletionEnergy.textContent =
    `${gameState.levelTwoResources.energy}%`;
  updateScoreDisplays();
  stopGameplayForResult("FINAL VICTORY");
  levelFiveCompletionOverlay.hidden = false;
  levelFiveCompletionOverlay.querySelector("#replay-level-five")
    .focus({ preventScroll: true });
  return true;
}

function showTimerExpired() {
  if (gameState.gameOver || gameState.levelCompleted) {
    return;
  }

  gameState.levelTimeRemainingMilliseconds = 0;
  gameState.gameOver = true;
  soundManager.play("gameOver");
  timerExpiredLevel.textContent = isLevelOneSelected()
    ? window.LEVEL_ONE_DATA.title
    : isLevelThreeSelected()
      ? window.LEVEL_THREE_DATA.title
      : isLevelFourSelected()
        ? window.LEVEL_FOUR_DATA.title
      : isLevelFiveSelected()
        ? window.LEVEL_FIVE_DATA.title
      : window.LEVEL_TWO_DATA.title;
  timerExpiredReason.textContent =
    "The ten-minute countdown reached zero before the level objective was completed.";
  timerExpiredScore.textContent = String(gameState.score);
  const { completed, total } = getCurrentLevelProgress();
  const percent = total > 0 ? Math.round((completed / total) * 100) : 0;
  timerExpiredProgress.textContent = `${percent}% complete (${completed} / ${total})`;
  stopGameplayForResult("GAME OVER");
  timerExpiredOverlay.hidden = false;
  retryTimedLevelButton.focus({ preventScroll: true });
}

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

function drawDebugTerminal(context, timestamp, terminal = debugTerminalPosition, completed = gameState.terminalCompleted, highlighted = false) {
  const { x, y, width, height } = terminal;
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
  if (highlighted && !completed) {
    context.strokeStyle = "rgba(72, 224, 220, 0.7)";
    context.lineWidth = 2;
    context.strokeRect(x - 5, y - 5, width + 10, height);
  }

  // The screen, controls, and stand make this interaction point visible in the lab.
  context.fillStyle = "#07111e";
  context.fillRect(screenX, screenY, width - 20, 76);
  context.strokeStyle = accent;
  context.lineWidth = 1.5;
  context.strokeRect(screenX + 1, screenY + 1, width - 22, 74);
  context.fillStyle = completed ? "#55e69a" : "#9bcfff";
  context.font = "bold 8px Consolas, monospace";
  context.fillText(completed ? "NODE RESTORED" : terminal.label || "DEBUG NODE", screenX + 7, screenY + 13);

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

function getNearbyLevelOneTerminal() {
  if (!isLevelOneActive()) {
    return null;
  }

  const playerCenterX = gameState.x + robotWidth / 2;
  const playerCenterY = gameState.y + robotHeight / 2;
  const radius = window.LEVEL_ONE_DATA.interactionRadius;
  let closestTerminal = null;
  let closestDistance = radius;

  window.LEVEL_ONE_DATA.terminals.forEach((terminal) => {
    const distance = Math.hypot(
      playerCenterX - (terminal.x + terminal.width / 2),
      playerCenterY - (terminal.y + terminal.height / 2),
    );
    if (distance <= closestDistance) {
      closestTerminal = terminal;
      closestDistance = distance;
    }
  });

  return closestTerminal;
}

function isPlayerNearDebugTerminal() {
  if (isLevelOneActive()) {
    return getNearbyLevelOneTerminal() !== null;
  }

  const playerCenterX = gameState.x + robotWidth / 2;
  const playerCenterY = gameState.y + robotHeight / 2;
  const distance = Math.hypot(
    playerCenterX - debugTerminalPosition.centerX,
    playerCenterY - debugTerminalPosition.centerY,
  );

  return distance <= debugTerminalPosition.interactionRadius;
}

function getLevelTwoDoorOpenAmount(doorId) {
  const doorState = gameState.levelTwoDoors.find((door) => door.id === doorId);
  return doorState ? doorState.openAmount : 0;
}

function areLevelTwoDoorRequirementsMet(door) {
  return door.requiredSystems.every((system) => gameState.levelTwoSystems[system]);
}

function getDistanceToLevelTwoDoor(playerCenterX, playerCenterY, door) {
  const left = door.x - door.width / 2;
  const right = door.x + door.width / 2;
  const top = door.y;
  const bottom = door.y + door.height;
  const nearestX = Math.max(left, Math.min(right, playerCenterX));
  const nearestY = Math.max(top, Math.min(bottom, playerCenterY));
  return Math.hypot(playerCenterX - nearestX, playerCenterY - nearestY);
}

function getNearbyLevelTwoInteraction() {
  if (!isLevelTwoActive()) {
    return null;
  }

  const playerCenterX = gameState.x + robotWidth / 2;
  const playerCenterY = gameState.y + robotHeight / 2;
  const nearbyInteractions = [];
  const terminalDistance = Math.hypot(
    playerCenterX - debugTerminalPosition.centerX,
    playerCenterY - debugTerminalPosition.centerY,
  );

  if (terminalDistance <= debugTerminalPosition.interactionRadius) {
    nearbyInteractions.push({
      type: "terminal",
      data: debugTerminalPosition,
      distance: terminalDistance,
    });
  }

  window.LEVEL_TWO_DATA.switches.forEach((switchItem) => {
    const distance = Math.hypot(
      playerCenterX - switchItem.x,
      playerCenterY - switchItem.y,
    );
    if (distance <= switchItem.interactionRadius) {
      nearbyInteractions.push({ type: "switch", data: switchItem, distance });
    }
  });

  window.LEVEL_TWO_DATA.doors.forEach((door) => {
    const openAmount = getLevelTwoDoorOpenAmount(door.id);
    if (areLevelTwoDoorRequirementsMet(door) && openAmount >= 0.98) {
      return;
    }

    const distance = getDistanceToLevelTwoDoor(playerCenterX, playerCenterY, door);
    if (distance <= door.interactionRadius) {
      nearbyInteractions.push({ type: "door", data: door, distance });
    }
  });

  nearbyInteractions.sort((first, second) => first.distance - second.distance);
  return nearbyInteractions[0] || null;
}

function updateTerminalPrompt() {
  if (!terminalPrompt) {
    return;
  }

  if (isLevelTwoActive()) {
    const interaction = getNearbyLevelTwoInteraction();
    const shouldShowPrompt = gameState.active &&
      !gameState.terminalOpen &&
      !gameState.levelCompleted &&
      interaction;
    terminalPrompt.hidden = !shouldShowPrompt;
    terminalPrompt.classList.toggle("is-locked", Boolean(
      interaction?.type === "door" && !areLevelTwoDoorRequirementsMet(interaction.data),
    ));
    terminalPrompt.classList.toggle("is-switch", interaction?.type === "switch");

    if (!shouldShowPrompt) {
      return;
    }

    if (interaction.type === "switch") {
      const isOn = gameState.levelTwoSystems[interaction.data.system];
      terminalPromptLabel.textContent = interaction.data.title;
      terminalPromptKey.hidden = false;
      terminalPromptAction.textContent = isOn ? "ON — PRESS TO TURN OFF" : "OFF — PRESS TO TURN ON";
      terminalPromptAction.hidden = false;
    } else if (interaction.type === "door") {
      const openAmount = getLevelTwoDoorOpenAmount(interaction.data.id);
      terminalPromptLabel.textContent = interaction.data.label;
      terminalPromptKey.hidden = true;
      terminalPromptAction.textContent = areLevelTwoDoorRequirementsMet(interaction.data)
        ? openAmount >= 0.98
          ? "OPEN"
          : "OPENING..."
        : `LOCKED — NEEDS ${interaction.data.requiredSystems.join(", ").toUpperCase()}`;
      terminalPromptAction.hidden = false;
    } else {
      terminalPromptLabel.textContent = "Press";
      terminalPromptKey.hidden = false;
      terminalPromptAction.textContent = "to Debug";
      terminalPromptAction.hidden = false;
    }
    return;
  }

  terminalPrompt.classList.remove("is-locked", "is-switch");
  const nearbyTerminal = isLevelOneActive()
    ? getNearbyLevelOneTerminal()
    : isPlayerNearDebugTerminal()
      ? debugTerminalPosition
      : null;
  const shouldShowPrompt = gameState.active &&
    !gameState.terminalOpen &&
    !gameState.levelCompleted &&
    nearbyTerminal;

  terminalPrompt.hidden = !shouldShowPrompt;
  if (isLevelOneActive()) {
    const completed = nearbyTerminal &&
      gameState.completedTerminalIds.has(nearbyTerminal.id);
    terminalPromptLabel.textContent = completed
      ? `${nearbyTerminal.label} RESTORED`
      : "Press";
    terminalPromptKey.hidden = Boolean(completed);
    terminalPromptAction.hidden = Boolean(completed);
  } else {
    terminalPromptLabel.textContent = "Press";
    terminalPromptKey.hidden = false;
    terminalPromptAction.hidden = false;
  }
}

function showLevelTwoNotification(message, severity) {
  levelTwoNotification.textContent = message;
  levelTwoNotification.classList.remove("is-success", "is-warning", "is-error");
  levelTwoNotification.classList.add(`is-${severity}`);
  levelTwoNotification.hidden = false;

  if (levelTwoNotificationTimeout) {
    window.clearTimeout(levelTwoNotificationTimeout);
  }
  levelTwoNotificationTimeout = window.setTimeout(() => {
    levelTwoNotification.hidden = true;
    levelTwoNotificationTimeout = 0;
  }, 2600);
}

function showLevelTwoGameOver(reason) {
  if (gameState.gameOver || gameState.levelCompleted ||
      (!isLevelTwoSelected() && !isLevelThreeSelected() && !isLevelFourSelected() && !isLevelFiveSelected())) {
    return;
  }

  const progress = puzzleManager.getProgress({
    difficulty: difficultySelect.value,
    level: getCurrentPuzzleLevel(),
  });
  gameState.gameOver = true;
  soundManager.play("gameOver");
  levelTwoGameOverReason.textContent = reason;
  levelTwoGameOverScore.textContent = String(gameState.score);
  levelTwoGameOverEnergy.textContent = `${gameState.levelTwoResources.energy}%`;
  levelTwoGameOverAttempts.textContent =
    `${gameState.levelTwoResources.attempts} / ${isLevelFiveSelected() ? levelFiveStartingAttempts : levelTwoStartingAttempts}`;
  levelTwoGameOverProgress.textContent =
    `${progress.completedCount} / ${progress.totalCount} puzzles completed`;

  levelTwoCompletionOverlay.hidden = true;
  stopGameplayForResult("GAME OVER");
  levelTwoGameOverOverlay.hidden = false;
  levelTwoGameOverOverlay.querySelector("#retry-level-two").focus({ preventScroll: true });
}

function handleIncorrectLevelTwoAnswer() {
  gameState.levelTwoResources.attempts = Math.max(
    0,
    gameState.levelTwoResources.attempts - 1,
  );
  changeLevelTwoEnergy(isLevelFiveActive() ? -12 : -10);
  if (gameState.gameOver) {
    return;
  }

  if (gameState.levelTwoResources.attempts === 0) {
    showLevelTwoGameOver("NO DEBUGGING ATTEMPTS REMAIN.");
    return;
  }

  if (gameState.levelTwoResources.attempts === 1) {
    showLevelTwoNotification("WARNING: 1 DEBUGGING ATTEMPT REMAINING.", "warning");
  }
}

function toggleLevelTwoSwitch(switchItem) {
  const isNowOn = !gameState.levelTwoSystems[switchItem.system];
  gameState.levelTwoSystems[switchItem.system] = isNowOn;
  soundManager.play("switch");

  if (switchItem.system === "aiCore" && isNowOn) {
    gameState.aiCoreActivationFlashUntil = performance.now() + 1200;
  }

  updateLevelTwoSystemsPanel();
  updateTerminalPrompt();
  updateLevelProgressDisplay();

  const messages = {
    power: isNowOn
      ? "LAB POWER ONLINE — ENERGY ROOM DOOR OPENING."
      : "LAB POWER OFFLINE — POWERED DOORS CLOSING.",
    security: isNowOn
      ? "SECURITY SYSTEM ONLINE — WARNING LIGHTS ARMED."
      : "SECURITY SYSTEM OFFLINE.",
    energy: isNowOn
      ? "ENERGY GENERATORS ONLINE — ENERGY FIELD ACTIVE."
      : "ENERGY GENERATORS OFFLINE.",
    aiCore: isNowOn
      ? "AI CORE ACTIVATED — SYSTEM RESPONSE CONFIRMED."
      : "AI CORE OFFLINE.",
  };
  if (switchItem.system === "energy" && isNowOn) {
    const resources = gameState.levelTwoResources;
    if (!resources.energyRestorationUsed && resources.energy < levelTwoMaximumEnergy) {
      const restored = changeLevelTwoEnergy(levelTwoGeneratorRestoreAmount);
      resources.energyRestorationUsed = true;
      soundManager.play("energyRestore");
      showLevelTwoNotification(`ENERGY RESTORED +${restored}%. GENERATOR ONLINE.`, "success");
    } else if (resources.energyRestorationUsed) {
      showLevelTwoNotification("ENERGY GENERATOR ONLINE — RESTORATION ALREADY USED.", "warning");
    } else {
      showLevelTwoNotification("ENERGY GENERATOR ONLINE — ENERGY ALREADY FULL.", "success");
    }
  } else {
    showLevelTwoNotification(messages[switchItem.system], "success");
  }
  if (isNowOn) {
    completeLevelTwo();
  }
}

function interactWithLevelTwo() {
  const interaction = getNearbyLevelTwoInteraction();
  if (!interaction) {
    return;
  }

  if (interaction.type === "switch") {
    toggleLevelTwoSwitch(interaction.data);
  } else if (interaction.type === "terminal") {
    openDebugTerminal();
  } else if (!areLevelTwoDoorRequirementsMet(interaction.data)) {
    const requirements = interaction.data.requiredSystems.join(", ").toUpperCase();
    showLevelTwoNotification(`${interaction.data.label} LOCKED — ACTIVATE ${requirements}.`, "error");
  } else {
    showLevelTwoNotification(`${interaction.data.label} IS OPENING.`, "warning");
  }
}

function updateScoreDisplays() {
  scoreDisplays.forEach((display) => {
    display.textContent = String(gameState.score);
  });
}

function getCurrentPuzzleLevel() {
  if (gameState.level.startsWith("Level 2")) return "level-2";
  if (gameState.level.startsWith("Level 3")) return "level-3";
  if (gameState.level.startsWith("Level 4")) return "level-4";
  if (gameState.level.startsWith("Level 5")) return "level-5";
  return "level-1";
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

  gameState.terminalCompleted = isLevelOneActive()
    ? gameState.completedTerminalIds.size === window.LEVEL_ONE_DATA.terminals.length
    : progress.isComplete;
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
  nextQuestionButton.textContent = isLevelOneActive()
    ? "RETURN TO LAB"
    : "NEXT PUZZLE";
}

function openDebugTerminal() {
  if (
    !gameState.active ||
    gameState.terminalOpen ||
    gameState.levelCompleted ||
    !isPlayerNearDebugTerminal() ||
    !terminalOverlay
  ) {
    return;
  }

  if (isLevelOneActive()) {
    const terminal = getNearbyLevelOneTerminal();
    if (!terminal || gameState.completedTerminalIds.has(terminal.id)) {
      return;
    }

    gameState.currentTerminalId = terminal.id;
  }

  gameState.terminalOpen = true;
  soundManager.play("terminalOpen");
  gameState.keys.clear();
  if (
    !puzzleManager.currentPuzzle ||
    puzzleManager.isCurrentPuzzleCompleted() ||
    !isLevelOneActive()
  ) {
    puzzleManager.selectPuzzle({
      difficulty: difficultySelect.value,
      level: getCurrentPuzzleLevel(),
      forceNew: isLevelOneActive(),
    });
  }
  if (isLevelOneActive()) {
    const terminal = window.LEVEL_ONE_DATA.terminals.find(
      (item) => item.id === gameState.currentTerminalId,
    );
    terminalTitle.textContent = `${terminal.label} DEBUG TERMINAL`;
    const terminalLight = terminalKicker.querySelector(".terminal-light");
    terminalKicker.replaceChildren(
      terminalLight,
      document.createTextNode(` SYSTEM DIAGNOSTICS / ${terminal.label}`),
    );
  } else if (isLevelThreeActive()) {
    terminalTitle.textContent = "LOGIC MASTER TERMINAL";
    const terminalLight = terminalKicker.querySelector(".terminal-light");
    terminalKicker.replaceChildren(
      terminalLight,
      document.createTextNode(" SYSTEM DIAGNOSTICS / LOGIC CORE"),
    );
  } else if (isLevelFourActive()) {
    terminalTitle.textContent = "CYBER SECURITY TERMINAL";
    const terminalLight = terminalKicker.querySelector(".terminal-light");
    terminalKicker.replaceChildren(
      terminalLight,
      document.createTextNode(" SYSTEM DIAGNOSTICS / SECURITY CORE"),
    );
  } else if (isLevelFiveActive()) {
    terminalTitle.textContent = "ULTIMATE AI CORE";
    const terminalLight = terminalKicker.querySelector(".terminal-light");
    terminalKicker.replaceChildren(
      terminalLight,
      document.createTextNode(" SYSTEM DIAGNOSTICS / ULTIMATE CORE"),
    );
  } else {
    terminalTitle.textContent = "DEBUG TERMINAL";
    const terminalLight = terminalKicker.querySelector(".terminal-light");
    terminalKicker.replaceChildren(
      terminalLight,
      document.createTextNode(" SYSTEM DIAGNOSTICS / NODE 01"),
    );
  }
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

  if (
    isLevelOneActive() &&
    gameState.completedTerminalIds.size === window.LEVEL_ONE_DATA.terminals.length
  ) {
    completeLevelOne();
  }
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
    soundManager.play("debugError");
    if (isLevelOneActive()) {
      gameState.incorrectAnswerCount += 1;
    } else if (isLevelTwoActive() || isLevelThreeActive() || isLevelFourActive() || isLevelFiveActive()) {
      const penalty = isLevelFiveActive() ? "12" : "10";
      terminalFeedback.textContent = `INCORRECT! That answer costs 1 attempt and ${penalty}% energy. Try again.`;
      terminalFeedback.className = "terminal-feedback is-incorrect";
      handleIncorrectLevelTwoAnswer();
      return;
    }
    terminalFeedback.textContent = "INCORRECT! That answer does not fix this error. Try again.";
    terminalFeedback.className = "terminal-feedback is-incorrect";
    return;
  }

  soundManager.play("debugSuccess");
  gameState.score += result.pointsAwarded;
  if (isLevelTwoActive() || isLevelThreeActive() || isLevelFourActive() || isLevelFiveActive()) {
    if (changeLevelTwoEnergy(5) > 0) {
      soundManager.play("energyRestore");
    }
  }
  if (isLevelOneActive() && gameState.currentTerminalId) {
    gameState.completedTerminalIds.add(gameState.currentTerminalId);
    updateLevelOneProgress();
  }
  updateScoreDisplays();
  renderPuzzleUI();
  updateLevelProgressDisplay();
  if (isLevelTwoActive() && completeLevelTwo()) {
    return;
  }
  if (isLevelThreeActive() && completeLevelThree()) {
    return;
  }
  if (isLevelFourActive() && completeLevelFour()) {
    return;
  }
  if (isLevelFiveActive() && completeLevelFive()) {
    return;
  }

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
    if (isLevelOneActive() && collidesWithLevelOneObstacle(gameState.x, gameState.y)) {
      gameState.x = window.LEVEL_ONE_DATA.startPosition.x;
      gameState.y = window.LEVEL_ONE_DATA.startPosition.y;
    }
  }

  updateTerminalPrompt();
  drawPlayer();
}

function drawLevelOneEnvironment(context) {
  context.save();

  context.strokeStyle = "rgba(72, 224, 220, 0.18)";
  context.lineWidth = 2;
  for (let x = 56; x < sceneWidth; x += 96) {
    context.beginPath();
    context.moveTo(x, 574);
    context.lineTo(x + 24, 574);
    context.stroke();
  }

  window.LEVEL_ONE_DATA.obstacles.forEach((obstacle, index) => {
    const isWall = obstacle.label === "WALL";
    const gradient = context.createLinearGradient(
      obstacle.x,
      obstacle.y,
      obstacle.x,
      obstacle.y + obstacle.height,
    );
    gradient.addColorStop(0, isWall ? "#26374d" : "#26344a");
    gradient.addColorStop(1, isWall ? "#111e31" : "#111a2a");

    context.shadowColor = index % 2 === 0 ? "#48e0dc" : "#a879ff";
    context.shadowBlur = 10;
    context.fillStyle = gradient;
    context.fillRect(obstacle.x, obstacle.y, obstacle.width, obstacle.height);
    context.shadowBlur = 0;
    context.strokeStyle = index % 2 === 0
      ? "rgba(72, 224, 220, 0.7)"
      : "rgba(168, 121, 255, 0.7)";
    context.lineWidth = 2;
    context.strokeRect(obstacle.x + 1, obstacle.y + 1, obstacle.width - 2, obstacle.height - 2);

    if (!isWall) {
      context.fillStyle = "rgba(168, 121, 255, 0.3)";
      for (let stripe = 0; stripe < 4; stripe += 1) {
        context.fillRect(
          obstacle.x + 12 + stripe * 24,
          obstacle.y + obstacle.height - 12,
          13,
          4,
        );
      }
    }
    context.fillStyle = "#b5c5d8";
    context.font = "bold 8px Consolas, monospace";
    context.fillText(obstacle.label, obstacle.x + 8, obstacle.y + 17);
  });

  context.restore();
}

function drawLevelOneTerminals(context, timestamp) {
  const nearbyTerminal = getNearbyLevelOneTerminal();
  window.LEVEL_ONE_DATA.terminals.forEach((terminal) => {
    const completed = gameState.completedTerminalIds.has(terminal.id);
    drawDebugTerminal(context, timestamp, terminal, completed, terminal === nearbyTerminal);
  });
}

function drawLevelTwoHazardWarning(context, x, y, label, timestamp) {
  const pulse = 0.68 + Math.sin(timestamp * 0.006 + x) * 0.2;
  context.save();
  context.globalAlpha = pulse;
  context.fillStyle = "#ff5364";
  context.shadowColor = "#ff5364";
  context.shadowBlur = 10;
  context.font = "bold 8px Consolas, monospace";
  context.textAlign = "center";
  context.fillText(`! ${label} !`, x, y);
  context.restore();
}

function drawLevelTwoHazards(context, timestamp) {
  const { cyberVirus, electricFloor, laserBarrier, movingEnergy } =
    window.LEVEL_TWO_DATA.hazards;
  const pulse = 0.65 + Math.sin(timestamp * 0.008) * 0.25;

  context.save();
  context.shadowColor = "#ff5364";
  context.shadowBlur = 12;
  context.fillStyle = "rgba(255, 83, 100, 0.2)";
  context.fillRect(electricFloor.x, electricFloor.y, electricFloor.width, electricFloor.height);
  context.globalAlpha = pulse;
  context.fillStyle = "#ff5364";
  context.fillRect(electricFloor.x, electricFloor.y + 2, electricFloor.width, 3);
  context.beginPath();
  context.rect(electricFloor.x, electricFloor.y, electricFloor.width, electricFloor.height);
  context.clip();
  context.strokeStyle = "rgba(255, 159, 173, 0.9)";
  context.lineWidth = 3;
  for (let stripeX = electricFloor.x - 20; stripeX < electricFloor.x + electricFloor.width + 20; stripeX += 18) {
    context.beginPath();
    context.moveTo(stripeX, electricFloor.y + electricFloor.height);
    context.lineTo(stripeX + 28, electricFloor.y);
    context.stroke();
  }
  context.restore();
  drawLevelTwoHazardWarning(
    context,
    electricFloor.x + electricFloor.width / 2,
    electricFloor.y - 7,
    electricFloor.label,
    timestamp,
  );

  context.save();
  context.fillStyle = "#151a2b";
  context.fillRect(laserBarrier.x - 8, laserBarrier.y - 8, laserBarrier.width + 16, 8);
  context.fillRect(
    laserBarrier.x - 8,
    laserBarrier.y + laserBarrier.height,
    laserBarrier.width + 16,
    8,
  );
  context.shadowColor = "#ff315e";
  context.shadowBlur = 18;
  context.globalAlpha = pulse;
  context.fillStyle = "#ff5364";
  context.fillRect(laserBarrier.x + 5, laserBarrier.y, 4, laserBarrier.height);
  context.globalAlpha = 0.65;
  context.fillStyle = "#ffd1d7";
  context.fillRect(laserBarrier.x + 6, laserBarrier.y, 2, laserBarrier.height);
  context.restore();
  drawLevelTwoHazardWarning(
    context,
    laserBarrier.x + laserBarrier.width / 2,
    laserBarrier.y - 15,
    laserBarrier.label,
    timestamp,
  );

  const energyX = gameState.levelTwoHazards.movingEnergyX;
  const energyCenterX = energyX + movingEnergy.width / 2;
  const energyCenterY = movingEnergy.y + movingEnergy.height / 2;
  context.save();
  context.translate(energyCenterX, energyCenterY);
  context.rotate(reducedMotion.matches ? 0 : timestamp * 0.0015);
  context.shadowColor = "#a879ff";
  context.shadowBlur = 18;
  context.strokeStyle = "#a879ff";
  context.lineWidth = 4;
  context.beginPath();
  context.ellipse(0, 0, movingEnergy.width * 0.42, movingEnergy.height * 0.3, 0, 0, Math.PI * 2);
  context.stroke();
  context.strokeStyle = "#48e0dc";
  context.lineWidth = 2;
  context.beginPath();
  context.ellipse(0, 0, movingEnergy.width * 0.3, movingEnergy.height * 0.43, 0, 0, Math.PI * 2);
  context.stroke();
  context.fillStyle = "#d8c8ff";
  context.beginPath();
  context.arc(0, 0, 8 + pulse * 3, 0, Math.PI * 2);
  context.fill();
  context.restore();
  drawLevelTwoHazardWarning(
    context,
    energyCenterX,
    movingEnergy.y - 8,
    movingEnergy.label,
    timestamp,
  );

  const virusX = gameState.levelTwoHazards.cyberVirusX;
  const bob = reducedMotion.matches ? 0 : Math.sin(timestamp * 0.008) * 3;
  const virusCenterX = virusX + cyberVirus.width / 2;
  const virusCenterY = cyberVirus.y + cyberVirus.height / 2 + bob;
  context.save();
  context.translate(virusCenterX, virusCenterY);
  context.rotate(reducedMotion.matches ? 0 : Math.sin(timestamp * 0.002) * 0.08);
  context.shadowColor = "#ff315e";
  context.shadowBlur = 18;
  context.fillStyle = "#6b174c";
  context.strokeStyle = "#d944ff";
  context.lineWidth = 2;
  context.beginPath();
  for (let spike = 0; spike < 12; spike += 1) {
    const angle = (Math.PI * 2 * spike) / 12;
    const radius = spike % 2 === 0 ? 25 : 19;
    const pointX = Math.cos(angle) * radius;
    const pointY = Math.sin(angle) * radius;
    if (spike === 0) {
      context.moveTo(pointX, pointY);
    } else {
      context.lineTo(pointX, pointY);
    }
  }
  context.closePath();
  context.fill();
  context.stroke();
  context.shadowBlur = 0;
  context.fillStyle = "#22112e";
  context.beginPath();
  context.arc(0, 0, 15, 0, Math.PI * 2);
  context.fill();
  context.fillStyle = "#ff7180";
  context.beginPath();
  context.arc(-6, -3, 3, 0, Math.PI * 2);
  context.arc(6, -3, 3, 0, Math.PI * 2);
  context.fill();
  context.strokeStyle = "#ff7180";
  context.lineWidth = 2;
  context.beginPath();
  context.moveTo(-6, 6);
  context.lineTo(0, 9);
  context.lineTo(6, 6);
  context.stroke();
  context.restore();
  drawLevelTwoHazardWarning(
    context,
    virusCenterX,
    cyberVirus.y - 7,
    cyberVirus.label,
    timestamp,
  );
}

function drawPlayer(timestamp = performance.now()) {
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
  if (isLevelOneActive()) {
    drawLevelOneEnvironment(gameplayContext);
    drawLevelOneTerminals(gameplayContext, timestamp);
  } else if (isLevelTwoActive()) {
    drawLevelTwoHazards(gameplayContext, timestamp);
    drawDebugTerminal(gameplayContext, timestamp);
  } else if (isLevelThreeActive()) {
    drawDebugTerminal(gameplayContext, timestamp);
  } else if (isLevelFourActive()) {
    drawLevelTwoHazards(gameplayContext, timestamp);
    drawDebugTerminal(gameplayContext, timestamp);
  } else if (isLevelFiveActive()) {
    drawLevelTwoHazards(gameplayContext, timestamp);
    drawDebugTerminal(gameplayContext, timestamp);
  } else {
    drawDebugTerminal(gameplayContext, timestamp);
  }

  const damageState = gameState.levelTwoHazards;
  const isTakingDamage = (isLevelTwoSelected() || isLevelFourSelected() || isLevelFiveSelected()) &&
    timestamp < damageState.damageFlashUntil;
  if (isTakingDamage) {
    const flashIsVisible = Math.floor((timestamp - damageState.damageFlashStartedAt) / 90) % 2 === 0;
    if (flashIsVisible) {
      gameplayContext.save();
      gameplayContext.globalAlpha = 0.7;
      gameplayContext.strokeStyle = "#ff5364";
      gameplayContext.shadowColor = "#ff5364";
      gameplayContext.shadowBlur = 16;
      gameplayContext.lineWidth = 4;
      gameplayContext.strokeRect(
        gameState.x + 29,
        gameState.y + 22,
        robotWidth - 58,
        robotHeight - 38,
      );
      gameplayContext.restore();
    } else {
      gameplayContext.globalAlpha = 0.35;
    }
  }
  gameplayContext.drawImage(
    debugBotCanvas,
    gameState.x,
    gameState.y,
    robotWidth,
    robotHeight,
  );
  gameplayContext.globalAlpha = 1;
}

// Keep the game view aligned with the same proportional crop as the backdrop.
function getSceneTransform() {
  const scale = Math.max(
    window.innerWidth / sceneWidth,
    window.innerHeight / sceneHeight,
  );
  let offsetX = (window.innerWidth - sceneWidth * scale) / 2;
  const visibleWorldWidth = window.innerWidth / scale;

  // On narrow screens, follow DebugBot through either wide level.
  if ((isLevelOneActive() || isLevelTwoActive()) && visibleWorldWidth < sceneWidth) {
    const playerCenterX = gameState.x + robotWidth / 2;
    const cameraLeft = Math.max(
      0,
      Math.min(sceneWidth - visibleWorldWidth, playerCenterX - visibleWorldWidth / 2),
    );
    offsetX = -cameraLeft * scale;
  }

  return {
    scale,
    offsetX,
    offsetY: (window.innerHeight - sceneHeight * scale) / 2,
  };
}

// Convert the visible canvas edges back into the laboratory's logical units.
function getPlayerBounds() {
  if (isLevelOneSelected() || isLevelTwoSelected() || isLevelThreeSelected() || isLevelFourSelected() || isLevelFiveSelected()) {
    return {
      minX: 0,
      minY: 0,
      maxX: sceneWidth - robotWidth,
      maxY: sceneHeight - robotHeight,
    };
  }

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

function collidesWithLevelOneObstacle(playerX, playerY) {
  const playerRight = playerX + robotWidth;
  const playerBottom = playerY + robotHeight;

  return window.LEVEL_ONE_DATA.obstacles.some((obstacle) => (
    playerX < obstacle.x + obstacle.width &&
    playerRight > obstacle.x &&
    playerY < obstacle.y + obstacle.height &&
    playerBottom > obstacle.y
  ));
}

function collidesWithLevelTwoSolidObjects(playerX, playerY) {
  const playerRight = playerX + robotWidth;
  const playerBottom = playerY + robotHeight;

  return window.LEVEL_TWO_DATA.solidObjects.some((object) => (
    playerX < object.x + object.width &&
    playerRight > object.x &&
    playerY < object.y + object.height &&
    playerBottom > object.y
  ));
}

function resetLevelTwoHazards() {
  const { cyberVirus, movingEnergy } = window.LEVEL_TWO_DATA.hazards;
  gameState.levelTwoHazards.cyberVirusX = cyberVirus.minX;
  gameState.levelTwoHazards.cyberVirusDirection = 1;
  gameState.levelTwoHazards.movingEnergyX = movingEnergy.minX;
  gameState.levelTwoHazards.movingEnergyDirection = 1;
  gameState.levelTwoHazards.damageCooldownUntil = 0;
  gameState.levelTwoHazards.damageFlashStartedAt = 0;
  gameState.levelTwoHazards.damageFlashUntil = 0;
}

function advanceLevelTwoPatrol(currentX, direction, deltaSeconds, patrol) {
  const nextX = currentX + direction * patrol.speed * deltaSeconds;
  if (nextX <= patrol.minX) {
    return { x: patrol.minX, direction: 1 };
  }
  if (nextX >= patrol.maxX) {
    return { x: patrol.maxX, direction: -1 };
  }
  return { x: nextX, direction };
}

function updateLevelTwoHazards(deltaSeconds) {
  if ((!isLevelTwoActive() && !isLevelFourActive() && !isLevelFiveActive()) || gameState.terminalOpen) {
    return;
  }

  const { cyberVirus, movingEnergy } = window.LEVEL_TWO_DATA.hazards;
  const virusPosition = advanceLevelTwoPatrol(
    gameState.levelTwoHazards.cyberVirusX,
    gameState.levelTwoHazards.cyberVirusDirection,
    deltaSeconds,
    cyberVirus,
  );
  gameState.levelTwoHazards.cyberVirusX = virusPosition.x;
  gameState.levelTwoHazards.cyberVirusDirection = virusPosition.direction;

  const energyPosition = advanceLevelTwoPatrol(
    gameState.levelTwoHazards.movingEnergyX,
    gameState.levelTwoHazards.movingEnergyDirection,
    deltaSeconds,
    movingEnergy,
  );
  gameState.levelTwoHazards.movingEnergyX = energyPosition.x;
  gameState.levelTwoHazards.movingEnergyDirection = energyPosition.direction;
}

function checkLevelTwoHazardCollisions(timestamp) {
  if (
    (!isLevelTwoActive() && !isLevelFourActive() && !isLevelFiveActive()) ||
    gameState.terminalOpen ||
    timestamp < gameState.levelTwoHazards.damageCooldownUntil
  ) {
    return;
  }

  const { cyberVirus, electricFloor, laserBarrier, movingEnergy } =
    window.LEVEL_TWO_DATA.hazards;
  const hazards = [
    {
      label: cyberVirus.label,
      x: gameState.levelTwoHazards.cyberVirusX,
      y: cyberVirus.y,
      width: cyberVirus.width,
      height: cyberVirus.height,
    },
    electricFloor,
    laserBarrier,
    {
      label: movingEnergy.label,
      x: gameState.levelTwoHazards.movingEnergyX,
      y: movingEnergy.y,
      width: movingEnergy.width,
      height: movingEnergy.height,
    },
  ];
  const playerRight = gameState.x + robotWidth;
  const playerBottom = gameState.y + robotHeight;
  const contactedHazard = hazards.find((hazard) => (
    gameState.x < hazard.x + hazard.width &&
    playerRight > hazard.x &&
    gameState.y < hazard.y + hazard.height &&
    playerBottom > hazard.y
  ));

  if (!contactedHazard) {
    return;
  }

  gameState.levelTwoHazards.damageCooldownUntil = timestamp + 1200;
  gameState.levelTwoHazards.damageFlashStartedAt = timestamp;
  gameState.levelTwoHazards.damageFlashUntil = timestamp + 720;
  changeLevelTwoEnergy(-15);
  if (!gameState.gameOver) {
    soundManager.play("damage");
    showLevelTwoNotification(
      `${contactedHazard.label} CONTACT — 15% ENERGY LOST.`,
      "error",
    );
  }
}

function collidesWithLevelTwoDoor(playerX, playerY) {
  const playerRight = playerX + robotWidth;
  const playerBottom = playerY + robotHeight;

  return window.LEVEL_TWO_DATA.doors.some((door) => {
    const openAmount = getLevelTwoDoorOpenAmount(door.id);
    if (openAmount >= 0.8) {
      return false;
    }

    const panelWidth = door.width / 2;
    const panels = [
      {
        x: door.x - panelWidth - openAmount * panelWidth,
        y: door.y,
        width: panelWidth,
        height: door.height,
      },
      {
        x: door.x + openAmount * panelWidth,
        y: door.y,
        width: panelWidth,
        height: door.height,
      },
    ];

    return panels.some((panel) => (
      playerX < panel.x + panel.width &&
      playerRight > panel.x &&
      playerY < panel.y + panel.height &&
      playerBottom > panel.y
    ));
  });
}

function updateLevelTwoDoors(deltaSeconds) {
  if (!isLevelTwoActive()) {
    return;
  }

  const movement = deltaSeconds * 1.8;
  gameState.levelTwoDoors.forEach((doorState) => {
    const doorData = window.LEVEL_TWO_DATA.doors.find((door) => door.id === doorState.id);
    const playerOverlapsDoorway =
      gameState.x < doorData.x + doorData.width / 2 &&
      gameState.x + robotWidth > doorData.x - doorData.width / 2 &&
      gameState.y < doorData.y + doorData.height &&
      gameState.y + robotHeight > doorData.y;
    const target = areLevelTwoDoorRequirementsMet(doorData) || playerOverlapsDoorway ? 1 : 0;
    if (target > 0 && doorState.openAmount <= 0.001) {
      soundManager.play("doorOpen");
    }
    doorState.openAmount += Math.sign(target - doorState.openAmount) *
      Math.min(Math.abs(target - doorState.openAmount), movement);
  });
}

function updatePlayer(deltaSeconds) {
  if (!gameState.active || gameState.paused || gameState.terminalOpen || gameState.levelCompleted) {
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

  const bounds = getPlayerBounds();
  const nextX = Math.max(
    bounds.minX,
    Math.min(bounds.maxX, gameState.x + horizontal * movementSpeed * deltaSeconds),
  );
  const nextY = Math.max(
    bounds.minY,
    Math.min(bounds.maxY, gameState.y + vertical * movementSpeed * deltaSeconds),
  );

  const xBlockedByLevelOne = isLevelOneActive() &&
    collidesWithLevelOneObstacle(nextX, gameState.y);
  const xBlockedByLevelTwo = isLevelTwoActive() &&
    (
      collidesWithLevelTwoDoor(nextX, gameState.y) ||
      collidesWithLevelTwoSolidObjects(nextX, gameState.y)
    );
  if (!xBlockedByLevelOne && !xBlockedByLevelTwo) {
    gameState.x = nextX;
  }
  const yBlockedByLevelOne = isLevelOneActive() &&
    collidesWithLevelOneObstacle(gameState.x, nextY);
  const yBlockedByLevelTwo = isLevelTwoActive() &&
    (
      collidesWithLevelTwoDoor(gameState.x, nextY) ||
      collidesWithLevelTwoSolidObjects(gameState.x, nextY)
    );
  if (!yBlockedByLevelOne && !yBlockedByLevelTwo) {
    gameState.y = nextY;
  }
}

function runGameFrame(timestamp) {
  if (!gameState.active) {
    gameFrameId = 0;
    return;
  }

  if (gameState.paused) {
    previousGameFrameTime = timestamp;
    gameFrameId = requestAnimationFrame(runGameFrame);
    return;
  }

  const rawDeltaSeconds = previousGameFrameTime
    ? Math.max(0, (timestamp - previousGameFrameTime) / 1000)
    : 0;
  const deltaSeconds = Math.min(rawDeltaSeconds, 0.05);
  previousGameFrameTime = timestamp;

  updateLevelCountdown(rawDeltaSeconds);
  if (!gameState.active) {
    gameFrameId = 0;
    return;
  }

  updateLevelTwoDoors(deltaSeconds);
  updateLevelTwoHazards(deltaSeconds);
  updatePlayer(deltaSeconds);
  checkLevelTwoHazardCollisions(timestamp);
  if (!gameState.active) {
    gameFrameId = 0;
    return;
  }
  drawDebugBot(timestamp);
  if (reducedMotion.matches && (isLevelOneActive() || isLevelTwoActive())) {
    redrawGameBackground();
  }
  updateTerminalPrompt();
  drawPlayer(timestamp);
  gameFrameId = requestAnimationFrame(runGameFrame);
}

function setGameActive(isActive) {
  gameState.active = isActive;
  gameState.paused = false;
  gameState.terminalOpen = false;
  gameState.levelCompleted = false;
  document.body.classList.toggle("game-active", isActive);
  gameState.keys.clear();
  previousGameFrameTime = 0;
  updateScoreDisplays();
  pauseOverlay.hidden = true;
  pauseButton.setAttribute("aria-pressed", "false");
  gameSimulationStatus.textContent = isActive
    ? "ACTIVE SIMULATION"
    : "SIMULATION STOPPED";

  if (isActive) {
    timerExpiredOverlay.hidden = true;
    gameState.terminalCompleted = isLevelOneSelected()
      ? gameState.completedTerminalIds.size === window.LEVEL_ONE_DATA.terminals.length
      : puzzleManager.getProgress({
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
  if (isLevelOneSelected()) {
    gameState.x = window.LEVEL_ONE_DATA.startPosition.x;
    gameState.y = window.LEVEL_ONE_DATA.startPosition.y;
  } else if (isLevelTwoSelected()) {
    gameState.x = window.LEVEL_TWO_DATA.startPosition.x;
    gameState.y = window.LEVEL_TWO_DATA.startPosition.y;
  } else if (isLevelThreeSelected()) {
    gameState.x = window.LEVEL_THREE_DATA.startPosition.x;
    gameState.y = window.LEVEL_THREE_DATA.startPosition.y;
  } else if (isLevelFourSelected()) {
    gameState.x = window.LEVEL_FOUR_DATA.startPosition.x;
    gameState.y = window.LEVEL_FOUR_DATA.startPosition.y;
  } else if (isLevelFiveSelected()) {
    gameState.x = window.LEVEL_FIVE_DATA.startPosition.x;
    gameState.y = window.LEVEL_FIVE_DATA.startPosition.y;
  } else {
    gameState.x = (bounds.minX + bounds.maxX) / 2;
    gameState.y = Math.max(bounds.minY, Math.min(bounds.maxY, sceneHeight - robotHeight - 140));
  }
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

function trapFocusWithin(container, event) {
  const focusableElements = Array.from(
    container.querySelectorAll(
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
}

window.addEventListener("keydown", (event) => {
  const activeDialog = gameState.paused
    ? pauseOverlay
    : gameState.terminalOpen
      ? terminalOverlay
      : !levelOneIntroOverlay.hidden
        ? levelOneIntroOverlay
        : !levelTwoIntroOverlay.hidden
          ? levelTwoIntroOverlay
          : !levelThreeIntroOverlay.hidden
            ? levelThreeIntroOverlay
          : !levelFourIntroOverlay.hidden
            ? levelFourIntroOverlay
          : !levelFiveIntroOverlay.hidden
            ? levelFiveIntroOverlay
          : !levelOneCompletionOverlay.hidden
            ? levelOneCompletionOverlay
            : !levelTwoGameOverOverlay.hidden
              ? levelTwoGameOverOverlay
              : !levelTwoCompletionOverlay.hidden
                ? levelTwoCompletionOverlay
                : !levelThreeCompletionOverlay.hidden
                  ? levelThreeCompletionOverlay
                : !levelFourCompletionOverlay.hidden
                  ? levelFourCompletionOverlay
                : !levelFiveCompletionOverlay.hidden
                  ? levelFiveCompletionOverlay
                : !timerExpiredOverlay.hidden
                  ? timerExpiredOverlay
                  : null;

  if (event.key === "Tab" && activeDialog) {
    trapFocusWithin(activeDialog, event);
    return;
  }

  if (gameState.paused) {
    if (event.code === "Escape" || event.code === "KeyP") {
      event.preventDefault();
      resumeGame();
    }
    return;
  }

  if (gameState.terminalOpen && event.code === "Escape") {
    event.preventDefault();
    closeDebugTerminal();
    return;
  }

  if (gameState.terminalOpen && event.code === "KeyP") {
    event.preventDefault();
    pauseGame();
    return;
  }

  if (!gameState.active || gameState.paused) {
    return;
  }

  soundManager.unlock();

  if (gameState.levelCompleted) {
    return;
  }

  if (event.code === "KeyE") {
    if (event.repeat) {
      event.preventDefault();
      return;
    }

    if (isLevelTwoActive()) {
      event.preventDefault();
      if (!gameState.terminalOpen) {
        interactWithLevelTwo();
      }
    } else if (!gameState.terminalOpen && isPlayerNearDebugTerminal()) {
      event.preventDefault();
      openDebugTerminal();
    }
    return;
  }

  if (gameState.terminalOpen || !movementKeys.has(event.code)) {
    return;
  }

  event.preventDefault();
  soundManager.play("movement");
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
