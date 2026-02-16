const express = require("express");
const app = express();
const http = require("http").createServer(app);
const io = require("socket.io")(http);

app.use(express.static("public"));

/* =========================
   STATE
========================= */

let players = {}; // ip → {name, prize}
let prizes = [];

/* =========================
   INIT PRIZES
========================= */

function initPrizes() {
  const list = [
    ...Array(1).fill("100k"),
    ...Array(1).fill("50k"),
    ...Array(15).fill("20k"),
    ...Array(15).fill("10k"),
  ];

  prizes = list.map((money, i) => ({
    num: i + 1,
    money,
  }));
}

initPrizes();

/* =========================
   HELPERS
========================= */

function getIP(socket) {
  return (
    socket.handshake.headers["x-forwarded-for"] || socket.handshake.address
  );
}

function broadcastPlayers() {
  io.emit("playerList", players);
}

/* =========================
   SOCKET
========================= */

io.on("connection", (socket) => {
  const ip = getIP(socket);

  console.log("🔌 Connected:", ip);

  // gửi bảng người chơi
  socket.emit("playerList", players);

  // nếu đã bốc trước đó
  if (players[ip]) {
    socket.emit("alreadyDrawn", players[ip].prize);
  }

  // người chơi bốc
  socket.on("draw", (name) => {
    if (players[ip]) {
      socket.emit("errorMsg", "❌ Bạn đã bốc rồi!");
      return;
    }

    if (prizes.length === 0) {
      socket.emit("errorMsg", "Hết lì xì!");
      return;
    }

    const i = Math.floor(Math.random() * prizes.length);
    const prize = prizes.splice(i, 1)[0];

    players[ip] = { name, prize };

    console.log("🎉 Winner:", name, prize.money);

    io.emit("result", prize);

    broadcastPlayers();
  });
});

/* =========================
   START SERVER
========================= */

http.listen(3000, () =>
  console.log("🧧 Server chạy tại http://localhost:3000")
);
