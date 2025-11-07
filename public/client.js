const canvas = document.getElementById("board");
const ctx = canvas.getContext("2d");
const colorPicker = document.getElementById("color");
const widthSlider = document.getElementById("width");
const eraserBtn = document.getElementById("eraser");

let drawing = false;
let color = "#000000";
let width = 4;
let tool = "brush";
let currentPath = [];

// 🟢 Connect to WebSocket server
const ws = new WebSocket(`ws://${window.location.host}`);

// 🧩 When a message arrives
ws.onmessage = (event) => {
  const data = JSON.parse(event.data);

  // 🧠 Load full history when joining
  if (data.type === "init") {
    const allStrokes = data.history;
    allStrokes.forEach((stroke) => drawStroke(stroke.points, stroke.meta));
  }

  // 🖌️ Draw strokes from others
  if (data.type === "stroke") {
    drawStroke(data.points, data.meta);
  }
};

// 🖱️ Drawing logic
canvas.addEventListener("mousedown", (e) => {
  drawing = true;
  currentPath = [{ x: e.offsetX, y: e.offsetY }];
  ctx.beginPath();
  ctx.moveTo(e.offsetX, e.offsetY);
});

canvas.addEventListener("mousemove", (e) => {
  if (!drawing) return;
  const point = { x: e.offsetX, y: e.offsetY };
  currentPath.push(point);

  ctx.lineWidth = width;
  ctx.lineCap = "round";
  ctx.lineJoin = "round";
  ctx.strokeStyle = tool === "eraser" ? "#ffffff" : color;
  ctx.lineTo(point.x, point.y);
  ctx.stroke();
});

canvas.addEventListener("mouseup", () => {
  drawing = false;
  ctx.closePath();

  // 🟠 Send stroke to server
  if (currentPath.length > 1) {
    ws.send(
      JSON.stringify({
        type: "stroke",
        points: currentPath,
        meta: { color, width, tool },
      })
    );
  }
  currentPath = [];
});

canvas.addEventListener("mouseleave", () => {
  drawing = false;
});

colorPicker.addEventListener("input", (e) => (color = e.target.value));
widthSlider.addEventListener("input", (e) => (width = e.target.value));
eraserBtn.addEventListener("click", () => {
  tool = tool === "eraser" ? "brush" : "eraser";
  eraserBtn.textContent = tool === "eraser" ? "Brush" : "Eraser";
});

// 🧰 Draw strokes (used for local and remote)
function drawStroke(points, meta) {
  ctx.lineWidth = meta.width || 4;
  ctx.strokeStyle = meta.tool === "eraser" ? "#ffffff" : meta.color;
  ctx.lineCap = "round";
  ctx.lineJoin = "round";
  ctx.beginPath();

  for (let i = 1; i < points.length; i++) {
    ctx.moveTo(points[i - 1].x, points[i - 1].y);
    ctx.lineTo(points[i].x, points[i].y);
  }

  ctx.stroke();
  ctx.closePath();
}
