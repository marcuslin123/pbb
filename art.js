const palette = [
  ["#ff993b", "#c04535", "#ffdf74"],
  ["#52d5e4", "#3065a9", "#aaffed"],
  ["#97d857", "#278259", "#ffed81"],
  ["#bc8ceb", "#684296", "#ffc3e3"],
  ["#f6cc55", "#ba793a", "#fff69c"],
  ["#b4bfd5", "#616785", "#fff0c3"],
];
const ink = "#1b1936",
  cream = "#fff0c7";
let c;
function box(x, y, w, h, f) {
  c.fillStyle = f;
  c.fillRect(x, y, w, h);
}
function oval(x, y, a, b, f) {
  for (let i = -b; i <= b; i++) {
    let w = Math.round(a * Math.sqrt(1 - (i * i) / (b * b)));
    box(x - w, y + i, w * 2 + 1, 1, f);
  }
}
function sprite(el, m) {
  c = el.getContext("2d");
  let [a, b, d] = palette[m.shiny ? (m.id + 3) % 6 : m.id % 6],
    k = m.id % 5;
  const blob = (x, y, w, h, color) => {
    oval(x, y, w, h, ink);
    oval(x, y - 1, w - 1, h - 1, color);
  };
  oval(21, 37, 16, 2, "#11122c55");
  if (k !== 2) {
    for (let i = 0; i < 12; i++)
      blob(26 + i, 30 - Math.floor((i * i) / 10), 4, 4, b);
    for (let i = 0; i < 3; i++) blob(34 + i * 3, 18 - i * 3, 4 - i, 7 - i, d);
  }
  blob(20, 26, k === 2 ? 14 : 10, 10, b);
  oval(18, 28, 6, 7, cream);
  for (let s of [-1, 1]) {
    blob(19 + s * 6, 35, 4, 2, b);
    blob(20 + s * 9, 27, 3, k === 2 ? 7 : 4, a);
    let x = 18 + s * 8;
    if (k === 1 || k === 4) {
      for (let j = 0; j < 3; j++)
        blob(x + s * (6 - j), 10 + j * 5, 6 - j, 3, j % 2 ? a : d);
    } else if (k !== 2) {
      for (let j = 0; j < 9; j++)
        box(
          x - 5 + Math.floor(j / 2) + s * Math.floor(j / 2),
          12 - j,
          11 - j,
          2,
          ink,
        );
      for (let j = 0; j < 7; j++)
        box(
          x - 4 + Math.floor(j / 2) + s * Math.floor(j / 2),
          12 - j,
          9 - j,
          1,
          j > 3 ? a : b,
        );
    }
  }
  blob(18, 17, 12, 10, a);
  oval(17, 21, 9, 5, cream);
  if (k === 2) {
    blob(13, 6, 5, 3, b);
    blob(23, 5, 5, 3, a);
    box(17, 7, 2, 5, b);
  }
  for (let x of [11, 22]) {
    oval(x, 17, 2, 3, ink);
    box(x - 1, 15, 2, 2, "white");
    box(x - 1, 19, 2, 1, b);
    box(x - 2, 21, 4, 1, "#ef9673");
  }
  box(15, 20, 3, 2, k === 2 ? "#ff892e" : ink);
  box(16, 22, 1, 1, ink);
  if (m.evo || m.id >= 12) {
    for (let j = 0; j < 3; j++) blob(12 + j * 6, 6 - (j % 2) * 2, 2, 4, d);
    box(11, 8, 15, 2, d);
    box(14, 28, 7, 3, a);
  }
}
const world = document.createElement("canvas");
world.width = 480;
world.height = 288;
function tree(x, y, t) {
  oval(x, y + 7, 10, 4, "#25494877");
  box(x - 3, y - 4, 6, 13, "#593942");
  box(x - 2, y, 2, 8, "#a16444");
  for (let j = 0; j < 3; j++) {
    let w = 11 - j * 2,
      h = y - j * 6;
    oval(x, h, w, 7, "#193e43");
    oval(x, h - 2, w - 1, 6, t[0]);
    oval(x - 2, h - 4, w - 4, 4, t[1]);
    box(x - 4, h - 7, 4, 2, t[2]);
    box(x + 3, h - 3, 3, 2, t[1]);
  }
}
function house(x, y, color, label) {
  oval(x, y + 3, 38, 6, "#31494466");
  box(x - 32, y - 42, 64, 46, ink);
  box(x - 30, y - 37, 60, 38, "#f5d19c");
  box(x - 8, y - 20, 16, 24, "#643a42");
  box(x - 6, y - 18, 12, 22, "#a45540");
  box(x + 3, y - 8, 2, 2, "#ffce6c");
  for (let i of [-24, 13]) {
    box(x + i, y - 19, 12, 14, ink);
    box(x + i + 2, y - 17, 8, 9, "#74c7dc");
    box(x + i + 5, y - 17, 2, 10, cream);
    box(x + i, y - 13, 12, 2, cream);
  }
  box(x + 15, y - 59, 9, 21, "#713f48");
  for (let j = 0; j < 6; j++) {
    let w = 24 + j * 3;
    box(x - w, y - 55 + j * 5, w * 2, 8, ink);
    box(x - w + 2, y - 54 + j * 5, w * 2 - 4, 4, color);
    box(x - w + 2, y - 54 + j * 5, w * 2 - 4, 1, "#ffffff66");
  }
  box(x - 18, y - 39, 36, 14, ink);
  c.fillStyle = cream;
  c.font = "16px Jersey";
  c.textAlign = "center";
  c.fillText(label, x, y - 28);
}
function person(x, y, col) {
  oval(x, y + 6, 7, 2, "#14143266");
  box(x - 5, y - 4, 10, 11, ink);
  box(x - 4, y - 3, 8, 7, col);
  box(x - 1, y + 5, 2, 3, "#729760");
  oval(x, y - 9, 7, 7, ink);
  box(x - 5, y - 10, 10, 6, "#fac691");
  for (let i of [-3, 2]) box(x + i, y - 10, 2, 3, ink);
  box(x - 7, y - 14, 14, 4, "#483048");
  box(x - 4, y - 16, 8, 2, "#73444c");
  box(x - 5, y - 4, 10, 2, "#ffcd60");
}
function draw() {
  c = world.getContext("2d");
  let seed = 123 + g.zone,
    rand = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  let theme = [
    ["#25725c", "#45a559", "#92d958"],
    ["#147070", "#2e9a87", "#80d39c"],
    ["#ae543d", "#de803c", "#ffbf51"],
    ["#505786", "#897aba", "#d397de"],
  ][g.zone % 4];
  for (let j = 0; j < 18; j++)
    for (let i = 0; i < 30; i++) {
      let x = i * 16,
        y = j * 16,
        l = tile(i, j);
      box(
        x,
        y,
        16,
        16,
        g.cave ? "#686581" : g.zone % 2 ? "#82bd75" : "#9ecf68",
      );
      if (l === "road") box(x, y, 16, 16, g.cave ? "#9789a2" : "#ecd08a");
      if (l === "water") {
        box(x, y, 16, 16, "#469fc0");
        box(x + 2, y + 5, 10, 2, "#94e4ed");
      }
      for (let n = 0; n < 5; n++)
        box(
          (x + rand() * 14) | 0,
          (y + rand() * 14) | 0,
          2,
          1,
          n % 2 ? "#ffffff44" : "#18385025",
        );
      if (l === "grass")
        for (let v = 0; v < 16; v += 8)
          for (let u = 0; u < 16; u += 8) {
            box(x + u, y + v, 8, 8, theme[0]);
            for (let k = 0; k < 4; k++)
              box(
                x + u + k * 2,
                y + v - 2 + (k % 2) * 2,
                2,
                5,
                k % 2 ? theme[1] : theme[2],
              );
          }
      if (l === "field" && rand() < 0.16) {
        box(x + 4, y + 5, 5, 5, rand() < 0.5 ? cream : "#ff9699");
        box(x + 5, y + 6, 3, 3, "#f9c34a");
      }
    }
  for (let j = 0; j < 18; j++)
    for (let i = 0; i < 30; i++) {
      let l = tile(i, j),
        x = i * 16 + 8,
        y = j * 16 + 8;
      if (l === "tree") {
        if (g.cave) {
          oval(x, y, 11, 11, "#353452");
          oval(x, y - 4, 9, 7, "#4a4868");
        } else tree(x, y, theme);
      }
      if (l === "hole") {
        oval(x, y, 13, 13, "#47435b");
        oval(x, y + 2, 8, 9, ink);
      }
      if (l === "npc") person(x, y, "#7940ad");
      if (l === "heal") house(x, y, "#ed6351", "REST");
      if (l === "gym")
        house(
          x,
          y,
          ["#447ccc", "#b35586", "#47897c"][g.zone % 3],
          g.zone ? "GYM" : "LAB",
        );
      if (l === "tower") house(x, y, "#d99a33", "DUEL");
      if (l === "star") {
        oval(x, y, 7, 7, ink);
        oval(x, y, 5, 5, "#f6c155");
        box(x - 1, y - 4, 2, 8, cream);
      }
      if (i === g.x && j === g.y) person(x, y, "#ef4643");
    }
  if (night()) box(0, 0, 480, 288, "#26245f60");
  if (rain()) {
    box(0, 0, 480, 288, "#35435e33");
    for (let i = 0; i < 240; i++)
      box((rand() * 480) | 0, (rand() * 288) | 0, 1, 5, "#caf4ff88");
  }
  let scale = Math.max(innerWidth / 480, innerHeight / 288);
  map.width = Math.floor(innerWidth / scale);
  map.height = Math.floor(innerHeight / scale);
  map
    .getContext("2d")
    .drawImage(
      world,
      Math.min(
        0,
        Math.max(map.width - 480, Math.floor(map.width / 2) - g.x * 16 - 8),
      ),
      Math.min(
        0,
        Math.max(map.height - 288, Math.floor(map.height / 2) - g.y * 16 - 8),
      ),
    );
}
