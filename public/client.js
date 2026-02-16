const socket = io();

let moneyList = [
  ...Array(2).fill("100k"),
  ...Array(3).fill("50k"),
  ...Array(20).fill("20k"),
  ...Array(13).fill("10k"),
];

const images = {
  "100k": "images/100k.jpg",
  "50k": "images/50k.jpg",
  "20k": "images/20k.jpg",
  "10k": "images/10k.jpg",
};

let cells = {};

function buildGrid() {
  // clear existing grid first
  const grid = document.getElementById("grid");
  grid.innerHTML = "";

  moneyList.forEach((money, i) => {
    let num = i + 1;

    let div = document.createElement("div");
    div.className = "cell";
    div.id = "cell" + num;

    div.innerHTML = `
<b>#${num}</b>
<img src="${images[money]}">
${money}
`;

    document.getElementById("grid").appendChild(div);

    cells[num] = money;
  });
}

// replace current moneyList and rebuild grid
function setMoneyList(newList) {
  moneyList = newList.slice();
  buildGrid();
}

function toggleVIP() {
  socket.emit("toggleVIP", adminPassCache);
}

function openAdmin() {
  document.getElementById("adminPopup").classList.remove("hidden");
}

function closeAdmin() {
  document.getElementById("adminPopup").classList.add("hidden");
  document.getElementById("adminPanel").classList.add("hidden");
}

let adminPassCache = "";

function verifyAdmin() {
  const pass = document.getElementById("adminPass").value;

  if (!pass) return;

  adminPassCache = pass;

  document.getElementById("adminPanel").classList.remove("hidden");
}

function resetGame() {
  const config = {
    pass: adminPassCache,
    config: {
      k100: +k100.value,
      k50: +k50.value,
      k20: +k20.value,
      k10: +k10.value,
    },
  };

  socket.emit("adminReset", config);
}

socket.on("vipState", (state) => {
  document.getElementById("vipStatus").innerHTML = state
    ? "🔥 VIP MODE: ON"
    : "❄ VIP MODE: OFF";
});

function draw() {
  let name = document.getElementById("name").value.trim();

  if (!name) {
    alert("Nhập tên trước!");
    return;
  }

  socket.emit("getQuiz");
}

socket.on("result", (data) => {
  document.getElementById(
    "result"
  ).innerHTML = `🎉 Trúng số ${data.num} → ${data.money}`;

  let cell = document.getElementById("cell" + data.num);
  if (cell) cell.classList.add("hit");

  lockUI();
});

socket.on("errorMsg", (msg) => {
  socket.on("alreadyDrawn", (data) => {
    document.getElementById(
      "result"
    ).innerHTML = `✅ Bạn đã bốc trước đó → ${data.money}`;

    let cell = document.getElementById("cell" + data.num);
    if (cell) cell.classList.add("hit");
  });

  document.getElementById("msg").innerText = msg;
});

socket.on("alreadyDrawn", (data) => {
  document.getElementById("result").innerHTML = `✅ Bạn đã bốc → ${data.money}`;

  let cell = document.getElementById("cell" + data.num);
  if (cell) cell.classList.add("hit");

  lockUI();
});

socket.on("playerList", (list) => {
  // render sidebar
  let box = document.getElementById("players");
  box.innerHTML = "";

  Object.values(list).forEach((p) => {
    // sidebar
    let div = document.createElement("div");
    div.className = "player";
    div.innerHTML = `👤 ${p.name} — ${p.prize.money}`;
    box.appendChild(div);

    // 👇 restore highlight grid
    let cell = document.getElementById("cell" + p.prize.num);
    if (cell) cell.classList.add("hit");
  });
});

socket.on("resetAll", (data) => {
  const result = document.getElementById("result");
  if (result) result.innerHTML = "";

  if (Array.isArray(data)) {
    setMoneyList(data);
  } else {
    document
      .querySelectorAll(".cell")
      .forEach((c) => c.classList.remove("hit"));
  }

  const players = document.getElementById("players");
  if (players) players.innerHTML = "";

  const name = document.getElementById("name");
  if (name) name.disabled = false;

  const btn = document.querySelector("button");
  if (btn) btn.disabled = false;

  alert("🔄 Game đã reset!");
});

// listen for prize list when connecting / server sends an update
socket.on("prizeList", (list) => {
  const grid = document.getElementById("grid");
  grid.innerHTML = "";

  list.forEach((p) => {
    const div = document.createElement("div");

    div.id = "cell" + p.num;
    div.className = "cell";

    div.innerHTML = `
      <b>#${p.num}</b>
      <img src="${images[p.money]}">
      ${p.money}
    `;

    grid.appendChild(div);
  });
});

socket.on("quiz", (data) => {
  let modal = document.getElementById("quizModal");

  document.getElementById("quizQ").innerText = data.q;

  let box = document.getElementById("quizChoices");
  box.innerHTML = "";

  data.choices.forEach((c, i) => {
    let btn = document.createElement("button");

    btn.innerText = c;

    btn.onclick = () => socket.emit("answer", i);

    box.appendChild(btn);
  });

  modal.style.display = "flex";
});

socket.on("quizResult", (ok) => {
  if (ok) {
    document.getElementById("quizModal").style.display = "none";

    socket.emit("draw", document.getElementById("name").value);
  }
});

socket.on("syncState", (state) => {
  Object.values(state.players).forEach((p) => {
    const cell = document.getElementById("cell" + p.prize.num);

    if (cell) cell.classList.add("hit");
  });
});

function lockUI() {
  document.getElementById("name").disabled = true;

  let btn = document.querySelector("button");
  if (btn) btn.disabled = true;
}

function adminReset() {
  let pass = prompt("Nhập mật khẩu admin:");

  if (!pass) return;

  let config = {
    k100: +document.getElementById("k100").value,
    k50: +document.getElementById("k50").value,
    k20: +document.getElementById("k20").value,
    k10: +document.getElementById("k10").value,
  };

  socket.emit("adminReset", { pass, config });
}

function switchQuiz(set) {
  socket.emit("switchQuizSet", {
    pass: adminPassCache,
    set,
  });
}

socket.on("quizSetChanged", (set) => {
  document.getElementById("quizStatus").innerText = "📚 Bộ câu hỏi: " + set;
});
