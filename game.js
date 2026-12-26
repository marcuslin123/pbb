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
  ui.className = mode;
  delete ui.dataset.area;
  ui.innerHTML = mode === "modal" ? "<section>" + html + "</section>" : html;
}
function pic(id) {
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
const key = "pbb.jjk.1";
let g,
  unsafe = false,
  speed = 1;
function valid(s) {
  const num = (x, a, b) => Number.isInteger(x) && x >= a && x <= b;
  const mon = (m) =>
    m &&
    fighters.includes(m.id) &&
    num(m.lv, 1, 100) &&
    num(m.hp, 0, 999) &&
    num(m.xp, 0, 999) &&
    num(m.item, 0, 2) &&
    ["delayed", "dot", "ward", "focus", "mark", "summon", "mute"].every(
      (k) => m[k] === undefined || num(m[k], 0, 999),
    );
  return (
    s &&
    (!s.ending || num(s.ending, 1, 3)) &&
    s.version === 2 &&
    num(s.zone, 0, 16) &&
    num(s.cleared, 0, 16) &&
    (s.route === undefined || typeof s.route === "boolean") &&
    (!s.route || (s.zone < 16 && !s.cave)) &&
    [s.leads, s.caches].every(
      (arr) =>
        arr === undefined ||
        (Array.isArray(arr) && arr.every((n) => num(n, 0, 15))),
    ) &&
    num(s.x, 0, s.route ? 55 : 29) &&
    num(s.y, 0, s.route ? 31 : 17) &&
    num(s.mode, 0, 3) &&
    num(s.steps, 0, 1e9) &&
    num(s.contacts, 0, 1e6) &&
    num(s.streak, 0, 1e6) &&
    Array.isArray(s.team) &&
    s.team.length &&
    s.team.length <= 6 &&
    s.team.every(mon) &&
    s.team[0].hp > 0 &&
    Array.isArray(s.box) &&
    s.box.every(mon) &&
    Array.isArray(s.seals) &&
    s.seals.every(Number.isInteger) &&
    (!s.battle ||
      (["wild", "gym", "tower", "rival", "legend"].includes(s.battle.kind) &&
        Array.isArray(s.battle.foes) &&
        s.battle.foes.every(mon) &&
        s.battle.foes.length &&
        num(s.battle.turn, 0, 1e8) &&
        num(s.battle.energy, 0, 5) &&
        num(s.battle.kit, 0, 2) &&
        s.battle.foes[0].hp > 0))
  );
}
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
      '<a href="duskbound/">Original game · Duskbound ↗</a>' +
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
      ? towns[s.zone] + " · " + s.cleared + " cleared · " + levels[s.mode]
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
  a.download = "Midnight-Veil-" + Date.now() + ".json";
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
    "Story gives you gentler battles. Expert raises enemy strength. Hardcore adds permanent loss for fallen sorcerers and a restart on defeat.",
    levels
      .map((x, i) => btn(x, "intro(" + i + ")", i === 1 ? "gold" : ""))
      .join("") + btn("Back", "titleScreen()"),
  );
}

function intro(mode) {
  popup(
    "00:00 · The last train",
    pic(71) +
      "<br>“A train vanished under Shibuya. Now every passenger is calling from the same number. Mine.”<br><small> Satoru Gojo </small>",
    btn("Accept mission", "choose(" + mode + ")", "gold"),
  );
}
function choose(mode) {
  popup(
    "Choose your first-year",
    "Your mission is to rescue the passengers. Choose who will lead the search.",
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
function max(m) {
  return 22 + 4 * m.lv;
}
function create(id, lv) {
  let m = { id, lv: Math.min(lv, 100), xp: 0, item: 0 };
  m.hp = max(m);
  return m;
}
function start(mode, id) {
  g = {
    version: 2,
    mode,
    zone: 0,
    cleared: 0,
    x: 8,
    y: 9,
    steps: 0,
    team: [create(id, 5)],
    box: [],
    contacts: 8,
    seals: [],
    streak: 0,
  };
  resume(g);
}
function resume(s = read() || read(key + ".bak")) {
  step = null;
  g = s;
  g.leads ??= [];
  g.caches ??= [];
  if (g.zone > 0) g.briefed = true;
  for (let id of ["brand", "tools", "glow"]) $(id).hidden = true;
  map.hidden = false;
  draw();
  if (g.battle) fight();
  else field();
}
function night() {
  return Math.floor(g.steps / 100) % 2 === 1;
}
function rain() {
  return (Math.floor(g.steps / 60) + g.zone) % 4 === 2;
}
function tile(x, y) {
  if (g.route) return trailTile(x, y);
  if (x < 0 || x > 29 || y < 0 || y > 17) return "tree";
  if (g.cave) {
    if (x === 14 && y === 15) return "hole";
    if (x === 14 && y === 4) return "star";
    if (
      x < 2 ||
      x > 27 ||
      y < 3 ||
      y > 15 ||
      (y === 8 && x > 7 && x < 21 && x !== 15)
    )
      return "tree";
    return x < 10 || x > 18 ? "grass" : "road";
  }
  if (y === 9 || y === 10) return "road";
  if (x === 27 && y === 3) return "hole";
  if (x < 2 || x > 27 || y < 2 || y > 15) return "tree";
  if (x === 19 || x === 20) return "water";
  if (x === 16 && y === 8) return "npc";
  for (let [cx, cy, t] of [
    [6, 6, "heal"],
    [14, 6, "gym"],
    [24, 6, "tower"],
  ]) {
    if (x === cx && y === cy) return t;
    if (Math.abs(x - cx) <= 2 && y <= cy && y >= cy - 3) return "wall";
    if (x === cx && y > cy && y < 9) return "road";
  }
  if ((y >= 12 && (x < 12 || x > 20)) || (x >= 21 && x !== 24 && y === 8))
    return "grass";
  if (y === 15 && x >= 12 && x < 17) return "tree";
  return "field";
}
function nearby() {
  for (let [a, b] of [
    [0, 0],
    [0, -1],
    [0, 1],
    [1, 0],
    [-1, 0],
  ]) {
    let t = tile(g.x + a, g.y + b);
    if (
      [
        "gym",
        "tower",
        "npc",
        "heal",
        "hole",
        "star",
        "witness",
        "cache",
      ].includes(t)
    )
      return t;
  }
  if (tile(g.x, g.y) === "grass") return "grass";
}
function field() {
  save();
  planTrail();
  draw();
  let n = nearby(),
    hint = {
      gym: g.zone ? "Mission" : "Archive",
      npc: "Talk to " + names[guide()],
      witness: "Interview",
      cache: "Search case",
      grass: "Optional patrol",
      tower: "Optional duel",
      heal: "Rest & refill",
      hole: g.cave ? "Leave cave" : "Explore",
      star: "Touch relic",
    }[n];
  show(
    "<div class=tag>" +
      place() +
      " · " +
      (rain() ? "Rain" : night() ? "Night" : "Day") +
      "<br><small>" +
      (unsafe
        ? "Save failed • Export now"
        : (g.zone < 9 ? "Tokyo" : "Colony") +
          " · " +
          g.cleared +
          "/16 cleared") +
      "</small></div>" +
      btn("Menu", "menu()", "tag right") +
      tracker() +
      "<div class=hint>" +
      (hint
        ? btn("E · " + hint, "act()", "gold")
        : "WASD / ↑↓←→ &nbsp; Move　 E &nbsp; Interact　 Esc &nbsp; Menu") +
      "</div><div class=pad><span></span>" +
      btn("↑", "if(!event.detail)move(0,-1)") +
      "<span></span>" +
      btn("←", "if(!event.detail)move(-1,0)") +
      btn("↓", "if(!event.detail)move(0,1)") +
      btn("→", "if(!event.detail)move(1,0)") +
      '</div><div class="pad action">' +
      btn(hint || "Journal", hint ? "act()" : "journal()", "gold") +
      "</div>",
    "field",
  );
  if (g.y >= (g.route ? 21 : 12)) ui.dataset.area = "south";
  else if (g.y <= (g.route ? 10 : 6)) ui.dataset.area = "north";
}
function notice(t, msg) {
  popup(t, msg, btn("Continue", "field()", "gold"));
}
function move(dx, dy) {
  if (ui.className !== "field") return;
  let x = g.x + dx,
    y = g.y + dy;
  const width = g.route ? 56 : 30;
  if (x < 0 || x >= width) {
    if (g.cave) return;
    if (g.route) {
      if (dx > 0 && !routeDone())
        return notice("Curtain across the road", objective().goal);
      if (dx > 0) g.zone++;
      g.route = false;
      x = dx > 0 ? 0 : 29;
      y = 9;
    } else {
      if (dx < 0 && !g.zone)
        return notice(
          "Campus gate",
          "Follow the gold trail to your next objective.",
        );
      if (dx > 0 && g.zone === 16)
        return notice("Last stop", "The tracks end here.");
      if (dx > 0 && !g.zone && !g.briefed && !g.cleared)
        return notice(
          "Before leaving",
          "Walk up to Ijichi and press E to take the assignment.",
        );
      if (dx > 0 && g.zone > g.cleared)
        return notice(
          "Road closed",
          "Clear the red torii gate to lift the curtain.",
        );
      if (dx < 0) g.zone--;
      g.route = true;
      x = dx > 0 ? 0 : 55;
      y = 16;
    }
    step = null;
    Object.assign(g, { x, y });
    g.steps++;
    return field();
  }
  let t = tile(x, y);
  if (!["road", "grass", "field", "hole", "star"].includes(t)) return;
  walkStep(dx, dy);
  Object.assign(g, { x, y });
  g.steps++;

  field();
}
let last = 0;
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
  if (dir && (!e.repeat || Date.now() - last > 140 / speed)) {
    last = Date.now();
    move(...dir);
  }
  if (!e.repeat && ["e", " ", "enter"].includes(k)) {
    e.preventDefault();
    act();
  }
  if (k === "escape" || k === "m") menu();
});
window.onresize = () => {
  if (g?.battle) drawArena();
  else if (g) draw();
};
titleScreen();
function heal(m) {
  m.hp = max(m);
}
function owned(id) {
  return [...g.team, ...g.box].some((m) => m.id === id);
}
function recruit(id, lv) {
  if (owned(id)) return "";
  let group = g.team.length < 6 ? g.team : g.box;
  group.push(create(id, lv));
  return (
    "<br>" +
    names[id] +
    " joined your " +
    (group === g.team ? "squad" : "reserves") +
    "!"
  );
}
function patrol() {
  let pool = fighters.filter((id) => ![3, 8, 29, 71].includes(id));
  let local =
    g.zone === 0
      ? [0, 1, 2, 5, 6]
      : Array.from(
          { length: 6 },
          (_, i) =>
            pool[
              (g.zone * 4 + i + (night() ? 6 : 0) + (rain() ? 3 : 0)) %
                pool.length
            ],
        );
  let id = !roll(45)
    ? [3, 7, 11, 68][roll(4)]
    : g.cave || !roll(6)
      ? pool[roll(pool.length)]
      : local[roll(local.length)];
  battle("wild", [create(id, 3 + g.zone * 2 + roll(3))]);
}
function guide() {
  return [37, 36, 38, 45, 46, 47, 60, 62, 63, 64, 65, 56, 70, 37, 36, 38, 71][
    g.zone
  ];
}
function act() {
  let z = g.zone,
    lv = 4 + 2 * z;
  switch (nearby()) {
    case "witness":
      return questionWitness();
    case "cache":
      return openCache();
    case "grass":
      return patrol();
    case "heal":
      [...g.team, ...g.box].forEach(heal);
      g.contacts = Math.max(8, g.contacts);
      save();
      return notice(
        "Shoko’s clinic",
        pic(36) +
          "<br>Your squad and reserves recovered. Your binding vows are restocked.",
      );
    case "gym":
      if (!z) return archive();
      if (z <= g.cleared) return notice("Curtain lifted", story[z]);
      return missionBrief();
    case "tower":
      return popup(
        "Battle Tower · Optional",
        "Streak · " +
          g.streak +
          "<br>Each win raises the next opponent’s level. Your partner acts automatically in doubles.",
        btn("Solo", "tower(1)", "gold") +
          (g.team.filter((m) => m.hp).length > 1
            ? btn("Doubles", "tower(2)")
            : "") +
          btn("Leave", "field()"),
      );
    case "npc":
      if (!z && !g.cleared && !g.briefed) return briefing();
      return popup(
        names[guide()],
        pic(guide()) +
          "<br>" +
          objective().goal +
          "<br><br><small>Optional · The clinic heals your team. DUEL is for training. Find seals in three tunnels behind the duel rings to reach Gojo.</small>",

        btn("Move on", "field()", "gold"),
      );
    case "hole":
      step = null;
      Object.assign(
        g,
        g.cave ? { x: 27, y: 4, cave: false } : { x: 14, y: 14, cave: true },
      );
      return field();
    case "star":
      if (g.seals.includes(z))
        return notice("Empty pedestal", "This seal is already yours.");
      if (g.seals.length === 2) return battle("legend", [create(71, lv + 2)]);
      g.seals.push(z);
      save();
      return notice(
        "Platform seal",
        "The seal shows Gojo holding a door open. Collect three in different tunnels. " +
          g.seals.length +
          " found.",
      );
    default:
      journal();
  }
}
function mission() {
  if (nearby() !== "gym" || g.zone !== g.cleared + 1) return;
  let z = g.zone,
    lv = 4 + z * 2;
  let ids =
    z < 4 ? [] : z < 11 ? [bosses[z - 1]] : [bosses[z - 2], bosses[z - 1]];
  battle("gym", [
    ...ids.map((id) => create(id, lv - 3)),
    create(bosses[z], lv),
  ]);
}
function tower(count) {
  g.team.sort((a, b) => Number(!a.hp) - Number(!b.hp));
  battle(
    "tower",
    g.team
      .slice(0, count)
      .map((m) => create(fighters[roll(fighters.length)], m.lv + g.streak)),
    count === 2,
  );
}
function menu() {
  let goal = objective().goal;
  popup(
    place(),
    goal +
      "<br><small>" +
      levels[g.mode] +
      " · " +
      g.contacts +
      " vows · " +
      g.seals.length +
      " seals · " +
      (unsafe ? "Save failed! Export now." : "Autosaved") +
      "</small>",
    btn("Squad", "party()", "gold") +
      btn("Journal", "journal()") +
      btn("Archive", "archive()") +
      btn("World map", "atlas()") +
      btn("Export save", "download()") +
      btn("Title", "titleScreen()") +
      btn("Resume", "field()"),
  );
}
function journal() {
  show(
    "<h2>The last train</h2><p>Find the 103 missing passengers and break the curse under Shibuya.</p>" +
      tracker() +
      '<p class="guide">Follow the gold trail on foot. Walk beside witnesses and press E or tap Interview. Take the other fork to look for supplies. The red torii starts each mission. The clinic restores HP and binding vows. Duels and violet grass are optional training. In the grass, press E or tap Optional patrol to seek allies. Explore three different tunnels behind the duel rings for Gojo’s key.</p>' +
      btn("Resume", "field()", "gold") +
      btn("Menu", "menu()") +
      story
        .slice(1, g.cleared + 1)
        .reverse()
        .map(
          (entry, i) =>
            "<details><summary>✓ " +
            (g.cleared - i) +
            " · " +
            cases[g.cleared - i][0] +
            "</summary><p>" +
            entry +
            "</p></details>",
        )
        .join(""),
  );
}
function archive() {
  show(
    "<h2>Character archive</h2><p>" +
      (g.team.length + g.box.length) +
      " / " +
      fighters.length +
      " fighters recruited · " +
      (names.length - fighters.length) +
      " supporting roles</p>" +
      btn("Back", "menu()") +
      '<div class="grid">' +
      names
        .map((name, id) =>
          btn(
            pic(id) +
              name +
              "<small>" +
              (owned(id)
                ? "Squad ✓"
                : fighters.includes(id)
                  ? "Echo"
                  : "Support") +
              "</small>",
            "bio(" + id + ")",
            "pick",
          ),
        )
        .join("") +
      "</div>",
  );
}
function bio(id) {
  popup(
    names[id],
    pic(id) +
      "<br>" +
      profiles[id]
        .map(
          ([label, fx]) =>
            label + (fx ? "<br><small>" + effects[fx] + "</small>" : ""),
        )
        .join("<br>"),
    (fighters.includes(id)
      ? profiles[id]
          .map(([label], slot) =>
            btn("▶ " + label, "preview(" + id + "," + slot + ")", "gold"),
          )
          .join("")
      : "") +
      btn("Archive", "archive()") +
      btn("Menu", "menu()"),
  );
}
function party() {
  const cards = (group, fn) =>
    '<div class="grid">' +
    group
      .map((m, i) =>
        btn(
          pic(m.id) +
            names[m.id] +
            "<small>Lv " +
            m.lv +
            " · " +
            m.hp +
            "/" +
            max(m) +
            " HP</small>",
          fn + "(" + i + ")",
          "pick",
        ),
      )
      .join("") +
    "</div>";
  show(
    "<h2>Squad</h2>" +
      btn("Back", "menu()") +
      cards(g.team, "details") +
      (g.box.length
        ? "<p>Reserves · Tap to exchange with lead</p>" + cards(g.box, "swap")
        : ""),
  );
}
function swap(i) {
  if (g.box[i].hp) {
    [g.team[0], g.box[i]] = [g.box[i], g.team[0]];
    save();
  }
  party();
}
function details(i) {
  let m = g.team[i];
  popup(
    names[m.id],
    pic(m.id) +
      "<br>Level " +
      m.lv +
      " · " +
      m.xp +
      "/3 XP<br>" +
      profiles[m.id]
        .map(([label, fx]) => label + "<br><small>" + effects[fx] + "</small>")
        .join("<br>") +
      "<br>Gear · " +
      ["None", "Gauntlets (+2 hit)", "Vest (−2 taken)"][m.item],
    (m.hp ? btn("Lead", "lead(" + i + ")", "gold") : "") +
      btn("Gear", "gear(" + i + ")") +
      btn("Back", "party()"),
  );
}
function gear(i) {
  let m = g.team[i];
  m.item = (m.item + 1) % 3;
  save();
  details(i);
}
function lead(i) {
  g.team.unshift(g.team.splice(i, 1)[0]);
  save();
  party();
}
const effects = {
  delay: "Strike twice, with a second hit next turn.",
  burst: "Heavy finishing blow.",
  summon: "An ally attacks for three turns.",
  domain: "Crush the target and stop their next action.",
  mark: "Mark the target to amplify the next hit.",
  link: "Consume a mark for triple damage.",
  block: "Block the next hit and counter.",
  smash: "Heavy impact.",
  cut: "Ignore the target’s guard.",
  bind: "Prevent the next action.",
  copy: "Use the enemy’s first technique.",
  cancel: "Seal the next two enemy techniques.",
  swap: "Evade and switch with a ready partner.",
  guard: "Strike and halve incoming damage.",
  boost: "Boost your next two hits.",
  jackpot: "Restore HP with a chance of full recovery.",
  drain: "Recover half the damage dealt.",
  venom: "Poison for three rounds.",
};
function battle(kind, foes, pair = false) {
  g.battle = { kind, foes, turn: 0, energy: 2, kit: 2, pair };
  draw();
  fight();
}
function chance(e) {
  return Math.round(100 * (0.12 + 0.92 * (1 - e.hp / max(e))));
}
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
function fight(msg = "") {
  save();
  const b = g.battle,
    m = g.team[0],
    e = b.foes[0];
  const title = {
    wild: "Patrol",
    gym: "Mission " + g.zone,
    tower: "Duel ring",
    legend: "The third seal",
  }[b.kind];
  const skills = profiles[m.id]
    .map(([label, fx], i) => {
      const cost = i ? 4 : 2;
      return (
        "<button " +
        (b.energy < cost || m.mute ? "disabled" : "") +
        ' onclick="turn(' +
        (i + 1) +
        ')">' +
        label +
        " · " +
        cost +
        "<small>" +
        effects[fx] +
        "</small></button>"
      );
    })
    .join("");
  const options =
    (b.kind === "wild"
      ? (!owned(e.id) && g.contacts
          ? btn(
              "Recruit " +
                Math.min(100, chance(e)) +
                "% · " +
                g.contacts +
                " vows",
              "turn(4)",
            )
          : "") + btn("Retreat", "retreat()")
      : "") +
    g.team
      .slice(1)
      .map((a, i) =>
        a.hp ? btn("↔ " + names[a.id], "turn(" + (5 + i) + ")") : "",
      )
      .join("");
  const info =
    "<div>" +
    fighterBar(m) +
    (b.pair && g.team[1]?.hp ? fighterBar(g.team[1]) : "") +
    '</div><div class="round">' +
    title +
    "<small>" +
    place() +
    " · Turn " +
    (b.turn + 1) +
    "</small></div><div>" +
    fighterBar(e) +
    (b.pair && b.foes[1] ? fighterBar(b.foes[1]) : "") +
    "</div>";
  const controls =
    '<div class="report"><span>Momentum ' +
    b.energy +
    "/5</span><span>" +
    (msg || "Choose your move.") +
    "</span><span>" +
    b.foes.length +
    " opponent" +
    (b.foes.length > 1 ? "s" : "") +
    "</span></div>" +
    battleTip(b, m) +
    "<div class=moves>" +
    btn("Strike · +2<small>Build momentum</small>", "turn(0)", "gold") +
    skills +
    "<button " +
    (!b.kit ? "disabled" : "") +
    ' onclick="turn(3)">Medkit × ' +
    b.kit +
    " · +1<small>Restore 52% HP</small></button></div>" +
    (options ? '<div class="reserve">' + options + "</div>" : "");
  if (ui.className !== "combat") {
    show(
      '<canvas id="stage"></canvas><div id="bars"></div><div id="deck"></div>',
      "combat",
    );
  }
  $("bars").innerHTML = info;
  $("deck").innerHTML = controls;
  drawArena();
}
function clearStatus(m) {
  for (let k of ["delayed", "dot", "ward", "focus", "mark", "summon", "mute"])
    delete m[k];
}
function retreat() {
  delete g.battle;
  g.team.forEach(clearStatus);
  field();
}
function damage(m, n) {
  m.hp = Math.max(0, m.hp - n);
}
function attack(a, t, skill, enemy = false) {
  let [label, fx] = skill < 0 ? ["Strike", "normal"] : profiles[a.id][skill];
  if (fx === "copy") {
    let [name, effect] = profiles[t.id][0];
    label += " · " + name;
    fx = effect === "copy" ? "smash" : effect;
  }
  let power =
    {
      normal: 0.9,
      burst: 2.5,
      domain: 2,
      smash: 1.6,
      cut: 1.7,
      bind: 0.8,
      block: 0.6,
      link: t.mark ? 3 : 1.45,
      guard: 1.15,
      swap: 0.95,
      drain: 1.45,
      delay: 1.15,
    }[fx] || 1;
  let base =
    (6 + a.lv + (a.item === 1 ? 2 : 0)) *
    (enemy ? [0.43, 0.67, 0.88, 0.88][g.mode] : 1);
  if (a.focus) {
    power *= 1.5;
    a.focus--;
  }
  if (t.mark) {
    if (fx !== "link") power *= 1.4;
    t.mark = 0;
  }
  if (t.ward && fx !== "cut") power *= 0.5;
  t.ward = 0;
  let hit = Math.max(1, Math.round(base * power) - (t.item === 2 ? 2 : 0));
  damage(t, hit);
  if (fx === "mark") t.mark = 1;
  if (fx === "boost") a.focus = 2;
  if (fx === "guard") a.ward = 1;
  if (fx === "cancel") t.mute = 2;
  if (fx === "summon") a.summon = 3;
  if (fx === "delay") t.delayed = Math.ceil(base * 0.55);
  if (fx === "venom") t.dot = 3;
  if (fx === "drain") a.hp = Math.min(max(a), a.hp + Math.ceil(hit / 2));
  if (fx === "jackpot")
    a.hp = Math.min(max(a), a.hp + Math.ceil(max(a) * (roll(4) ? 0.28 : 1)));
  let stop = ["block", "bind", "domain", "swap"].includes(fx);
  if (enemy && stop) t.mute = 1;
  if (fx === "swap" && !enemy && g.team[1]?.hp) {
    [g.team[0], g.team[1]] = [g.team[1], g.team[0]];
  }
  return {
    stop,
    text:
      label + " −" + hit + (stop ? (enemy ? " · sealed" : " · blocked") : ""),
  };
}
async function turn(n) {
  if (playing || !g?.battle) return;
  let b = g.battle,
    m = g.team[0],
    e = b.foes[0],
    log = [],
    stop = false;
  for (let a of [e, m]) {
    if (a.delayed) {
      damage(a, a.delayed);
      log.push("Second hit −" + a.delayed);
      delete a.delayed;
    }
  }
  if (!m.hp || !e.hp) {
    stop = true;
  } else if (n === 4) {
    if (!g.contacts || b.kind !== "wild" || owned(e.id)) return;
    g.contacts--;
    if (roll(100) < chance(e))
      return win("Vow accepted." + recruit(e.id, e.lv));
    log.push("Vow resisted");
  } else if (n >= 5) {
    let i = n - 4;
    [g.team[0], g.team[i]] = [g.team[i], m];
    m = g.team[0];
    log.push(names[m.id] + " steps in");
  } else {
    if (m.mute) m.mute--;
    if (n === 3) {
      b.kit--;
      m.hp = Math.min(max(m), m.hp + Math.ceil(max(m) * 0.52));
      b.energy = Math.min(5, b.energy + 1);
      log.push("First aid");
    } else {
      b.energy = Math.min(5, b.energy + (n === 0 ? 2 : -2 * n));
      await animateMove(m.id, e.id, n - 1, false);
      let result = attack(m, e, n - 1);
      stop = result.stop;
      log.push(result.text);
    }
  }
  b.turn++;
  if (b.pair && g.team[1]?.hp && e.hp && m.hp) {
    let partner = g.team[1],
      target = b.foes[1] || e;
    await animateMove(partner.id, target.id, -1, false, true);
    damage(target, partner.lv + 5);
    if (target.hp && target !== e)
      damage(partner, Math.ceil(3 + target.lv * 0.65));
    if (!partner.hp && g.mode === 3) g.team.splice(1, 1);
  }
  if (e.hp && !stop) {
    let skill = e.mute ? -1 : b.turn % 4 === 0 ? 1 : b.turn % 2 === 0 ? 0 : -1;
    if (e.mute) e.mute--;
    if ($("bars")) {
      const last = $("bars").lastElementChild;
      last.firstElementChild.outerHTML = fighterBar(e);
    }
    await animateMove(e.id, m.id, skill, true);
    log.push("Enemy " + attack(e, m, skill, true).text);
  }
  for (let [a, t] of [
    [m, e],
    [e, m],
  ]) {
    if (a.dot) {
      a.dot--;
      damage(a, Math.ceil(max(a) * 0.08));
      log.push("Poison");
    }
    if (a.summon && a.hp) {
      a.summon--;
      damage(t, Math.ceil((a.lv + 5) * 0.55));
      log.push("Follow-up");
    }
  }
  if (!m.hp) {
    if (g.mode === 3 && g.team.includes(m)) g.team.splice(g.team.indexOf(m), 1);
    if (!g.team.some((a) => a.hp)) {
      if (g.mode === 3) {
        localStorage.removeItem(key);
        localStorage.removeItem(key + ".bak");
        g = null;
        return popup(
          "Lost in the veil",
          "Your Hardcore run has ended.",
          btn("Title", "titleScreen()"),
        );
      }
      g.team.forEach(heal);
      g.streak = 0;
      Object.assign(g, { x: 6, y: 8, cave: false, route: false });
      retreat();
      return popup(
        "Back at the clinic",
        "Shoko healed your squad.<br>" + objective().goal,

        btn("Explore", "field()"),
      );
    }
    g.team.sort((a, b) => Number(!a.hp) - Number(!b.hp));
  }
  b.foes = b.foes.filter((a) => a.hp);
  if (!b.foes.length) return win("Victory!");
  fight(log.join(" · "));
}
function win(text) {
  let kind = g.battle.kind;
  delete g.battle;
  for (let m of g.team) {
    clearStatus(m);
    if (!m.hp || m.lv >= 100) continue;
    m.xp += kind === "gym" ? 6 : 2;
    while (m.xp >= 3 && m.lv < 100) {
      m.xp -= 3;
      m.lv++;
      m.hp += 4;
    }
  }
  if (kind === "tower") g.streak++;
  if (kind === "legend") {
    g.legend = true;
    g.seals.push(g.zone);
    text += " Gojo gives you the station key." + recruit(71, 6 + g.zone * 2);
  }
  if (kind === "gym") {
    g.cleared = g.zone;
    text = story[g.zone] + recruit(bosses[g.zone], 4 + g.zone * 2);
    g.team.forEach(heal);
  }
  save();
  draw();
  if (kind === "gym" && g.cleared === 16) return ending();
  if (kind === "gym") return afterMission(text);
  notice("Battle over", text);
}
function ending(choice = g.ending) {
  if (!choice)
    return popup(
      "The last train",
      story[16],
      btn("Stay behind", "ending(1)") +
        btn("Leave your echo", "ending(2)") +
        (g.legend ? btn("Use Gojo’s key", "ending(3)") : ""),
    );
  g.ending = choice;
  save();
  notice(
    "Epilogue",
    [
      "",
      "You watch the last passenger climb the stairs. Your double puts on your uniform. Each year, on your birthday, a ticket slides under the door.",
      "The train leaves with your echo at the window. At home, a voicemail waits. You hear your own voice asking when you’re coming back.",
      "The key opens the driver’s cabin. Gojo sends the empty train around an endless loop of space. The vow holds. You and your double walk out together.",
    ][choice],
  );
}
