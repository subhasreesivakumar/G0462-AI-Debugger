// Switch between the menu's pre-built screens without reloading the page.
const screens = document.querySelectorAll("[data-screen]");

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
}

document.addEventListener("click", (event) => {
  const target = event.target;

  if (!(target instanceof Element)) {
    return;
  }

  const navigationButton = target.closest("[data-screen-target]");

  if (navigationButton) {
    event.preventDefault();
    showScreen(navigationButton.dataset.screenTarget);
    return;
  }

  const levelButton = target.closest("[data-level]");

  if (levelButton) {
    const selectedLevel = document.querySelector(".selected-level");
    selectedLevel.textContent = levelButton.dataset.level;
    selectedLevel.hidden = false;
    showScreen("coming-soon");
    return;
  }

  const toggleButton = target.closest(".toggle-button");

  if (toggleButton) {
    const isEnabled = toggleButton.getAttribute("aria-pressed") !== "true";
    toggleButton.setAttribute("aria-pressed", String(isEnabled));
    toggleButton.querySelector(".toggle-label").textContent = isEnabled ? "ON" : "OFF";
  }
});

// Draw a decorative side-view laboratory behind the menu.
const backgroundCanvas = document.querySelector("#lab-canvas");
const backgroundContext = backgroundCanvas?.getContext("2d");
const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");

if (backgroundCanvas && backgroundContext) {
  const sceneWidth = 1280;
  const sceneHeight = 720;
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
