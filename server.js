
const http = require("http");
const fs = require("fs");
const path = require("path");
const WebSocket = require("ws");

const PORT = process.env.PORT || 3000;

const server = http.createServer((req, res) => {
  if (req.url === "/health") {
    res.writeHead(200, {
      "content-type": "application/json"
    });
    return res.end(JSON.stringify({
      ok: true,
      game: "REALITY WARS"
    }));
  }

  if (req.url === "/" || req.url === "/index.html") {
    res.writeHead(200, {
      "content-type": "text/html; charset=utf-8"
    });
    return fs.createReadStream(
      path.join(__dirname, "index.html")
    ).pipe(res);
  }

  res.writeHead(404);
  res.end("Not found");
});

const wss = new WebSocket.Server({ server });
const rooms = new Map();
let nextId = 1;

function send(ws, data) {
  if (ws.readyState === WebSocket.OPEN) {
    ws.send(JSON.stringify(data));
  }
}

function broadcast(room, data, except = null) {
  for (const client of room.clients) {
    if (client !== except) send(client, data);
  }
}

function playerList(room) {
  return [...room.clients]
    .filter(c => c.readyState === WebSocket.OPEN && c.player)
    .map(c => ({
      id: c.player.id,
      name: c.player.name
    }));
}

wss.on("connection", ws => {
  ws.player = {
    id: "p" + nextId++,
    name: "Player"
  };

  ws.on("message", raw => {
    let msg;
    try {
      msg = JSON.parse(raw.toString());
    } catch {
      return;
    }

    if (msg.type === "join") {
      const roomName =
        String(msg.room || "WAR786")
          .replace(/[^a-z0-9_-]/gi, "")
          .slice(0, 12) || "WAR786";

      let room = rooms.get(roomName);

      if (!room) {
        room = { clients: new Set() };
        rooms.set(roomName, room);
      }

      if (room.clients.size >= 8) {
        return send(ws, {
          type: "error",
          message: "Room is full"
        });
      }

      ws.roomName = roomName;
      ws.room = room;
      ws.player.name =
        String(msg.name || "Player").slice(0, 18);

      room.clients.add(ws);

      send(ws, {
        type: "welcome",
        id: ws.player.id,
        room: roomName
      });

      broadcast(room, {
        type: "players",
        players: playerList(room)
      });
    }

    if (msg.type === "pulse" && ws.room) {
      const kind = ["energy", "magic", "shield"]
        .includes(msg.kind) ? msg.kind : "energy";

      broadcast(ws.room, {
        type: "pulse",
        id: ws.player.id,
        kind
      }, ws);
    }
  });

  ws.on("close", () => {
    if (!ws.room) return;

    ws.room.clients.delete(ws);
    broadcast(ws.room, {
      type: "left",
      id: ws.player.id
    });

    broadcast(ws.room, {
      type: "players",
      players: playerList(ws.room)
    });

    if (ws.room.clients.size === 0) {
      rooms.delete(ws.roomName);
    }
  });
});

server.listen(PORT, "0.0.0.0", () => {
  console.log("REALITY WARS listening on " + PORT);
});
