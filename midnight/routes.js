// A route occupies the stretch east of g.zone. Its far end leads to zone + 1.
const trails = [
  [
    "Sakura Pass",
    0,
    36,
    "Maki left me two messages at exactly midnight. One says to run. The other says to follow the blood on her weapon.",
  ],
  [
    "Maple Steps",
    1,
    13,
    "I heard Todo clap in the exchange hall. Then I heard it again from under my feet. There’s no basement.",
  ],
  [
    "Firefly Hollow",
    2,
    16,
    "Each lantern has a ticket number. The last one was torn off and carried toward the bridge.",
  ],
  [
    "Lantern Street",
    4,
    38,
    "A man in a white robe bought every ticket in the mall. He kept asking for his brothers.",
  ],
  [
    "Cedar Ravine",
    1,
    47,
    "I heard a child calling from under the roots. Her phone is still ringing.",
  ],
  [
    "Sunset Wharf",
    5,
    42,
    "The tide came in through the carriage windows. Follow the wet footprints to the terminal.",
  ],
  [
    "Midnight Arcade",
    4,
    37,
    "A little girl gave me this drawing. The clock in it runs backwards.",
  ],
  [
    "Service Line",
    6,
    40,
    "Someone is reading passenger names over the loudspeakers downstairs. Don’t answer if you hear yours.",
  ],
  [
    "Moonlit Grove",
    2,
    18,
    "A Zenin seal was pressed into the back of this ticket. The family archive should have the original.",
  ],
  [
    "Old Station",
    6,
    56,
    "The judge asked for two copies of your statement, each signed by a different you.",
  ],
  [
    "Breakwater",
    5,
    41,
    "That station clock has no power. See the lightning on the other shore? That’s our best chance.",
  ],
  [
    "Petal Crossing",
    0,
    46,
    "There’s a second trail in the petals. Whoever made it left no trace of cursed energy.",
  ],
  [
    "Snowbound Stair",
    3,
    43,
    "Gojo got this ticket through the door. The ice is spreading up my sleeve. Take it.",
  ],
  [
    "Frostfall Road",
    3,
    5,
    "That voice sounds like Geto, but the birds don’t react when he speaks.",
  ],
  [
    "Cinder Approach",
    7,
    9,
    "The wires under these stones run back to the driver’s cabin. Cut them before the train moves.",
  ],
  [
    "Ashen Causeway",
    7,
    7,
    "I can hold the last door for you. Sukuna is on the other side. Bring everyone back.",
  ],
];
const paths = [];
function routeImage() {
  const i = trails[g.zone][1];
  return (paths[i] ??= asset("fx/path" + i + ".webp"));
}
function place() {
  return g.cave ? "Sealed tunnel" : g.route ? trails[g.zone][0] : towns[g.zone];
}
function worldSize() {
  return g.route ? [56, 32] : [30, 18];
}
function mirror() {
  return trails.findIndex((row) => row[1] === trails[g.zone][1]) !== g.zone;
}
function branch(north, y) {
  const type = trails[g.zone][1];
  // Trace the bends in each illustrated path.
  const center =
    type <= 3
      ? north
        ? 29 + Math.max(0, 10 - y) * 0.5
        : 23 - Math.min(4, Math.max(0, y - 20) * 0.85)
      : type === 4
        ? 29
        : type === 5
          ? north
            ? 28 + Math.max(0, 11 - y) * 0.45
            : 28 - Math.max(0, y - 20) * 0.45
          : type === 6
            ? north
              ? 28 + Math.max(0, 10 - y) * 0.5
              : 28 - Math.max(0, y - 22) * 0.5
            : north
              ? 28 + Math.max(0, 11 - y) * 0.7
              : 27;
  return mirror() ? 55 - Math.round(center) : Math.round(center);
}
function witnessNorth() {
  return [0, 2, 3, 6, 8, 11, 13, 15].includes(g.zone);
}
function point(witness) {
  const north = witness === witnessNorth(),
    y = north ? 6 : 25;
  return [branch(north, y), y];
}
function trailTile(x, y) {
  if (x < 0 || x > 55 || y < 0 || y > 31) return "tree";
  if (y >= 14 && y <= 17) return "road";
  if (y < 4 || y > 27) return "tree";
  const north = y < 14,
    center = branch(north, y);
  if (y === (north ? 6 : 25) && x === center)
    return north === witnessNorth() ? "witness" : "cache";
  const radius = (north ? y <= 7 : y >= 24) ? 2 : 1;
  return Math.abs(x - center) <= radius ? "field" : "tree";
}
function routeDone() {
  return g.zone < g.cleared || g.leads.includes(g.zone);
}
function questionWitness() {
  if (!g.route || nearby() !== "witness") return;
  const [location, , id, line] = trails[g.zone];
  if (!g.leads.includes(g.zone)) g.leads.push(g.zone);
  save();
  popup(
    names[id] + " · " + location,
    pic(id) +
      "“" +
      line +
      "”<br><br><b>Return to the main road and walk east to " +
      towns[g.zone + 1] +
      ".</b>",
    btn("Keep walking", "field()", "gold"),
  );
}
function openCache() {
  if (!g.route || nearby() !== "cache") return;
  if (g.caches.includes(g.zone))
    return notice("Empty case", "You already collected the supplies here.");
  g.caches.push(g.zone);
  g.contacts += 2;
  for (const m of g.team) {
    if (m.hp) {
      m.lv = Math.min(100, m.lv + 1);
      heal(m);
    }
  }
  save();
  notice(
    "Field manual · " + place(),
    "Your active fighters recover and gain a level, up to level 100. You also found two binding vows.",
  );
}
function drawTrail(c) {
  const img = routeImage();
  c.fillStyle = "#151833";
  c.fillRect(0, 0, 896, 512);
  c.save();
  if (mirror()) {
    c.translate(896, 0);
    c.scale(-1, 1);
  }
  if (img.naturalWidth) c.drawImage(img, 0, 0, 896, 512);
  c.restore();
  if (night()) {
    c.fillStyle = "#0d0e4266";
    c.fillRect(0, 0, 896, 512);
  }
  for (const witness of [true, false]) {
    const [x, y] = point(witness),
      px = x * 16 + 8,
      py = y * 16 + 14;
    const north = y < 14,
      sx = branch(north, north ? 12 : 19) * 16 + 8,
      sy = north ? 205 : 311;
    c.fillStyle = "#10132cee";
    c.fillRect(sx - 42, sy - 11, 84, 15);
    c.textAlign = "center";
    c.font = "12px Jersey";
    c.fillStyle = witness ? "#ffe28c" : "#83f7eb";
    c.fillText(
      (north ? "↑ " : "↓ ") +
        (witness
          ? names[trails[g.zone][2]]
          : g.caches.includes(g.zone)
            ? "Empty case"
            : "Supplies"),
      sx,
      sy,
    );
    if (witness) actor(c, trails[g.zone][2], px, py, 39);
    else {
      c.fillStyle = "#22192f";
      c.fillRect(px - 12, py - 17, 24, 17);
      c.fillStyle = g.caches.includes(g.zone) ? "#62516c" : "#36c6bc";
      c.fillRect(px - 10, py - 15, 20, 12);
      c.fillStyle = "#251830";
      c.fillRect(px - 10, py - 10, 20, 2);
      c.fillStyle = "#ffd866";
      c.fillRect(px - 2, py - 11, 4, 5);
    }
  }
}
function atlas() {
  show(
    "<h2>Rail corridor</h2><p>Walk east to advance or west to retrace your steps. Follow the gold diamonds to your next contact.</p>" +
      btn("Return to field", "field()", "gold") +
      '<div class="itinerary">' +
      towns
        .map(
          (t, i) =>
            '<div class="' +
            (i === g.zone && !g.route ? "here" : "") +
            '">' +
            (i === g.zone && !g.route
              ? "◆ You · "
              : i <= g.cleared
                ? "✓ "
                : "") +
            t +
            "</div>" +
            (trails[i]
              ? '<small class="' +
                (i === g.zone && g.route ? "here" : "") +
                '">' +
                (i === g.zone && g.route ? "◆ You · " : "") +
                trails[i][0] +
                (g.leads.includes(i) ? " · Interviewed" : "") +
                (g.caches.includes(i) ? " · Supplies found" : "") +
                "</small>"
              : ""),
        )
        .join("") +
      "</div>",
  );
  ui.querySelector(".here")?.scrollIntoView({ block: "nearest" });
}
let dots = [];
function planTrail() {
  dots = [];
  const q = objective();
  if (!q.point) return;
  const [tx, ty] = q.point;
  const queue = [{ x: g.x, y: g.y }],
    seen = new Set([g.y * 60 + g.x]);
  for (let i = 0; i < queue.length; i++) {
    const p = queue[i];
    if (Math.abs(p.x - tx) + Math.abs(p.y - ty) <= (q.east ? 0 : 1)) {
      for (let a = p; a.prev; a = a.prev)
        dots.push([a.x * 16 + 8, a.y * 16 + 10]);
      return;
    }
    for (let [dx, dy] of [
      [1, 0],
      [0, -1],
      [0, 1],
      [-1, 0],
    ]) {
      const x = p.x + dx,
        y = p.y + dy,
        k = y * 60 + x;
      if (
        seen.has(k) ||
        !["road", "field", "grass", "star", "hole"].includes(tile(x, y))
      )
        continue;
      seen.add(k);
      queue.push({ x, y, prev: p });
    }
  }
}
function trailDots(c) {
  for (let [x, y] of dots) {
    c.fillStyle = "#321a11b5";
    c.fillRect(x - 2, y - 2, 4, 4);
    c.fillStyle = "#ffdf73";
    c.fillRect(x - 1, y - 1, 2, 2);
  }
}
function routeMarker(c, now, w, h, x, y) {
  let q = objective();
  if (!q.point) return;
  const [cols, rows] = worldSize();
  const left = Math.max(0, Math.min(cols * 16 - w, x - w / 2)),
    top = Math.max(0, Math.min(rows * 16 - h, y - h / 2));
  let tx = q.point[0] * 16 + 8,
    ty = q.point[1] * 16 + (q.east ? 8 : -33);
  if (!g.cave && !g.route && q.point[1] === 6) ty = 81;
  if (g.cave) ty = 215;
  let mx = Math.max(left + 12, Math.min(tx, left + w - 12)),
    my = Math.max(
      top + (w < 280 && g.y > 10 ? Math.min(80, h * 0.3) : 18),
      Math.min(ty, top + h - (w < 280 ? 58 : 20)),
    );
  c.save();
  c.translate(mx, my + (lowMotion.matches ? 0 : Math.sin(now / 230) * 1.8));
  c.fillStyle = "#ffdb65";
  c.strokeStyle = "#231324";
  c.lineWidth = 1.6;
  c.beginPath();
  c.moveTo(0, -10);
  c.lineTo(8, 0);
  c.lineTo(0, 10);
  c.lineTo(-8, 0);
  c.closePath();
  c.fill();
  c.stroke();
  c.fillStyle = "#211529";
  c.font = "16px Jersey";
  c.textAlign = "center";
  c.fillText(
    q.east || tx > mx
      ? "›"
      : tx < mx
        ? "‹"
        : ty < my
          ? "↑"
          : ty > my
            ? "↓"
            : "!",
    0,
    4,
  );
  c.restore();
}

// The field controls are redrawn on every step. Keep a held direction on
// the document until release, including when the original button is gone.
let heldDirection;
function releaseDirection() {
  clearTimeout(heldDirection);
  heldDirection = null;
}
document.addEventListener("pointerdown", (event) => {
  const arrow = event.target.closest(".pad:not(.action) button");
  if (!arrow || event.button !== 0) return;
  const dir = { "↑": [0, -1], "↓": [0, 1], "←": [-1, 0], "→": [1, 0] }[
    arrow.textContent
  ];
  if (!dir) return;
  releaseDirection();
  event.preventDefault();
  const repeat = () => {
    if (ui.className !== "field") return releaseDirection();
    move(...dir);
    heldDirection = setTimeout(repeat, 155 / speed);
  };
  repeat();
});
for (const type of ["pointercancel", "pointerup", "blur"])
  window.addEventListener(type, releaseDirection);
