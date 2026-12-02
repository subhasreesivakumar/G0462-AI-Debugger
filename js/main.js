// Draw a static setup screen on the canvas. Future phases can add game logic here.
const canvas = document.querySelector("#game-canvas");

if (canvas) {
  const context = canvas.getContext("2d");

  if (context) {
    const { width, height } = canvas;

    // Paint a subtle grid so the empty canvas feels like a deliberate tech display.
    context.fillStyle = "#0a1321";
    context.fillRect(0, 0, width, height);
    context.strokeStyle = "rgba(91, 145, 171, 0.10)";
    context.lineWidth = 1;

    for (let x = 0; x <= width; x += 48) {
      context.beginPath();
      context.moveTo(x, 0);
      context.lineTo(x, height);
      context.stroke();
    }

    for (let y = 0; y <= height; y += 48) {
      context.beginPath();
      context.moveTo(0, y);
      context.lineTo(width, y);
      context.stroke();
    }

    // Center a temporary message; this is not a game start screen or gameplay.
    context.textAlign = "center";
    context.textBaseline = "middle";
    context.fillStyle = "#48e0dc";
    context.font = "600 14px Segoe UI, Arial, sans-serif";
    context.fillText("INITIALIZING PROJECT DISPLAY", width / 2, height / 2 - 25);

    context.fillStyle = "#e8eef8";
    context.font = "600 28px Segoe UI, Arial, sans-serif";
    context.fillText("SETUP COMPLETE", width / 2, height / 2 + 13);

    context.fillStyle = "#8d9bb2";
    context.font = "14px Segoe UI, Arial, sans-serif";
    context.fillText("Canvas ready for a future phase", width / 2, height / 2 + 47);
  }
}
