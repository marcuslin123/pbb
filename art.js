// Feet are the anchor for both the overworld and the combat stage.
function asset(url) {
  const image = new Image();
  image.src = url;
  return image;
}
const sheet = asset("jjk/atlas.png"),
  poses = asset("fx/poses.png");
const maps = [0, 1, 2].map((i) => asset("fx/district" + i + ".webp"));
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
  step = { dx, dy, start: performance.now(), duration: 150 / speed };
}
function district() {
  return [0, 0, 2, 1, 1, 0, 2, 1, 1, 2, 1, 1, 0, 2, 2, 1, 2][g.zone];
}
function tunnel(c) {
  c.fillStyle = "#19172c";
  c.fillRect(0, 0, 480, 288);
  for (let y = 0; y < 18; y++)
    for (let x = 0; x < 30; x++) {
      const t = tile(x, y),
        px = x * 16,
        py = y * 16;
      c.fillStyle =
        t === "tree" ? "#242039" : t === "grass" ? "#61377a" : "#41405c";
      c.fillRect(px, py, 15, 15);
      c.fillStyle =
        t === "tree" ? "#15162c" : t === "grass" ? "#bb65ea" : "#52526f";
      c.fillRect(px, py, 15, 2);
      if (t === "tree" && x % 5 === 0) {
        c.fillStyle = "#7cdcf0";
        c.fillRect(px + 5, py + 4, 5, 2);
      }
    }
  c.fillStyle = "#ffc565";
  c.font = "16px Jersey";
  c.textAlign = "center";
  c.fillText("◆", 232, 77);
  c.fillText("EXIT ↓", 232, 251);
}
function draw(now = performance.now()) {
  cancelAnimationFrame(fieldFrame);
  if (!g || map.hidden) return;
  let zoom = Math.max(innerWidth / 480, innerHeight / 288);
  const w = innerWidth / zoom,
    h = innerHeight / zoom;
  let density = Math.min(3, zoom * devicePixelRatio);
  if (map.width !== Math.round(w * density))
    map.width = Math.round(w * density);
  if (map.height !== Math.round(h * density))
    map.height = Math.round(h * density);
  const [cols, rows] = worldSize();
  const c = map.getContext("2d");
  let t =
    step && !lowMotion.matches ? clamp((now - step.start) / step.duration) : 1;
  let x = (g.x - (step?.dx || 0) * (1 - t)) * 16 + 8,
    y = (g.y - (step?.dy || 0) * (1 - t)) * 16 + 8;
  c.setTransform(
    density,
    0,
    0,
    density,
    density * Math.min(0, Math.max(w - cols * 16, w / 2 - x)),
    density * Math.min(0, Math.max(h - rows * 16, h / 2 - y)),
  );
  const kind = district();
  if (g.route) drawTrail(c);
  else if (g.cave) tunnel(c);
  else {
    c.fillStyle = "#192036";
    c.fillRect(0, 0, 480, 288);
    if (maps[kind].naturalWidth) c.drawImage(maps[kind], 0, 0, 480, 288);
    if (night()) {
      c.fillStyle = "#18145665";
      c.fillRect(0, 0, 480, 288);
    }
    c.textAlign = "center";
    c.font = "12px Jersey";
    for (let [cx, txt, color] of [
      [104, "CLINIC", "#81ffde"],
      [237, g.zone ? "GATE" : "ARCHIVE", "#ff879e"],
      [388, "DUEL", "#ffd479"],
    ]) {
      c.fillStyle = "#0b0e22ec";
      c.fillRect(cx - 23, 32, 46, 14);
      c.fillStyle = color;
      c.fillText(txt, cx, 43);
    }
    actor(c, guide(), 264, 142, 34);
  }
  trailDots(c);
  const stride = Math.sin(t * Math.PI) * (g.steps % 2 ? 1 : -1);
  const pose = step?.dx
    ? t === 1
      ? "side"
      : "walk"
    : step?.dy < 0
      ? "back"
      : "idle";
  actor(c, g.team[0].id, x, y + 7, 38, step?.dx || 1, pose, stride);
  routeMarker(c, now, w, h, x, y);
  if (!lowMotion.matches) {
    let wet = rain();
    c.fillStyle = wet ? "#b7dcff99" : kind === 1 ? "#7efff0bd" : "#ffd7e7ce";
    for (let i = 0; i < (wet ? 125 : 22); i++) {
      let u = (i * 137.3 + Math.sin(now * 0.001 + i) * 8) % 480,
        v = (i * 317 + now * (wet ? 0.22 : 0.012)) % (rows * 16);
      c.fillRect(u, v, wet ? 0.5 : 1.8, wet ? 6 : 1);
    }
  }
  if (
    !g.battle &&
    (!lowMotion.matches ||
      !(g.route ? routeImage() : maps[kind]).complete ||
      !sheet.complete ||
      !poses.complete)
  ) {
    fieldFrame = requestAnimationFrame((timestamp) => {
      if (
        ui.className !== "field" &&
        (g.route ? routeImage() : maps[kind]).complete &&
        sheet.complete &&
        poses.complete
      )
        return;
      draw(timestamp);
    });
  }
}
