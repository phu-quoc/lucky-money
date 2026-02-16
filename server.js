const express = require("express");
const app = express();
const http = require("http").createServer(app);
const io = require("socket.io")(http);
const ADMIN_PASS = "123123"; // đổi mật khẩu ở đây
let vipMode = false;

app.use(express.static("public"));

/* =========================
   STATE
========================= */

let players = {}; // ip → {name, prize}
let prizes = [];
let allPrizes = [];

/* =========================
   INIT PRIZES
========================= */

const quizSets = {
  general: [
    {
      q: "Cạnh tranh trong kinh tế thị trường dẫn tới điều gì?",
      choices: [
        "Độc quyền tuyệt đối",
        "Phân hóa giàu nghèo",
        "Tăng năng suất lao động",
        "Giảm sản xuất",
      ],
      a: 2,
    },
    {
      q: "Giá trị thặng dư phản ánh điều gì?",
      choices: [
        "Lợi nhuận thương mại",
        "Phần lao động không công của người lao động",
        "Thuế nhà nước",
        "Chi phí sản xuất",
      ],
      a: 1,
    },
    {
      q: "Kháng sinh có tác dụng với bệnh nào?",
      choices: ["Cảm lạnh do virus", "Nhiễm vi khuẩn", "Đau đầu", "Mệt mỏi"],
      a: 1,
    },
    {
      q: "Muối ăn có công thức hóa học là gì?",
      choices: ["NaCl", "KCl", "CaCO₃", "NaOH"],
      a: 0,
    },
    {
      q: "Nguyên tố phổ biến nhất trong không khí là gì?",
      choices: ["Oxy", "Nitơ", "CO₂", "Hydro"],
      a: 1,
    },
    {
      q: "Một vật rơi tự do — đại lượng không đổi là?",
      choices: ["Vận tốc", "Gia tốc", "Quãng đường", "Động năng"],
      a: 1,
    },
    {
      q: "x² - 5x + 6 = 0 → nghiệm?",
      choices: ["1,6", "2,3", "-2,-3", "3,6"],
      a: 1,
    },

    {
      q: "sin²x + cos²x = ?",
      choices: ["0", "1", "2", "x"],
      a: 1,
    },

    {
      q: "Đơn vị lực?",
      choices: ["Watt", "Newton", "Joule", "Pascal"],
      a: 1,
    },

    {
      q: "H2O là gì?",
      choices: ["CO2", "Nước", "O2", "NaCl"],
      a: 1,
    },

    {
      q: "Tác giả Truyện Kiều?",
      choices: ["Nam Cao", "Nguyễn Du", "Xuân Diệu", "Tố Hữu"],
      a: 1,
    },
    {
      q: "Phần mềm iPOS thường được sử dụng chủ yếu để làm gì?",
      choices: [
        "Không quan tâm",
        "Thiết kế đồ họa",
        "Lập trình web",
        "Quản lý mạng internet",
      ],
      a: 0,
    },
  ],
  pharma: [
    {
      q: "Sinh khả dụng của thuốc đường uống phụ thuộc nhiều nhất vào yếu tố nào?",
      choices: [
        "Liều dùng",
        "Chuyển hóa bước một tại gan",
        "Thời gian uống",
        "Tuổi bệnh nhân",
      ],
      a: 1,
    },
    {
      q: "Thuốc có thể tích phân bố lớn thường có đặc điểm gì?",
      choices: [
        "Chủ yếu ở huyết tương",
        "Tập trung nhiều ở mô",
        "Thải nhanh",
        "Ít gắn protein",
      ],
      a: 1,
    },
    {
      q: "Thải trừ thuốc theo động học bậc 1 nghĩa là gì?",
      choices: [
        "Thải lượng cố định",
        "Thải theo tỷ lệ nồng độ",
        "Không phụ thuộc liều",
        "Thải rất nhanh",
      ],
      a: 1,
    },
    {
      q: "Warfarin bị tăng tác dụng khi dùng chung với thuốc nào?",
      choices: ["Rifampicin", "Metronidazol", "Vitamin K", "Antacid"],
      a: 1,
    },
    {
      q: "Thuốc ức chế CYP450 có thể gây hậu quả gì?",
      choices: [
        "Giảm nồng độ thuốc khác",
        "Tăng độc tính thuốc",
        "Không ảnh hưởng",
        "Tăng đào thải",
      ],
      a: 1,
    },
    {
      q: "Thời gian bán thải của thuốc giúp xác định điều gì?",
      choices: ["Liều nạp", "Khoảng cách liều", "Đường dùng", "Độc tính"],
      a: 1,
    },
    {
      q: "Giảm protein huyết tương sẽ gây ra điều gì?",
      choices: [
        "Giảm tác dụng thuốc",
        "Tăng phần thuốc tự do",
        "Không ảnh hưởng",
        "Tăng thải",
      ],
      a: 1,
    },
    {
      q: "NSAID gây tổn thương dạ dày do cơ chế nào?",
      choices: [
        "Giảm prostaglandin bảo vệ",
        "Tăng acid",
        "Kích ứng cơ học",
        "Dị ứng",
      ],
      a: 0,
    },
    {
      q: "Aminoglycosid cần theo dõi vì nguy cơ gì?",
      choices: ["Suy gan", "Độc thận và tai", "Tăng huyết áp", "Dị ứng"],
      a: 1,
    },
    {
      q: "Kháng sinh diệt khuẩn phụ thuộc nồng độ là nhóm nào?",
      choices: ["Penicillin", "Aminoglycosid", "Macrolid", "Tetracyclin"],
      a: 1,
    },
    {
      q: "Hiệu ứng bão hòa chuyển hóa dẫn đến dạng động học nào?",
      choices: ["Bậc 0", "Thải nhanh", "Giảm độc", "Hết tác dụng"],
      a: 0,
    },
    {
      q: "Thuốc tan trong lipid thường có đặc điểm gì?",
      choices: [
        "Thải nhanh qua thận",
        "Gắn mô mỡ",
        "Ít chuyển hóa",
        "Không qua hàng rào máu não",
      ],
      a: 1,
    },
    {
      q: "Tương tác cạnh tranh protein huyết tương gây hậu quả gì?",
      choices: [
        "Giảm thuốc tự do",
        "Tăng thuốc tự do",
        "Không ảnh hưởng",
        "Giảm chuyển hóa",
      ],
      a: 1,
    },
    {
      q: "Liều nạp được sử dụng nhằm mục đích gì?",
      choices: [
        "Giảm độc tính",
        "Đạt nồng độ điều trị nhanh",
        "Tăng đào thải",
        "Giảm thể tích phân bố",
      ],
      a: 1,
    },
    {
      q: "Trạng thái ổn định của thuốc thường đạt được sau bao lâu?",
      choices: [
        "1 lần bán thải",
        "2 lần bán thải",
        "4–5 lần bán thải",
        "10 lần bán thải",
      ],
      a: 2,
    },
  ],
};

let currentQuizSet = "pharma";

function initPrizes() {
  const list = [
    ...Array(1).fill("100k"),
    ...Array(1).fill("50k"),
    ...Array(15).fill("20k"),
    ...Array(15).fill("10k"),
  ];

  allPrizes = list.map((money, i) => ({
    num: i + 1,
    money,
  }));

  prizes = [...allPrizes]; // bản copy để quay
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

function randomQuiz() {
  const set = quizSets[currentQuizSet];
  return set[Math.floor(Math.random() * set.length)];
}

function broadcastPlayers() {
  io.emit("playerList", players);
}

/* =========================
   SOCKET
========================= */

io.on("connection", (socket) => {
  // gửi trạng thái VIP khi client connect
  socket.emit("vipState", vipMode);
  socket.emit("syncState", {
    players,
  });

  // admin bật/tắt VIP
  socket.on("toggleVIP", (pass) => {
    if (pass !== ADMIN_PASS) {
      socket.emit("errorMsg", "Sai mật khẩu!");
      return;
    }

    vipMode = !vipMode;

    io.emit("vipState", vipMode);
  });

  socket.on("switchQuizSet", (data) => {
    if (data.pass !== ADMIN_PASS) {
      socket.emit("errorMsg", "Sai mật khẩu admin");
      return;
    }

    currentQuizSet = data.set;

    io.emit("quizSetChanged", currentQuizSet);

    console.log("📚 Quiz set:", currentQuizSet);
  });

  const ip = getIP(socket);

  console.log("🔌 Connected:", ip);
  let passed = {};

  socket.on("getQuiz", () => {
    let q = randomQuiz();

    socket.quiz = q;

    socket.emit("quiz", q);
  });

  socket.on("answer", (index) => {
    if (!socket.quiz) return;

    if (index === socket.quiz.a) {
      passed[ip] = true;

      socket.emit("quizResult", true);
    } else {
      // ❌ sai → gửi câu hỏi mới

      socket.quiz = randomQuiz();

      socket.emit("quiz", socket.quiz);
    }
  });

  // gửi bảng người chơi
  socket.emit("playerList", players);

  // gửi cấu hình giải (danh sách tiền) để client dựng lại grid
  socket.emit("prizeList", allPrizes);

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

    if (!passed[ip]) {
      socket.emit("errorMsg", "❌ Trả lời câu hỏi trước!");
      return;
    }

    if (prizes.length === 0) {
      socket.emit("errorMsg", "Hết lì xì!");
      return;
    }

    const specialWords = ["nau", "truc", "penho", "cong chua", "cong tua"];
    const lowerName = name.toLowerCase();

    let prize;

    if (vipMode && specialWords.some((w) => lowerName.includes(w))) {
      const valueOrder = { "100k": 4, "50k": 3, "20k": 2, "10k": 1 };

      let bestIndex = 0;

      for (let i = 1; i < prizes.length; i++) {
        if (valueOrder[prizes[i].money] > valueOrder[prizes[bestIndex].money]) {
          bestIndex = i;
        }
      }

      prize = prizes.splice(bestIndex, 1)[0];
    } else {
      const i = Math.floor(Math.random() * prizes.length);
      prize = prizes.splice(i, 1)[0];
    }

    players[ip] = { name, prize };

    console.log("🎉 Winner:", name, prize.money);

    io.emit("result", prize);

    broadcastPlayers();
  });

  socket.on("adminReset", (data) => {
    if (data.pass !== ADMIN_PASS) {
      socket.emit("errorMsg", "❌ Sai mật khẩu admin");
      return;
    }

    resetGame(data.config);

    // gửi lại danh sách prizes mới cho client để họ dựng lại grid
    io.emit(
      "resetAll",
      allPrizes.map((p) => p.money)
    );

    broadcastPlayers();

    console.log("🔄 Admin reset");
  });
});

function resetGame(config) {
  players = {};

  let list = [];

  list.push(...Array(config.k100).fill("100k"));
  list.push(...Array(config.k50).fill("50k"));
  list.push(...Array(config.k20).fill("20k"));
  list.push(...Array(config.k10).fill("10k"));

  allPrizes = list.map((money, i) => ({
    num: i + 1,
    money,
  }));
}

/* =========================
   START SERVER
========================= */

http.listen(3000, () =>
  console.log("🧧 Server chạy tại http://localhost:3000")
);
