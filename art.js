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
const sheet = new Image();
sheet.onload = () => {
  if (g) draw();
};
sheet.src = "jjk/atlas.png";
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

function house(x, y, col, label) {
  const h = 56 + ((g.zone + x) % 3) * 6;
  box(x - 36, y - h, 72, h + 4, "#101126");
  box(x - 32, y - h - 4, 64, h, "#363958");
  box(x - 31, y - h - 4, 62, 2, col);
  for (let r = 0; r < 3; r++)
    for (let i = 0; i < 7; i++) {
      box(x - 29 + 9 * i, y - h + 3 + r * 8, 7, 6, "#191d38");
      if ((i + r + g.zone) % 4 !== 0)
        box(x - 29 + 9 * i, y - h + 4 + r * 8, 7, 3, r === 1 ? col : "#a6b7e5");
    }
  box(x - 33, y - 25, 66, 28, "#20233c");
  box(x - 12, y - 21, 24, 24, "#11122a");
  box(x - 10, y - 18, 9, 20, col);
  box(x + 1, y - 18, 9, 20, col);
  for (let dx of [-27, 15]) {
    box(x + dx, y - 17, 12, 13, "#12162b");
    box(x + dx + 1, y - 16, 10, 7, "#f4a28a");
  }
  box(x - 38, y - 34, 76, 15, "#0e0e24");
  box(x - 38, y - 20, 76, 2, col);
  c.fillStyle = col;
  c.font = "17px Jersey";
  c.textAlign = "center";
  c.fillText(label, x, y - 23);
}
function person(x, y, id) {
  oval(x, y + 6, 10, 3, "#14143288");
  if (sheet.naturalWidth)
    c.drawImage(
      sheet,
      (id % 8) * 96,
      Math.floor(id / 8) * 96,
      96,
      96,
      x - 16,
      y - 23,
      32,
      32,
    );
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
        g.cave ? "#686581" : g.zone % 2 ? "#475574" : "#555775",
      );
      if (l === "road") box(x, y, 16, 16, g.cave ? "#9789a2" : "#2e3049");
      if (l === "road" && j === 9) box(x + 3, y + 15, 11, 2, "#b5acc9");
      if (l === "water") {
        box(x, y, 16, 16, "#1a325a");
        box(x + 2, y + 5, 10, 2, "#568bbc");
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
            box(x + u, y + v, 8, 8, "#372658");
            for (let k = 0; k < 4; k++)
              box(
                x + u + k * 2,
                y + v - 2 + (k % 2) * 2,
                2,
                5,
                k % 2 ? "#8357bc" : "#c57afb",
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
      if (l === "npc") person(x, y, guide());
      if (l === "heal") house(x, y, "#65f4d2", "CLINIC");
      if (l === "gym") house(x, y, "#ff667b", g.zone ? "GATE" : "ARCHIVE");
      if (l === "tower") house(x, y, "#d99a33", "DUEL");
      if (l === "star") {
        oval(x, y, 7, 7, ink);
        oval(x, y, 5, 5, "#f6c155");
        box(x - 1, y - 4, 2, 8, cream);
      }
      if (i === g.x && j === g.y) person(x, y, g.team[0].id);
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
