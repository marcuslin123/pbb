const $ = (id) => document.getElementById(id),
  ui = $("ui"),
  map = $("map");
const icons = {
  play: "M4 2v16l13-8z",
  load: "M1 4h7v2h10v2H5L2 17H1zM6 9h14l-3 8H4z",
  gear: "M8 1h4v3l2 1 2-2 2 3-2 2v1h3v4h-3l-1 1 2 2-3 2-2-2v3H8v-3l-2 2-3-2 2-2-1-1H1V9h3V8L2 6l2-3 2 2 2-1zM7 8v5h6V8z",
  full: "M2 2h6v2H4v4H2zm10 0h6v6h-2V4h-4zM2 12h2v4h4v2H2zm14 0h2v6h-6v-2h4z",
};
function icon(k) {
  return (
    '<svg viewBox="0 0 20 20" aria-hidden="true"><path fill-rule="evenodd" d="' +
    icons[k] +
    '"/></svg>'
  );
}
function btn(label, fn, cls = "") {
  return (
    '<button class="' + cls + '" onclick="' + fn + '">' + label + "</button>"
  );
}
function show(html, mode = "modal") {
  if (mode !== "field") stopWalk();
  ui.className = mode;
  delete ui.dataset.area;
  ui.innerHTML = mode === "modal" ? "<section>" + html + "</section>" : html;
}
function pic(id) {
  if (id >= 72)
    return (
      '<span class="sprite curse" style="background-position:' +
      ((id - 72) % 3) * 50 +
      "% " +
      Math.floor((id - 72) / 3) * 100 +
      '%"></span>'
    );
  return (
    '<span aria-hidden="true" class="sprite" style="background-position:' +
    ((id % 8) * 100) / 7 +
    "% " +
    (Math.floor(id / 8) * 100) / 8 +
    '%"></span>'
  );
}
function popup(title, msg, buttons) {
  show(
    "<h2>" +
      title +
      "</h2><p>" +
      msg +
      "</p><div class=row>" +
      buttons +
      "</div>",
  );
}
const levels = ["Story", "Classic", "Expert", "Hardcore"];
const key = "pbb.exchange.1";
let unsafe = false,
  speed = 1;
function read(k = key) {
  try {
    let s = JSON.parse(localStorage.getItem(k));
    if (valid(s)) return s;
  } catch {}
}
function save() {
  try {
    if (!valid(g)) throw Error();
    if (localStorage.getItem(key) === JSON.stringify(g)) {
      unsafe = false;
      return;
    }
    if (read()) localStorage.setItem(key + ".bak", localStorage.getItem(key));
    localStorage.setItem(key, JSON.stringify(g));
    unsafe = false;
  } catch {
    unsafe = true;
  }
}
function titleScreen() {
  g = null;
  map.hidden = true;
  for (let id of ["brand", "tools", "glow"]) $(id).hidden = false;
  $("tools").innerHTML =
    '<button aria-label="Fullscreen" onclick="fullscreen()">' +
    icon("full") +
    "</button>";
  $("glow").innerHTML = Array.from(
    { length: 27 },
    () =>
      '<i style="left:' +
      Math.random() * 99 +
      "%;top:" +
      (57 + Math.random() * 43) +
      "%;animation-delay:-" +
      Math.random() * 6 +
      's"></i>',
  ).join("");
  let existing = read() || read(key + ".bak");
  show(
    "<div class=home>" +
      btn(
        icon("play") + (existing ? "Continue" : "New Game"),
        existing ? "resume()" : "setup()",
        "gold",
      ) +
      btn(icon("load") + "Load Save", "saves()") +
      btn(icon("gear") + "Settings", "settings()") +
      '<a href="midnight/index.html">Midnight Veil · Old saves ↗</a><a href="duskbound/">Duskbound ↗</a>' +
      "</div>",
    "title",
  );
}
function fullscreen() {
  if (document.fullscreenElement) document.exitFullscreen();
  else document.documentElement.requestFullscreen?.();
}
function settings() {
  popup(
    "Settings",
    "Walking speed · " + (speed === 1 ? "Normal" : "Fast"),
    btn("Effects · " + modeName(), "cycleEffects();settings()") +
      btn("Change speed", "speed=3-speed;settings()") +
      btn("Fullscreen", "fullscreen()") +
      btn("Back", "titleScreen()", "gold"),
  );
}
function saves() {
  let s = read(),
    b = read(key + ".bak");
  popup(
    "Save files",
    s
      ? names[s.team[0].id] +
          " · " +
          s.wins.length +
          " cleared · " +
          levels[s.mode]
      : "No current save in this browser.",
    (s ? btn("Continue", "resume()") + btn("Export", "download()") : "") +
      (b ? btn("Previous autosave", "restore()") : "") +
      btn("Import file", "$('file').click()") +
      btn("New game", "setup()") +
      btn("Back", "titleScreen()"),
  );
}
function restore(s = read(key + ".bak")) {
  if (!s || !valid(s)) return alert("Invalid save file.");
  if (
    read() &&
    !confirm(
      "Replace the current save? Export it first if you want to keep it.",
    )
  )
    return;
  g = s;
  save();
  resume(s);
}
$("file").onchange = async (e) => {
  try {
    restore(JSON.parse(await e.target.files[0].text()));
  } catch {
    alert("Cannot open this save.");
  } finally {
    e.target.value = "";
  }
};
function download() {
  let a = document.createElement("a");
  a.href = URL.createObjectURL(
    new Blob([JSON.stringify(g || read())], { type: "application/json" }),
  );
  a.download = "Exchange-" + Date.now() + ".json";
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 5000);
}
function setup() {
  if (
    read() &&
    !confirm(
      "Starting over will replace your save once you choose a sorcerer. Continue?",
    )
  )
    return;
  popup(
    "Choose difficulty",
    "Story gives you gentler battles. Expert raises enemy strength. Hardcore adds a full restart on defeat.",
    levels
      .map((x, i) => btn(x, "intro(" + i + ")", i === 1 ? "gold" : ""))
      .join("") + btn("Back", "titleScreen()"),
  );
}
function intro(mode) {
  popup(
    "Tokyo × Kyoto",
    pic(71) +
      "<br>“Welcome to the Exchange Event. First-years can enter the singles bracket this year. Meet me in the courtyard for your draw.”<br><small> Satoru Gojo </small>",
    btn("Enter the games", "choose(" + mode + ")", "gold"),
  );
}
function choose(mode) {
  popup(
    "Choose your first-year",
    "Yuji hits twice. Megumi summons allies. Nobara builds a lethal combo.",
    [0, 1, 2]
      .map((id) =>
        btn(
          pic(id) + names[id] + "<small>" + profiles[id][0][0] + "</small>",
          "start(" + mode + "," + id + ")",
          "pick",
        ),
      )
      .join(""),
  );
}
const roll = (n) => Math.floor(Math.random() * n);
function valid(s) {
  let num = (v, n = 99999) => Number.isInteger(v) && v >= 0 && v <= n;
  let list = (arr, n, max) =>
    Array.isArray(arr) &&
    arr.length <= n &&
    arr.every((v) => num(v, max)) &&
    new Set(arr).size === arr.length;
  let b = s?.battle,
    m = s?.team?.[0],
    e = b?.foes?.[0];
  return (
    s?.version === 3 &&
    validHunt(s.hunt, num) &&
    num(s.mode, 3) &&
    num(s.x, 1254) &&
    num(s.y, 1254) &&
    (s.room
      ? num(s.room, 7) && roomFloor(s.room, s.x, s.y)
      : walkable[indexAt(s.x, s.y)] || oldGround[indexAt(s.x, s.y)]) &&
    (!s.notes || list(s.notes, 7, 6)) &&
    (!s.secrets || list(s.secrets, 3, 2)) &&
    (s.partner == null || num(s.partner, 2)) &&
    (!s.bonds ||
      (Array.isArray(s.bonds) &&
        s.bonds.length === 3 &&
        s.bonds.every((v) => num(v, 5)))) &&
    (!b?.pair ||
      (num(b.leader, 2) &&
        s.team.some((t) => t.id === b.leader) &&
        num(s.team[1]?.id, 2) &&
        num(s.team[1].lv, 100) &&
        num(s.team[1].hp) &&
        b.foes.every(
          (f) =>
            fighters.includes(f.id) &&
            num(f.lv, 100) &&
            num(f.cap, 1000000) &&
            num(f.hp),
        ))) &&
    num(s.steps, 1e9) &&
    [0, 1, 2].includes(s.ending || 0) &&
    num(m?.id, 2) &&
    num(m.lv, 100) &&
    num(m.hp) &&
    m.cap == null &&
    list(s.wins, 10, 10) &&
    list(s.found, 3, 2) &&
    num(s.training, 3) &&
    num(s.streak) &&
    num(s.best) &&
    s.draw?.length === 11 &&
    s.draw.every((v) => fighters.includes(v)) &&
    s.rivals?.length === 3 &&
    s.rivals.every((v) => fighters.includes(v)) &&
    fighters.includes(s.champion) &&
    (!b ||
      (fighters.includes(e?.id) &&
        num(e.hp) &&
        num(e.cap, 1000000) &&
        num(e.lv, 100) &&
        num(b.turn) &&
        num(b.energy, 6) &&
        num(b.intent, 3) &&
        num(b.lock, 1) &&
        num(b.kit, 1) &&
        num(b.echo, 3) &&
        num(b.last, 5) &&
        num(b.prior, 5) &&
        num(b.power, 999) &&
        typeof b.msg === "string" &&
        !/[<>]/.test(b.msg)))
  );
}
function start(mode, id) {
  let a = shuffle(seconds),
    b = shuffle(thirds);
  g = {
    version: 3,
    mode,
    x: 615,
    y: 600,
    steps: 0,
    wins: [],
    found: [],
    training: 0,
    streak: 0,
    best: 0,
    team: [{ id, lv: 5, hp: 60 }],
    draw: [71, ...a.slice(0, 4), ...b.slice(0, 4), 26, 71],
    rivals: a.slice(4),
    champion: b[4],
  };
  resume(g);
}
function resume(s = read() || read(key + ".bak")) {
  step = null;
  g = s;
  initLife();
  initHunt();
  for (let id of ["brand", "tools", "glow"]) $(id).hidden = true;
  map.hidden = false;
  draw();
  if (g.battle) fight();
  else if (g.hunt.sighting) sighting();
  else field();
}
function field() {
  delete g.hunt.sighting;
  save();
  let p = target(),
    n = nearby();
  path = g.room ? [] : directions(p);
  draw();
  let action = n
    ? n.main
      ? "Meet " + names[n.id]
      : n.k != null && n.label
        ? "Enter " + n.label
        : n.type
    : "Map";
  show(
    "<div class=tag>" +
      place() +
      "<br><small>" +
      (unsafe
        ? "Save failed · Export now"
        : timeText() + " · Lv " + g.team[0].lv) +
      "</small></div>" +
      '<div class="tag right fieldtools">' +
      btn("Quests", "questLog()", "next") +
      btn("Menu", "menu()") +
      "</div>" +
      "<div class=quest><div><small>" +
      (g.hunt.track >= 0
        ? jobs[g.hunt.track].title
        : g.room
          ? "Explore · " + place()
          : p.main
            ? chapters[phase()]
            : "Optional · Walking route") +
      "</small>" +
      (g.hunt.track >= 0
        ? objectiveText(g.hunt.track)
        : g.room
          ? "Exit through the south doorway"
          : p.label + " · " + (p.main ? names[p.id] : p.type)) +
      "</div>" +
      btn("Map", "journal()", "next") +
      "</div><div class=hint>" +
      (n
        ? btn("E · " + action, "act()", "gold")
        : "WASD / Arrows　Move　　 E　Interact　　 M　Map") +
      "</div><div class=pad><span></span>" +
      btn("↑", "if(!event.detail)move(0,-1)") +
      "<span></span>" +
      btn("←", "if(!event.detail)move(-1,0)") +
      btn("↓", "if(!event.detail)move(0,1)") +
      btn("→", "if(!event.detail)move(1,0)") +
      '</div><div class="pad action">' +
      btn(action, "act()", "gold") +
      "</div>",
    "field",
  );
  if (g.room) ui.dataset.room = "yes";
  else delete ui.dataset.room;
}
function move(dx, dy) {
  if (ui.className !== "field") return;
  dx *= cell;
  dy *= cell;
  let offsets = g.room || (dx && dy) ? [0] : [0, 5, -5];
  let offset = offsets.find((d) =>
    g.room
      ? roomFloor(g.room, g.x + dx, g.y + dy)
      : walkable[indexAt(g.x + dx + (dy ? d : 0), g.y + dy + (dx ? d : 0))],
  );
  if (offset == null && dx && dy) {
    if (
      g.room
        ? roomFloor(g.room, g.x + dx, g.y)
        : walkable[indexAt(g.x + dx, g.y)]
    )
      return move(dx / cell, 0);
    return move(0, dy / cell);
  }
  if (offset == null) return;
  if (dx && dy) {
    facing = Math.sign(dx);
  } else if (dx) {
    facing = Math.sign(dx);
    dy = offset;
  } else dx = offset;
  if (dy < 0 && Math.abs(dx) < Math.abs(dy)) facing = 0;
  else if (!facing) facing = 1;
  g.x += dx;
  g.y += dy;
  g.steps++;
  if (g.room && g.y >= 360 && dy > 0) return cross();
  if (!g.room && dy < 0) {
    let door = [...entry(), ...traces().filter((p) => p.k === 6)].find(
      (p) => Math.abs(p.x - g.x) <= 10 && p.y === g.y,
    );
    if (door) return cross(door.k);
  }
  if (tryEncounter()) return;
  walkStep(dx, dy);
  field();
}
let heldKey, timer;
const heldKeys = new Map();
function stopWalk() {
  clearTimeout(timer);
  heldKey = null;
  heldKeys.clear();
}
window.addEventListener("blur", stopWalk);
document.addEventListener("keyup", (e) => {
  heldKeys.delete(e.key.toLowerCase());
  if (!heldKeys.size) stopWalk();
});
document.addEventListener("keydown", (e) => {
  let k = e.key.toLowerCase();
  if (playing) {
    e.preventDefault();
    if (["escape", " ", "enter"].includes(k) && !e.repeat) skipFX();
    return;
  }
  if (ui.className !== "field") {
    if (k === "escape" && g && !g.battle) field();
    else if (k === "escape" && !g) titleScreen();
    else if (
      k === "enter" &&
      document.activeElement.tagName !== "BUTTON" &&
      !e.repeat
    )
      ui.querySelector(".gold")?.click();
    return;
  }
  let dir = {
    arrowup: [0, -1],
    w: [0, -1],
    arrowdown: [0, 1],
    s: [0, 1],
    arrowleft: [-1, 0],
    a: [-1, 0],
    arrowright: [1, 0],
    d: [1, 0],
  }[k];
  if (dir) {
    e.preventDefault();
    if (e.repeat) return;
    heldKeys.set(k, dir);
    clearTimeout(timer);
    heldKey = k;
    function walk() {
      if (ui.className !== "field") return stopWalk();
      let dx = 0,
        dy = 0;
      for (let [a, b] of heldKeys.values()) {
        dx += a;
        dy += b;
      }
      if (dx || dy) move(Math.sign(dx), Math.sign(dy));
      if (heldKey) timer = setTimeout(walk, (dx && dy ? 120 : 85) / speed);
    }
    walk();
  }
  if (!e.repeat && ["e", " ", "enter"].includes(k)) {
    e.preventDefault();
    act();
  }
  if (k === "escape") menu();
  if (k === "m") journal();
  if (k === "q") questLog();
  if (k === "f") fieldNotes();
});
window.onresize = () => {
  if (g?.battle) drawArena();
  else if (g) draw();
};
titleScreen();
requestAnimationFrame(ambient);
function fighterBar(m) {
  const status = ["delayed", "mark", "mute", "summon", "dot"]
    .map((k, i) =>
      m[k] ? ["Delayed", "Marked", "Sealed", "Summon", "Poison"][i] : "",
    )
    .filter(Boolean)
    .join(" · ");
  return (
    '<div class="fighter"><strong>' +
    names[m.id] +
    "</strong> <small>Lv " +
    m.lv +
    '</small><div class="health"><i style="width:' +
    (100 * m.hp) / max(m) +
    '%"></i></div><small>' +
    m.hp +
    " / " +
    max(m) +
    " HP " +
    status +
    "</small></div>"
  );
}
function max(m) {
  return (
    m.cap ??
    60 +
      (m.lv - 5) * 3 +
      g.found.length * 3 +
      g.training * 2 +
      g.secrets.length * 2 +
      g.bonds[m.id] * 3 +
      Math.min(10, Math.floor(g.hunt.points / 4)) +
      (done(5) ? 5 : 0) +
      (g.hunt.choice === 1 ? 6 : 0)
  );
}
function battle(pair = false, wild = null) {
  let p = wild ? { id: wild } : nearby();
  if (!p) return;
  let a = g.team[0],
    id =
      p.j === 4
        ? g.champion
        : g.room === 7
          ? 27
          : g.room
            ? shuffle(seconds)[0]
            : p.id,
    lv =
      p.j === 4
        ? a.lv + g.streak
        : p.main
          ? a.lv + (phase() > 4 ? 2 : 1)
          : a.lv;
  a.hp = max(a);
  let cap = 72 + (lv - 5) * 7 + (p.i === 9 ? 15 : 0);
  if (wild)
    cap = Math.round(cap * (wild < 72 ? 1.28 : wild === 77 ? 1.12 : 0.76));
  g.battle = {
    wild: !!wild,
    foes: [{ id, lv, cap, hp: cap }],
    i: p.i,
    j: p.j,
    turn: 0,
    energy: (bells() ? 3 : 2) + (wild && night() && done(2) ? 1 : 0),
    kit: 1,
    last: 5,
    lock: 0,
    echo: 0,
    prior: 5,
    power: 0,
    intent: 0,
    msg: "Read the opponent’s intent before you commit.",
  };
  if (pair) startPair();
  plan();
  fight();
}
function plan() {
  let b = g.battle,
    e = b.foes[0],
    prev = b.intent;
  // Brawlers threaten finishers, technicians bait attacks, ranged fighters punish counters.
  let fav = [4, 6, 12, 20, 26].includes(e.id)
    ? 2
    : [5, 7, 13, 21].includes(e.id)
      ? 1
      : 3;
  let pool = [0, 0, 0, 1, 2, 3, fav, fav].filter((n) => n !== prev || n === 0);
  if (b.last === 0) pool.push(1, 1);
  if (b.last === 3) pool.push(3, 3, 2);
  if (b.last === 1 || b.last === 2) pool.push(0, 2);
  b.intent = pool[roll(pool.length)];
  if (b.turn === 0) b.intent = fav;
  b.power = Math.round(
    ((b.i === 9 && e.hp <= max(e) / 2 ? 5 : 0) +
      (b.wild && e.id === 77 ? b.turn * 2 : 0) +
      [14, 8, 26, 16][b.intent] +
      (e.lv - 5) * 1.1 +
      Math.max(0, b.turn - 7) * 3) *
      [0.65, 1, 1.22, 1.32][g.mode],
  );
}
function fight() {
  save();
  let b = g.battle,
    m = g.team[0],
    e = b.foes[0],
    k = b.intent;
  if (ui.className !== "combat")
    show(
      '<canvas id="stage"></canvas><div id="bars"></div><div id="deck"></div>',
      "combat",
    );
  $("bars").innerHTML =
    "<div>" +
    fighterBar(m) +
    (b.pair ? reserveBar(g.team[1]) : "") +
    "</div><div class=round>" +
    (b.wild
      ? grade(e.id)
      : b.pair
        ? "Tag team"
        : b.i != null
          ? year(e.id)
          : "Practice") +
    "<small>" +
    place() +
    " · Turn " +
    (b.turn + 1) +
    "</small></div><div>" +
    fighterBar(e) +
    (b.pair ? reserveBar(b.foes[1]) : "") +
    "</div>";
  let intent = [
    "Quick strike",
    "Guard",
    profiles[e.id][1][0],
    profiles[e.id][0][0],
  ][k];
  let tip = [
    "A quick hit. Strike builds energy.",
    "Techniques shatter guard. Strike gets punished.",
    "Heavy hit. Counter to reflect it.",
    "Feint. Strike interrupts it. Counter takes double.",
  ][k];
  if (b.i === 9 && k === 3)
    tip = "Root drain · Strike to prevent 10 HP recovery.";
  if (b.i === 8 && k === 0 && e.hp <= max(e) / 2)
    tip = "Second wind · Quick hits pierce Counter.";
  if (b.wild) tip = wildTip(e.id, k, tip);
  let labels = [
    "Strike",
    ...profiles[m.id].map((a) => a[0]),
    "Counter",
    "Medkit × " + b.kit,
  ];
  let help = [
    "+2 CE · Interrupt",
    ["Delayed hit", "Summon for 3 turns", "Mark for Resonance"][m.id],
    ["Burst damage", "Domain · boost summons", "Detonate mark"][m.id],
    b.lock ? "Recovering" : "+2 CE · Reflect",
    "Heal " + ((g.notes.includes(4) ? 55 : 40) + (done(0) ? 10 : 0)) + "%",
  ];
  $("deck").innerHTML =
    "<div class=report><span>Energy " +
    b.energy +
    "/6</span><span>" +
    b.msg +
    "</span><span>" +
    (b.echo ? ["Fist", "Dogs", "Marked"][m.id] + " · " + b.echo : "") +
    "</span></div><div class=intent><strong>" +
    intent +
    " · " +
    b.power +
    " DMG</strong>　" +
    tip +
    "</div><div class=moves>" +
    labels
      .map(
        (l, n) =>
          '<button class="' +
          ((n === b.last || (b.prior === n && b.turn >= 3 && g.mode > 0)) &&
          n < 3
            ? "risk"
            : n === 0
              ? "gold"
              : "") +
          '" ' +
          (allowed(b, n) ? "" : "disabled") +
          ' onclick="turn(' +
          n +
          ')">' +
          l +
          (n === 1 ? " · 2" : n === 2 ? " · 4" : "") +
          "<small>" +
          (n === b.last && n < 3
            ? "Predicted · +7 taken"
            : n < 3 && b.prior === n && b.turn >= 3 && g.mode > 0
              ? "Read · +5 taken"
              : help[n]) +
          "</small></button>",
      )
      .join("") +
    "</div>" +
    (supportReady()
      ? btn(supportLabel() + " · Assist", "support()", "next relay")
      : "") +
    (b.pair && g.team[1]?.hp
      ? b.energy
        ? btn(
            "Tag · " + names[g.team[1].id] + " · 1 energy",
            "tagIn()",
            "relay",
          )
        : "<button disabled class=relay>Tag · Needs 1 energy</button>"
      : "");
  drawArena();
}
function allowed(b, n) {
  return [true, b.energy >= 2, b.energy >= 4, !b.lock, b.kit > 0][n];
}
function resolveTurn(n) {
  let b = g.battle,
    m = g.team[0],
    e = b.foes[0],
    k = b.intent;
  let hit = [10, [14, 9, 13][m.id], [37, 31, 27][m.id], 0, 0][n],
    incoming = b.power,
    tag = "";
  let read = n < 3 && n === b.last;
  if (k === 1) {
    if (n === 0) {
      hit = 1;
      incoming += 9;
      tag = "Guarded";
    }
    if (n === 1 || n === 2) {
      hit += 8;
      incoming = 0;
      tag = "Guard broken";
    }
  }
  if (k === 3 && n === 0 && !read) {
    incoming = 0;
    hit += 4;
    tag = "Interrupted";
  }
  if (n === 3) {
    if (k === 3) {
      incoming *= 2;
      tag = "Feinted";
    } else if (k === 2) {
      hit = done(3) ? 23 : 19;
      incoming = 0;
      tag = "Reflected";
    } else {
      hit = 4;
      incoming = Math.floor(incoming / 3);
      tag = "Blocked";
    }
  }
  if (n === 4) {
    b.kit--;
    m.hp = Math.min(
      max(m),
      m.hp +
        Math.ceil(
          max(m) * ((g.notes.includes(4) ? 0.55 : 0.4) + (done(0) ? 0.1 : 0)),
        ),
    );
    tag = "Healed";
  }
  if (n < 3 && b.prior === n && !read && b.turn >= 3 && g.mode > 0) {
    hit = Math.floor(hit * 0.65);
    incoming += 5;
    tag = "Pattern read";
  }
  if (read) {
    hit = Math.floor(hit / 4);
    incoming += 7;
    tag = "Predicted";
  }
  // The cup and the incursion add a second phase to the health race.
  if (b.i === 9 && incoming > 0 && k === 3) {
    e.hp = Math.min(max(e), e.hp + 10);
    tag = "Roots drained 10 HP";
  }
  if (b.i === 8 && e.hp <= max(e) / 2 && n === 3 && k === 0) {
    incoming = b.power;
    tag = "Guard pierced";
  }
  if (hit)
    hit +=
      Math.floor((m.lv - 5) * 0.65) +
      g.training +
      g.bonds[m.id] +
      (g.notes.includes(6) ? 2 : 0) +
      (done(4) && b.turn >= 5 ? 3 : 0);
  if (b.wild) {
    if (k === 3 && incoming && [72, 26].includes(e.id)) {
      e.hp = Math.min(max(e), e.hp + 8);
      tag = "Drained 8 HP";
    }
    if (k === 3 && incoming && [76, 24].includes(e.id)) {
      b.energy = Math.max(0, b.energy - 2);
      tag = "Energy stolen";
    }
    if (k === 1 && (n === 1 || n === 2) && [74, 27].includes(e.id)) hit += 8;
    if (k === 2 && n === 3 && [73, 25].includes(e.id)) hit += 6;
    if (k === 0 && n !== 3 && e.id === 75) {
      b.energy = Math.max(0, b.energy - 1);
      tag = "Chilled";
    }
  }
  if (b.echo) {
    if (m.id === 0) hit += 9;
    if (m.id === 1) hit += n === 2 ? 15 : 5;
    if (m.id === 2 && n === 2) {
      hit += 21;
      b.echo = 1;
      tag = "Resonance";
    }
    b.echo--;
  }
  if (n === 1 && !read) b.echo = [1, 3, 3][m.id];
  b.energy = Math.max(0, Math.min(6, b.energy + [2, -2, -4, 2, 0][n]));
  b.prior = b.last;
  b.last = n;
  b.lock = Number(n === 3);
  b.turn++;
  e.hp = Math.max(0, e.hp - hit);
  if (!e.hp) incoming = 0;
  m.hp = Math.max(0, m.hp - incoming);
  b.msg = (tag ? tag + " · " : "") + hit + " dealt / " + incoming + " taken";
  return incoming;
}
let busy = false;
async function turn(n) {
  let b = g.battle;
  if (!b || busy || !allowed(b, n)) return;
  busy = true;
  let m = g.team[0],
    e = b.foes[0];
  try {
    if (n < 3) await animateMove(m.id, e.id, n - 1, false);
    let before = e.hp;
    let incoming = resolveTurn(n);
    if (incoming || n === 3)
      await animateMove(e.id, m.id, [-1, 0, 1, 0][b.intent], true);
    if (b.pair) relayAfterHit();
    if (g.team[0].hp && b.foes[0].hp) {
      plan();
      fight();
      if (fxMode !== 2 && !lowMotion.matches) {
        for (let [side, amount] of [
          [23, incoming],
          [77, before - e.hp],
        ]) {
          let pop = document.createElement("div");
          pop.className = "damage";
          pop.style.left = side + "%";
          pop.textContent =
            amount > 0 ? "−" + amount : amount < 0 ? "+" + -amount : "BLOCK";
          ui.append(pop);
          setTimeout(() => pop.remove(), 900);
        }
      }
      return;
    }
    let win = !!m.hp,
      p = phase();
    if (b.pair) {
      if (win) g.bonds[g.partner] = Math.min(5, g.bonds[g.partner] + 1);
      g.team = [g.team.find((a) => a.id === b.leader)];
      m = g.team[0];
    }
    delete g.battle;
    if (!win && g.mode === 3) {
      localStorage.removeItem(key);
      localStorage.removeItem(key + ".bak");
      titleScreen();
      return popup(
        "Eliminated",
        "Your Hardcore run ends here.",
        btn("Title", "titleScreen()", "gold"),
      );
    }
    if (b.wild) return patrolResult(b, win);
    let msg = win
      ? "Training complete."
      : "Shoko patched you up. You can challenge the same opponent again.";
    if (b.j === 4) {
      g.streak = win ? g.streak + 1 : 0;
      g.best = Math.max(g.best, g.streak);
      g.champion = shuffle(
        [...seconds, ...thirds].filter((id) => id !== e.id),
      )[0];
    }
    if (win) {
      if (g.room === 7) g.sentinel = true;
      g.pin = null;
      if (b.i != null) {
        g.wins.push(b.i);
        m.lv++;
        msg = scenes[p];
        if (p === 7 && g.hunt.choice)
          msg +=
            " Ren is waving a red flag from the breakwater, guiding the last boat home.";
      } else {
        g.training = Math.min(3, g.training + 1);
        msg += " " + g.training + "/3 training points.";
      }
    }
    if (g.room === 7 && win)
      msg =
        "The guardian sinks into the water. Open the chest by the waterfall.";
    if (b.pair && win)
      msg +=
        (g.room === 1 ? progressTasks("pair", 0) : "") +
        " " +
        names[g.partner] +
        " · Bond " +
        g.bonds[g.partner] +
        "/5";
    m.hp = max(m);
    save();
    draw();
    popup(
      win ? "Victory · Lv " + m.lv : "Defeat",
      b.msg +
        "<br><br>" +
        msg +
        "<br><br><b>" +
        (chapters[phase()] || "Free roam") +
        "</b>",
      btn("Continue", "field()", "gold"),
    );
  } finally {
    busy = false;
  }
}
