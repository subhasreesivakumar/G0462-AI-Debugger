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

// Draw a few drifting lights on the Canvas to suggest an active laboratory.
// This background is decorative only and does not contain game objects.
const ambientCanvas = document.querySelector("#ambient-canvas");
const ambientContext = ambientCanvas?.getContext("2d");
const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");

if (ambientCanvas && ambientContext) {
  let canvasWidth = 0;
  let canvasHeight = 0;
  let pixelRatio = 1;
  let particles = [];

  function resizeCanvas() {
    pixelRatio = Math.min(window.devicePixelRatio || 1, 1.5);
    canvasWidth = window.innerWidth;
    canvasHeight = window.innerHeight;
    ambientCanvas.width = Math.round(canvasWidth * pixelRatio);
    ambientCanvas.height = Math.round(canvasHeight * pixelRatio);
    ambientContext.setTransform(pixelRatio, 0, 0, pixelRatio, 0, 0);

    // Store positions as percentages so particles adapt to window resizing.
    particles = Array.from({ length: 34 }, () => ({
      x: Math.random(),
      y: Math.random(),
      size: Math.random() * 1.5 + 0.5,
      phase: Math.random() * Math.PI * 2,
      purple: Math.random() > 0.72,
    }));

    drawBackground(0, false);
  }

  function drawBackground(time, scheduleNextFrame = true) {
    ambientContext.clearRect(0, 0, canvasWidth, canvasHeight);

    particles.forEach((particle) => {
      const drift = reducedMotion.matches ? 0 : Math.sin(time * 0.00035 + particle.phase) * 7;
      const x = particle.x * canvasWidth + drift;
      const y = particle.y * canvasHeight;

      ambientContext.globalAlpha = 0.28 + (Math.sin(time * 0.001 + particle.phase) + 1) * 0.12;
      ambientContext.fillStyle = particle.purple ? "#a879ff" : "#48e0dc";
      ambientContext.beginPath();
      ambientContext.arc(x, y, particle.size, 0, Math.PI * 2);
      ambientContext.fill();
    });

    ambientContext.globalAlpha = 1;

    if (!reducedMotion.matches && scheduleNextFrame) {
      requestAnimationFrame(drawBackground);
    }
  }

  window.addEventListener("resize", resizeCanvas);
  resizeCanvas();

  if (!reducedMotion.matches) {
    requestAnimationFrame(drawBackground);
  }
}
