const socket = io();

const moneyList = [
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

function draw() {
  let name = document.getElementById("name").value.trim();

  if (!name) {
    alert("Nhập tên trước!");
    return;
  }

  socket.emit("draw", name);
}

socket.on("result", (data) => {
  document.getElementById(
    "result"
  ).innerHTML = `🎉 Trúng số ${data.num} → ${data.money}`;

  let cell = document.getElementById("cell" + data.num);
  if (cell) cell.classList.add("hit");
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
  document.getElementById(
    "result"
  ).innerHTML = `✅ Bạn đã bốc trước đó → ${data.money}`;

  let cell = document.getElementById("cell" + data.num);
  if (cell) cell.classList.add("hit");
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

buildGrid();
