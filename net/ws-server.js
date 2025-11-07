const express = require("express");
const http = require("http");
const { WebSocketServer } = require("ws");
const path = require("path");

const app = express();
app.use(express.static(path.join(__dirname, "../public")));

const server = http.createServer(app);
const wss = new WebSocketServer({ server });

const PORT = 3000;

// 🧠 Store all strokes drawn by anyone
let history = [];

// 🧩 Handle WebSocket connections
wss.on("connection", (ws) => {
  console.log("🟢 New client connected");

  // When a new client joins, send the full drawing history
  ws.send(JSON.stringify({ type: "init", history }));

  ws.on("message", (message) => {
    const data = JSON.parse(message);

    // When a client sends a new stroke
    if (data.type === "stroke") {
      // Save the stroke to history
      history.push(data);

      // Broadcast to everyone except the sender
      wss.clients.forEach((client) => {
        if (client !== ws && client.readyState === client.OPEN) {
          client.send(JSON.stringify(data));
        }
      });
    }
  });

  ws.on("close", () => {
    console.log("🔴 Client disconnected");
  });
});

server.listen(PORT, () => {
  console.log(`✅ Server running on http://localhost:${PORT}`);
});
