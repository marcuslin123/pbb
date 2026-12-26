// The simulation owns HP, status and save data. Replays only read fighter IDs.
let playing = false,
  finishShot,
  fxMode = 0;
try {
  fxMode = Number(localStorage.getItem("pbb.motion")) || 0;
} catch {}
function modeName() {
  return ["Full", "Fast", "Off"][fxMode];
}
function cycleEffects() {
  fxMode = (fxMode + 1) % 3;
  try {
    localStorage.setItem("pbb.motion", fxMode);
  } catch {}
}
function stage() {
  if (g.battle?.wild) return [13, 14, 8, 16, 15, 9][biome()];
  if (g.room === 1) return 17;
  if (g.room === 7) return 18;
  return g.y < 210
    ? 14
    : g.y > 900 && g.x > 400
      ? 15
      : g.x < 400 && g.y > 750
        ? 16
        : (g.y < 445 && g.x < 600) || g.y > 720
          ? 13
          : g.x > 900 && g.y > 450
            ? 8
            : 9;
}
const realms = {
  71: 0,
  8: 1,
  1: 2,
  24: 3,
  25: 4,
  27: 5,
  29: 6,
  22: 7,
  20: 11,
  58: 12,
};
const shades = [
  "#63cfff",
  "#ff233c",
  "#38ffca",
  "#ff5fc0",
  "#ff8a0c",
  "#52f6ff",
  "#ffab53",
  "#ffc354",
  "#a15dff",
  "#ffa339",
  "#3fcaff",
  "#49ffb3",
  "#dbaaff",
];
const scenery = new Map();
function scene(i) {
  if (!scenery.has(i)) scenery.set(i, asset("fx/scene" + i + ".webp"));
  return scenery.get(i);
}
for (let i of [8, 9, 10, 17, 18]) scene(i);
function skipFX() {
  finishShot?.();
}
function preview(id, slot) {
  return animateMove(id, id === 8 ? 0 : 8, slot, false, false, true);
}
function animateMove(id, target, slot, enemy, partner = false, demo = false) {
  if (playing || (!demo && (fxMode === 2 || lowMotion.matches))) return;
  let [label, fx] = slot < 0 ? ["Strike", "normal"] : profiles[id][slot];
  if (fx === "copy") {
    const copied = profiles[target][0];
    label += " · " + copied[0];
    fx = copied[1];
  }
  const realm = slot === (id === 22 ? 0 : 1) ? realms[id] : undefined;
  const domain = realm !== undefined;
  const accent = domain
    ? shades[realm]
    : /Black Flash|Blood|Hairpin|Resonance|Dismantle|Red/.test(label)
      ? "#ff183d"
      : /Purple/.test(label)
        ? "#bc58ff"
        : /Ice|Frost|Blue|Infinity|Divergent/.test(label)
          ? "#4ce6ff"
          : /Lightning|Ratio|Electrified/.test(label)
            ? "#ffe24d"
            : shades[(id + 5) % 12];
  const bg = scene(stage()),
    alt = domain ? scene(realm === 12 ? 10 : realm) : null;
  const box = document.createElement("div");
  box.className =
    (demo ? "cinema" : "cinema inBattle") + (domain ? " expansion" : "");
  box.style.setProperty("--tint", accent);
  box.innerHTML =
    (demo ? "<canvas></canvas>" : "") +
    '<div class="credit"><small>' +
    (domain ? "DOMAIN EXPANSION" : names[id].toUpperCase()) +
    "</small><strong>" +
    label +
    '</strong></div><button onclick="skipFX()">Skip  »</button>';
  document.body.appendChild(box);
  const canvas = demo ? box.querySelector("canvas") : $("stage"),
    c = canvas.getContext("2d");
  const { w, h } = stageSize(canvas);
  let duration =
    (domain ? 3300 : slot < 0 ? 520 : slot === 0 ? 1050 : 1480) *
    (enemy && !domain ? 0.75 : 1);
  if (partner && !demo) duration *= 0.65;
  if (!demo && fxMode === 1) duration *= 0.38;
  if (lowMotion.matches) duration = 1100;
  playing = true;
  if (!demo) ui.classList.add("performing");
  ui.inert = true;
  const skip = box.querySelector("button");
  skip.focus({ preventScroll: true });
  const cover = (img, scale = 1) => {
    if (!img?.naturalWidth) return;
    let k = Math.max(w / img.width, h / img.height) * scale;
    c.drawImage(
      img,
      (w - img.width * k) / 2,
      (h - img.height * k) / 2,
      img.width * k,
      img.height * k,
    );
  };
  function line(x, y, X, Y, color, width = 2) {
    c.strokeStyle = color;
    c.lineWidth = width;
    c.beginPath();
    c.moveTo(x, y);
    c.lineTo(X, Y);
    c.stroke();
  }
  function ring(x, y, r, col, width = 3, aspect = 1) {
    c.strokeStyle = col;
    c.lineWidth = width;
    c.beginPath();
    c.ellipse(x, y, r, r * aspect, 0, 0, tau);
    c.stroke();
  }
  function orb(x, y, r, col) {
    if (r <= 0) return;
    let glow = c.createRadialGradient(x, y, 0, x, y, r);
    glow.addColorStop(0, "#fff");
    glow.addColorStop(0.22, col);
    glow.addColorStop(1, col + "00");
    c.fillStyle = glow;
    c.fillRect(x - r, y - r, r * 2, r * 2);
  }
  function bolt(x, y, X, Y, col, width) {
    let ox = x,
      oy = y;
    for (let i = 1; i <= 9; i++) {
      let u = i / 9,
        j = i === 9 ? 0 : Math.random() - 0.5;
      let nx = x + (X - x) * u + (Y - y) * j * 0.28,
        ny = y + (Y - y) * u - (X - x) * j * 0.28;
      line(ox, oy, nx, ny, col, width);
      line(ox, oy, nx, ny, "#10091b", width * 0.48);
      ox = nx;
      oy = ny;
    }
  }
  const size = Math.min(198, w * 0.31),
    floor = 425,
    sy = floor - size * 0.5;
  const start = w * 0.23,
    end = w * 0.77,
    hand = start + size * 0.26;
  function fieldFX(t) {
    const p = clamp((t - 0.32) / 0.68);
    c.save();
    c.globalAlpha = clamp(p * 9);
    for (let i = 0; i < 84; i++) {
      let theta = i * 2.4,
        r = ((i * 0.372 + p * 1.4) % 1) ** 2;
      let x = w / 2 + Math.cos(theta) * r * w,
        y = 235 + Math.sin(theta) * r * h;
      if (realm === 12) {
        if (i < 6) {
          const angle = t * 12 + (i * tau) / 6,
            r = 100 + i * 21;
          c.save();
          c.translate(end, sy);
          c.rotate(i * 0.6 + t);
          ring(0, 0, r, accent, 2, 0.34);
          orb(Math.cos(angle) * r, Math.sin(angle) * r * 0.34, 32, accent);
          c.restore();
        }
      } else if (realm === 0)
        line(
          x,
          y,
          x + Math.cos(theta) * r * 110,
          y + Math.sin(theta) * r * 110,
          i % 3 ? "#80c4ff" : "white",
          1 + (i % 3),
        );
      else if (realm === 1 || realm === 7) {
        let u = clamp((p - 0.25 - i * 0.025) * 8);
        if (u > 0 && u < 1) {
          let v = (i % 2 ? 1 : -1) * w;
          c.globalAlpha = Math.sin(u * Math.PI);
          line(
            end - v,
            sy - 290 + (i % 5) * 32,
            end + v,
            sy + 280 - (i % 3) * 60,
            accent,
            9,
          );
          line(
            end - v,
            sy - 290 + (i % 5) * 32,
            end + v,
            sy + 280 - (i % 3) * 60,
            "white",
            2,
          );
        }
      } else if (realm === 2 || realm === 5) {
        if (i < 11)
          ring(
            (i * 127) % w,
            385 + i * 12,
            (p * 430 + i * 67) % 216,
            realm === 2 ? "#070d1b" : "#eaffff",
            6,
            0.16,
          );
      } else if (realm === 3 || realm === 6) {
        if (i < 20) {
          let angle = (i * tau) / 20 + p * 0.8,
            d = 100 + 120 * Math.cos(p * 7 + i);
          line(
            end + Math.cos(angle) * 430,
            sy + Math.sin(angle) * 430,
            end + Math.cos(angle) * d,
            sy + Math.sin(angle) * d,
            "#110b1f",
            13,
          );
          ring(end + Math.cos(angle) * d, sy + Math.sin(angle) * d, 7, accent);
        }
      } else {
        let X = (i * 117.1) % w,
          Y = h - ((i * 91 + p * 670) % h);
        if (realm === 11) ring(X, Y, 6 + (i % 7), "#ffce4e", 4, 0.7);
        else
          line(X, Y, X + 5, Y + 26, i % 2 ? "#ffae35" : "#ff5723", (i % 5) + 1);
      }
    }
    if (realm === 2 || realm === 5 || realm === 4) {
      for (let i = 0; i < 6; i++) {
        const x = end + (i - 3) * 46,
          y =
            424 -
            Math.sin(clamp((p - 0.23 - i * 0.042) * 2.9) * Math.PI) *
              (150 + i * 18);
        c.fillStyle =
          realm === 4 ? "#ff7411" : realm === 5 ? "#145674" : "#040916";
        c.beginPath();
        c.moveTo(x - 45, 440);
        c.quadraticCurveTo(x + 25, 405, x - 6, y);
        c.lineTo(x + 39, 440);
        c.fill();
        line(x - 6, y, x + 39, 440, accent, 3);
      }
    }
    c.restore();
  }
  function strike(t) {
    let f = clamp((t - 0.2) / 0.4),
      x = hand + (end - hand) * f,
      impact = clamp((t - 0.56) * 4);
    c.save();
    c.globalAlpha = clamp((1 - t) * 5);
    if (/Blue|Reversal Red/.test(label)) {
      const red = label.includes("Red");
      let a = red ? x : end - f * size * 0.52;
      for (let i = 0; i < 56; i++) {
        let angle = i * 2.4,
          d = ((i * 0.57 + (red ? t : 1 - t) * 2) % 1) * 210;
        line(
          a + Math.cos(angle) * d,
          sy + Math.sin(angle) * d,
          a + Math.cos(angle) * d * 0.7,
          sy + Math.sin(angle) * d * 0.7,
          accent,
          3,
        );
      }
      orb(a, sy, 113, accent);
      ring(a, sy, 54, "#ffffff");
    } else if (/Black Flash/.test(label)) {
      let bx = end - size * 0.2 * (1 - f);
      if (t > 0.38)
        for (let i = 0; i < 15; i++) {
          const a = i * 2.4,
            d = (70 + ((i * 79) % 208)) * clamp((t - 0.38) * 4);
          bolt(
            bx,
            sy,
            bx + Math.cos(a) * d,
            sy + Math.sin(a) * d,
            accent,
            (i % 3) + 6,
          );
        }
    } else if (/Hollow Purple/.test(label)) {
      let v = clamp(t * 2.6);
      orb(hand, sy - (1 - v) * 92, 86, "#ff1433");
      orb(hand, sy + (1 - v) * 92, 86, "#065fff");
      if (t > 0.35) {
        let px = hand + (end - hand) * clamp((t - 0.39) * 3.7);
        line(hand, sy, px, sy, "#853affab", 75);
        orb(px, sy, 144, accent);
        ring(px, sy, 71, "#f3deff", 4);
      }
    } else if (/Hairpin|Resonance/.test(label)) {
      for (let i = -1; i <= 1; i++) {
        let y = sy + i * 55 * (1 - f * 0.68);
        line(x - 50, y - i * 13, x, y, "#e4edff", 5);
        line(x - 50, y - i * 13 - 9, x - 50, y - i * 13 + 9, "#bbc3d4", 6);
      }
      if (t > 0.5) {
        ring(end, sy, 58, accent);
        for (let i = 0; i < 8; i++)
          bolt(
            end,
            sy,
            end + Math.cos(i) * 122,
            sy + Math.sin(i) * 130,
            accent,
            5,
          );
      }
    } else if (/Divine Dogs|Moon Dregs|Death Swarm/.test(label)) {
      for (let i = 0; i < 2; i++) {
        c.save();
        c.translate(x - 54 * i, sy + 30 + i * 34 - 64 * Math.sin(f * Math.PI));
        c.fillStyle = i ? "#111423" : "#e7ecff";
        c.beginPath();
        c.moveTo(-135, 47);
        for (let [u, v] of [
          [-58, -20],
          [-48, -12],
          [-46, -55],
          [-18, -23],
          [7, -12],
          [32, -9],
          [21, 7],
          [6, 9],
          [25, 19],
          [-4, 24],
          [-23, 16],
          [-78, 47],
        ])
          c.lineTo(u, v);
        c.closePath();
        c.fill();
        line(-23, -11, -9, -7, "#ff2544", 4);
        c.restore();
      }
    } else if (/Blood|Ratio|Granite|Cannon|Revolver|Bullet|Jacob/.test(label)) {
      let vertical = label.includes("Jacob");
      let ox = vertical ? end : hand,
        oy = vertical ? 0 : sy;
      line(ox, oy, vertical ? end : x, sy, accent, vertical ? 68 : 14);
      line(ox, oy, vertical ? end : x, sy, "#fff", 3);
      if (label.includes("Ratio"))
        for (let i = 0; i <= 10; i++)
          line(
            hand + (i * (end - hand)) / 10,
            sy - 15,
            hand + (i * (end - hand)) / 10,
            sy + 15,
            i === 7 ? "red" : "white",
            3,
          );
    } else if (fx === "cut" || /Slash|Sword|Katana|Blade/.test(label)) {
      for (let i = 0; i < 3; i++) {
        let q = clamp((t - 0.18 - i * 0.08) * 4);
        line(
          end - 140,
          sy - 130 + i * 50,
          end - 140 + q * 300,
          sy - 130 + i * 50 + q * 170,
          accent,
          8,
        );
        line(
          end - 140,
          sy - 130 + i * 50,
          end - 140 + q * 300,
          sy - 130 + i * 50 + q * 170,
          "#ffffff",
          2,
        );
      }
    } else if (/Lightning|Electrified|Guitar/.test(label)) {
      for (let i = 0; i < 5; i++)
        bolt(hand, sy, end, sy + (i - 2) * 38, accent, 7);
    } else if (/Frost|Icefall/.test(label)) {
      for (let i = 0; i < 10; i++) {
        let x = end - 105 + i * 23;
        c.fillStyle = i % 2 ? "#95dbff" : "#e5fbff";
        c.beginPath();
        c.moveTo(x, 430);
        c.lineTo(x + 28, 430 - f * (100 + ((i * 139) % 182)));
        c.lineTo(x + 43, 430);
        c.fill();
      }
    } else if (
      ["bind", "block", "guard", "boost", "swap", "cancel"].includes(fx)
    ) {
      for (let i = 0; i < 6; i++)
        ring(
          fx === "block" ? hand : x,
          sy,
          (i * 27 + t * 144) % 139,
          accent,
          4,
          0.85,
        );
    } else if (slot >= 0) {
      orb(x, sy, 60 + slot * 26, accent);
      for (let i = 0; i < 7; i++)
        line(
          x,
          sy,
          x - f * (90 + i * 11),
          sy + Math.sin(i + t * 12) * 23,
          accent + "99",
          4,
        );
    }
    if (t > 0.54) {
      c.globalAlpha = 1 - impact;
      for (let i = 0; i < 23; i++) {
        let a = i * 2.4,
          r = impact * (80 + ((i * 53) % 121));
        line(
          end + Math.cos(a) * r * 0.48,
          sy + Math.sin(a) * r * 0.48,
          end + Math.cos(a) * r,
          sy + Math.sin(a) * r,
          i % 3 ? accent : "#ffffff",
          4,
        );
      }
      orb(end, sy, 54 + impact * 61, accent);
    }
    c.restore();
  }
  function render(t) {
    c.fillStyle = "#060718";
    c.fillRect(0, 0, w, h);
    c.save();
    const hit = domain ? 0.72 : 0.58;
    let recoil = Math.sin(clamp((t - hit) * 4) * Math.PI);
    let expand = domain ? clamp((t - 0.16) * 4) : 0;
    cover(bg);
    c.fillStyle = "rgba(5,6,22," + (domain ? 0.55 : 0.18) + ")";
    c.fillRect(0, 0, w, h);
    if (expand) {
      c.save();
      c.beginPath();
      c.arc(w / 2, h * 0.5, expand * Math.hypot(w, h) * 0.53, 0, tau);
      c.clip();
      cover(alt, 1.15 - 0.15 * t);
      if (realm === 12) {
        c.fillStyle = "#19092fbc";
        c.fillRect(0, 0, w, h);
      }
      c.restore();
      if (expand < 1)
        ring(w / 2, h * 0.5, expand * Math.hypot(w, h) * 0.53, accent, 6);
    }
    if (enemy) {
      c.translate(w, 0);
      c.scale(-1, 1);
    }
    if (domain) fieldFX(t);
    let melee =
      slot < 0 ||
      /Black Flash|Divergent|Strike|Blade|Sword|Katana|Drumming/.test(label);
    let travel = melee ? clamp((t - 0.15) * 3.1) * clamp((0.95 - t) * 4) : 0;
    let px =
      start +
      travel * (end - start - size * 0.7) -
      Math.sin(clamp(t * 5) * Math.PI) * size * 0.1;
    let pose =
      t < 0.15
        ? "side"
        : travel > 0 && travel < 0.91
          ? "walk"
          : t > 0.89
            ? "side"
            : domain || (!melee && t < 0.45)
              ? "cast"
              : "attack";
    actor(
      c,
      target,
      end +
        recoil * 30 -
        (/Blue/.test(label) ? Math.sin(t * Math.PI) * size * 0.45 : 0),
      floor - recoil * 28,
      size,
      -1,
      "side",
    );
    if (domain) orb(start, sy, 130, accent);
    actor(
      c,
      id,
      px,
      floor - Math.sin(travel * Math.PI) * 20,
      size,
      1,
      pose,
      pose === "walk" ? Math.sin(t * 34) : 0,
    );
    if (!domain) strike(t);
    c.restore();
  }
  return new Promise((resolve) => {
    let frame, started;
    finishShot = () => {
      cancelAnimationFrame(frame);
      box.remove();
      ui.inert = false;
      playing = false;
      ui.classList.remove("performing");
      finishShot = null;
      resolve();
    };
    function tick(now) {
      started ??= now;
      let t = (now - started) / duration;
      if (t >= 1) return finishShot();
      try {
        render(lowMotion.matches ? 0.64 : t);
      } catch (err) {
        console.error(err);
        return finishShot();
      }
      frame = requestAnimationFrame(tick);
    }
    const ready = () => {
      if (box.isConnected) frame = requestAnimationFrame(tick);
    };
    Promise.race([
      Promise.allSettled(
        [bg, alt, poses, sheet, strikes]
          .filter(Boolean)
          .map((img) => img.decode()),
      ),
      new Promise((r) => setTimeout(r, 1800)),
    ]).then(ready);
  });
}

// One canvas stays mounted from the opening stance through the final counterattack.
function stageSize(canvas) {
  const ratio = canvas.clientWidth / canvas.clientHeight;
  const w = Math.round(540 * ratio),
    h = 540;
  if (canvas.width !== w) canvas.width = w;
  if (canvas.height !== h) canvas.height = h;
  return { w, h };
}
function drawArena() {
  const canvas = $("stage");
  if (!canvas || !g?.battle || playing) return;
  const b = g.battle,
    { w, h } = stageSize(canvas),
    ctx = canvas.getContext("2d"),
    bg = scene(stage());
  ctx.fillStyle = "#0c0e22";
  ctx.fillRect(0, 0, w, h);
  if (bg.naturalWidth) {
    const k = Math.max(w / bg.width, h / bg.height);
    ctx.drawImage(
      bg,
      (w - bg.width * k) / 2,
      (h - bg.height * k) / 2,
      bg.width * k,
      bg.height * k,
    );
  } else if (!bg.complete)
    bg.addEventListener("load", drawArena, { once: true });
  ctx.fillStyle = "rgba(5,6,22,.18)";
  ctx.fillRect(0, 0, w, h);
  const size = Math.min(198, w * 0.31);
  if (b.pair) {
    if (g.team[1]?.hp)
      actor(ctx, g.team[1].id, w * 0.1, 382, size * 0.72, 1, "side");
    if (b.foes[1])
      actor(ctx, b.foes[1].id, w * 0.9, 382, size * 0.72, -1, "side");
  }
  actor(ctx, g.team[0].id, w * 0.23, 425, size, 1, "side");
  actor(ctx, b.foes[0].id, w * 0.77, 425, size, -1, "side");
  for (const img of [sheet, poses])
    if (!img.complete) img.addEventListener("load", drawArena, { once: true });
}
