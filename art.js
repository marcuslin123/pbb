let g;
// Feet are the anchor for both the overworld and the combat stage.
function asset(url) {
  const image = new Image();
  image.src = url;
  return image;
}
const sheet = asset("jjk/atlas.png"),
  poses = asset("fx/poses.png");
const lowMotion = matchMedia("(prefers-reduced-motion: reduce)");
const strikes = asset("fx/strikes.webp");
const strikeOrder = [
  3, 4, 5, 6, 7, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 19, 20, 21, 22, 23, 24,
  25, 26, 27, 28, 29, 30, 31, 32, 33, 34, 35, 39, 40, 41, 42, 43, 44, 48, 49,
  50, 51, 52, 53, 54, 55, 57, 58, 59, 61, 66, 67, 68, 69, 71, 0, 1, 2, 8,
];
const painted = [0, 1, 2, 71, 8];
const clamp = (x) => Math.min(1, Math.max(0, x));
const tau = 2 * Math.PI;
function actor(ctx, id, x, y, size, flip = 1, pose = "idle", stride = 0) {
  if (!sheet.naturalWidth) return;
  ctx.save();
  ctx.translate(Math.round(x), Math.round(y));
  ctx.scale((size / 96) * flip, size / 96);
  ctx.fillStyle = "#06031d88";
  ctx.beginPath();
  ctx.ellipse(0, 0, 30, 5, 0, 0, tau);
  ctx.fill();
  if (pose === "idle" && !lowMotion.matches)
    ctx.scale(1, 1 + Math.sin(performance.now() / 400 + id) * 0.025);
  if (id >= 72) {
    if (curseSheet.naturalWidth) {
      let i = id - 72;
      if (pose === "attack") ctx.rotate(0.16);
      ctx.drawImage(
        curseSheet,
        (i % 3) * 256,
        Math.floor(i / 3) * 256,
        256,
        256,
        -46,
        -91,
        92,
        92,
      );
    }
    ctx.restore();
    return;
  }
  const row = painted.indexOf(id),
    walk = pose === "walk",
    cast = pose === "cast",
    hit = pose === "attack";
  let col = {
    side: 0,
    walk: Math.abs(stride) < 0.38 ? 0 : stride > 0 ? 1 : 2,
    back: 3,
    attack: 4,
    cast: 5,
  }[pose];
  let index = strikeOrder.indexOf(id);
  if (
    (hit || cast) &&
    index >= 0 &&
    strikes.naturalWidth &&
    !(row >= 0 && cast)
  ) {
    ctx.drawImage(
      strikes,
      (index % 5) * 160,
      Math.floor(index / 5) * 144,
      160,
      144,
      -53,
      -92,
      106,
      96,
    );
  } else if (row >= 0 && col !== undefined && poses.naturalWidth) {
    if (pose === "back" && stride)
      segment(ctx, poses, 384, row * 128, 128, stride);
    else
      ctx.drawImage(
        poses,
        col * 128,
        row * 128,
        128,
        128,
        -48,
        -90 - (walk ? Math.abs(stride) * 3 : 0),
        96,
        96,
      );
  } else {
    let sx = (id % 8) * 96,
      sy = Math.floor(id / 8) * 96;
    if (stride) segment(ctx, sheet, sx, sy, 96, stride);
    else ctx.drawImage(sheet, sx, sy, 96, 96, -48, -92, 96, 96);
  }
  ctx.restore();
}
function segment(ctx, img, sx, sy, w, stride) {
  const scale = w / 96,
    raise = Math.abs(stride) * 3;
  function part(x, y, width, h, dx = 0, dy = 0) {
    ctx.drawImage(
      img,
      sx + x * scale,
      sy + y * scale,
      width * scale,
      h * scale,
      x - 48 + dx,
      y - 92 + dy,
      width,
      h,
    );
  }
  for (let s of [-1, 1]) {
    ctx.save();
    ctx.translate(s * 9, -19 - raise);
    ctx.rotate(s * stride * 0.32);
    ctx.translate(-s * 9, 19 + raise);
    part(s < 0 ? 0 : 48, 70, 48, 26, 0, -raise - Math.max(0, s * stride) * 3);
    ctx.restore();
  }
  part(0, 0, 96, 74, 0, -raise);
}
let step, fieldFrame;
function walkStep(dx, dy) {
  step = { dx, dy, start: performance.now(), duration: 85 / speed };
}
const island = asset("island.webp");
let facing = 1,
  path = [];
function draw(now = performance.now()) {
  cancelAnimationFrame(fieldFrame);
  if (!g || map.hidden) return;
  let z = Math.max(2.2, Math.min(innerWidth / 320, innerHeight / 190));
  let w = Math.round((innerWidth / z) * 2),
    h = Math.round((innerHeight / z) * 2);
  if (map.width !== w || map.height !== h) {
    map.width = w;
    map.height = h;
  }
  let c = map.getContext("2d"),
    t = step ? clamp((now - step.start) / step.duration) : 1;
  let x = g.x - (step?.dx || 0) * (1 - t),
    y = g.y - (step?.dy || 0) * (1 - t);
  if (g.room) {
    drawRoom(c, w, h, x, y, t, now, label);
    if (t < 1) fieldFrame = requestAnimationFrame(draw);
    return;
  }
  c.setTransform(
    2,
    0,
    0,
    2,
    Math.round(w / 2 - x * 2),
    Math.round(h / 2 - y * 2),
  );
  c.fillStyle = "#096aa0";
  c.fillRect(-2000, -2000, 5400, 5400);
  c.imageSmoothingEnabled = false;
  if (island.naturalWidth) {
    for (let a of [-1, 1])
      for (let b of [-1, 1]) {
        c.save();
        c.translate(
          a < 0 ? (x < 627 ? 0 : 2508) : 0,
          b < 0 ? (y < 627 ? 0 : 2508) : 0,
        );
        c.scale(a, b);
        c.drawImage(island, 0, 0);
        c.restore();
      }
  }
  if (night()) {
    c.fillStyle = "#14144c55";
    c.fillRect(0, 0, 1254, 1254);
  }
  for (let i = 1; i < Math.min(path.length - 2, 25); i += 2) {
    let [a, b] = path[i];
    c.fillStyle = "#422539aa";
    c.beginPath();
    c.arc(a, b, 2, 0, tau);
    c.fill();
    c.fillStyle = "#ffdf64";
    c.beginPath();
    c.arc(a, b, 1.35, 0, tau);
    c.fill();
  }
  let list = points(),
    goal = target();
  function label(a, b, txt, color) {
    c.font = "10px Jersey";
    c.textAlign = "center";
    let l = c.measureText(txt).width + 9;
    c.fillStyle = "#0a0d27ed";
    c.fillRect(a - l / 2, b - 9, l, 12);
    c.fillStyle = color;
    c.fillText(txt, a, b);
  }
  weather(c, x, y, now);
  for (let a of patrols) {
    actor(
      c,
      a.id,
      a.x,
      a.y,
      23,
      a.dir,
      a.walk ? "walk" : "idle",
      a.walk ? Math.sin(now / 115) : 0,
    );
    if (distance(a) < 38) label(a.x, a.y - 26, names[a.id], "#bcfff6");
  }
  for (let f of traces())
    label(f.x, f.y - 10 + Math.sin(now / 280) * 2, "✦", "#ffde57");
  for (let p of list) {
    if (p.k != null) {
      label(
        p.x,
        p.y - 20,
        questSign(doors[p.k][3]) + "▾ " + p.label,
        "#a2ffec",
      );
      continue;
    }
    if (p.id != null) actor(c, p.id, p.x, p.y, 25, p.x > x ? -1 : 1, "idle");
    label(
      p.x,
      p.y - (p.id != null ? 29 : distance(p) < 27 ? 34 : 3),
      (p.label === goal.label ? "◆ " : "") +
        (p.main
          ? names[p.id]
          : p.type === "Shoko"
            ? questSign(36) + p.type
            : p.type),
      p.main ? "#ffdf74" : "#9fffee",
    );
  }
  c.fillStyle = "#0c153a99";
  c.beginPath();
  c.ellipse(x, y, 10, 4, 0, 0, tau);
  c.fill();
  c.strokeStyle = "#75ffed";
  c.lineWidth = 1;
  c.stroke();
  actor(
    c,
    g.team[0].id,
    x,
    y,
    27,
    facing || 1,
    !facing ? "back" : t < 1 ? "walk" : "side",
    t < 1 ? Math.sin(t * Math.PI) * (g.steps % 2 ? 1 : -1) : 0,
  );
  if (t < 1) fieldFrame = requestAnimationFrame(draw);
}
for (let img of [island, sheet, poses])
  img.addEventListener("load", () => draw());
