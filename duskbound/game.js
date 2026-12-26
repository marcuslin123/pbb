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
  ui.innerHTML = mode === "modal" ? "<section>" + html + "</section>" : html;
  ui.querySelectorAll("canvas").forEach((el) =>
    sprite(el, JSON.parse(el.dataset.mon)),
  );
}
function pic(m) {
  return (
    "<canvas width=44 height=42 data-mon='" +
    JSON.stringify({ id: m.id, evo: m.evo, shiny: m.shiny }) +
    "'></canvas>"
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
const towns =
  "Willowbank Lowbell Saltmere Ashwick Briarport Halflight Bellhaven Ironwood Crownfall Frostgate Mireglass Solstice Thornwall Duskmill Blackwater Meridian Lastlight".split(
    " ",
  );
const species =
  "Cindlet Rillfin Budowl Noxkit Voltick Craglet Flarecub Dewisp Thornet Umbray Goldwing Flintail Pyrelune Seabell Everoot Nyxara".split(
    " ",
  );
const evolved =
  "Vulpyr Tidra Canopyx Veilcat Thundash Granox Solmane Deluge Briarth Wraithorn Luxwing Basalt".split(
    " ",
  );
const types = ["Fire", "Water", "Leaf", "Shade", "Spark", "Stone"],
  strong = [2, 0, 1, 4, 5, 3];
const levels = ["Story", "Classic", "Expert", "Hardcore"];
const key = "pbb.duskbound.1";
let g,
  unsafe = false,
  speed = 1;
function valid(s) {
  const num = (x, a, b) => Number.isInteger(x) && x >= a && x <= b;
  const mon = (m) =>
    m &&
    num(m.id, 0, 15) &&
    num(m.lv, 1, 100) &&
    num(m.hp, 0, 999) &&
    num(m.iv, 0, 31) &&
    num(m.ev, 0, 252) &&
    num(m.nature, 0, 2) &&
    num(m.xp, 0, 999) &&
    num(m.item, 0, 2);
  return (
    s &&
    (!s.egg ||
      (num(s.egg.wait, 1, 75) &&
        num(s.egg.id, 0, 15) &&
        num(s.egg.iv, 0, 31))) &&
    (!s.ending || num(s.ending, 1, 3)) &&
    s.version === 1 &&
    num(s.zone, 0, 16) &&
    num(s.badges, 0, 16) &&
    num(s.x, 0, 29) &&
    num(s.y, 0, 17) &&
    num(s.mode, 0, 3) &&
    num(s.steps, 0, 1e9) &&
    num(s.orbs, 0, 1e6) &&
    num(s.streak, 0, 1e6) &&
    Array.isArray(s.team) &&
    s.team.length &&
    s.team.length <= 6 &&
    s.team.every(mon) &&
    Array.isArray(s.box) &&
    s.box.every(mon) &&
    Array.isArray(s.seals) &&
    s.seals.every(Number.isInteger) &&
    (!s.battle ||
      (["wild", "gym", "tower", "rival", "legend"].includes(s.battle.kind) &&
        s.battle.foes.every(mon) &&
        s.battle.foes.length &&
        num(s.battle.turn, 0, 9999)))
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
      ? towns[s.zone] + " · " + s.badges + " badges · " + levels[s.mode]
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
  a.download = "Duskbound-" + Date.now() + ".json";
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 5000);
}
function setup() {
  if (
    read() &&
    !confirm(
      "Starting over will replace your save once you choose a companion. Continue?",
    )
  )
    return;
  popup(
    "Choose difficulty",
    "Story gives you gentler battles. Expert raises enemy strength. Hardcore adds permanent loss for fallen companions and a restart on defeat.",
    levels
      .map((x, i) => btn(x, "intro(" + i + ")", i === 1 ? "gold" : ""))
      .join("") + btn("Back", "titleScreen()"),
  );
}
function intro(mode) {
  popup(
    "The missing hour",
    "Every night at eleven, the bells ring and Willowbank forgets someone.<br><br>This morning you found a girl’s coat by the river. Inside was a photograph of you and a stranger. On the back, in your handwriting, two words.<br><br>“Remember Mara.”",
    btn("Visit the lab", "choose(" + mode + ")", "gold"),
  );
}
function choose(mode) {
  popup(
    "Choose your companion",
    "Dr. Vale slides three field permits across the desk. “Mara left these for you. Keep that name to yourself.”",
    [0, 1, 2]
      .map((id) =>
        btn(
          pic({ id }) + species[id] + "<small>" + types[id] + "</small>",
          "start(" + mode + "," + id + ")",
          "pick",
        ),
      )
      .join(""),
  );
}
const roll = (n) => Math.floor(Math.random() * n);
function create(id, lv) {
  let m = {
    id,
    lv: Math.min(100, lv),
    iv: roll(32),
    ev: 0,
    nature: roll(3),
    xp: 0,
    item: 0,
    shiny: roll(256) === 0,
    evo: id < 12 && lv >= 12,
  };
  m.hp = max(m);
  return m;
}
function max(m) {
  return (
    16 +
    3 * m.lv +
    Math.floor(m.iv / 6) +
    (m.evo ? 9 : 0) +
    (m.nature === 2 ? 3 : 0)
  );
}
function nameOf(m) {
  return (m.shiny ? "✦ " : "") + (m.evo ? evolved[m.id] : species[m.id]);
}
function start(mode, id) {
  g = {
    version: 1,
    mode,
    zone: 0,
    badges: 0,
    x: 14,
    y: 9,
    steps: 0,
    team: [create(id, 5)],
    box: [],
    orbs: 12,
    seals: [],
    streak: 0,
  };
  resume(g);
  notice(
    "A voice in the reeds",
    "“Take the east road to Lowbell. The gym keeps a register of the missing.”<br><br>Walk with WASD or arrows. Tall grass hides wild companions. Press E near a doorway or a stranger. Your journey saves automatically.",
  );
}
function resume(s = read() || read(key + ".bak")) {
  g = s;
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
function river() {
  return g.zone % 3 === 1 ? 9 : 18;
}
function tile(x, y) {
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
  if (x === 26 && y === 3) return "hole";
  if (x < 2 || x > 27 || y < 2 || y > 15) return "tree";
  if (x === river() || x === river() + 1) return "water";
  if (x === 15 && y === 8) return "npc";
  for (let [cx, cy, t] of [
    [6, 6, "heal"],
    [14, 6, "gym"],
    [23, 6, "tower"],
  ]) {
    if (x === cx && y === cy) return t;
    if (Math.abs(x - cx) <= 2 && y <= cy && y >= cy - 3) return "wall";
    if (x === cx && y > cy && y < 9) return "road";
  }
  if (g.zone > 8 && y >= 12 && x < 8) return "water";
  if (y >= 12 && x >= 12 && x <= 16 && g.zone % 2 === 1) return "grass";
  if ((y >= 12 && (x < 12 || x > 20)) || (x >= 21 && y === 8)) return "grass";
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
    if (["gym", "tower", "npc", "heal", "hole", "star"].includes(t)) return t;
  }
}
function field() {
  save();
  draw();
  let n = nearby(),
    hint = {
      gym: g.zone ? "Challenge gym" : "Visit lab",
      npc: "Talk to Ren",
      tower: "Battle Tower",
      heal: "Rest & refill",
      hole: g.cave ? "Leave cave" : "Explore",
      star: "Touch relic",
    }[n];
  show(
    "<div class=tag>" +
      (g.cave ? "Hollow Grotto" : towns[g.zone]) +
      " · " +
      (rain() ? "Rain" : night() ? "Night" : "Day") +
      "<br><small>" +
      (unsafe
        ? "Save failed • Export now"
        : (g.zone < 9 ? "Vale" : "Rime") + " · " + g.badges + "/16 badges") +
      "</small></div>" +
      btn("Menu", "menu()", "tag right") +
      "<div class=hint>" +
      (hint
        ? btn("E · " + hint, "act()", "gold")
        : "WASD / ↑↓←→ &nbsp; Move　 E &nbsp; Interact　 Esc &nbsp; Menu") +
      "</div><div class=pad><span></span>" +
      btn("↑", "move(0,-1)") +
      "<span></span>" +
      btn("←", "move(-1,0)") +
      btn("↓", "move(0,1)") +
      btn("→", "move(1,0)") +
      '</div><div class="pad action">' +
      btn(hint || "E", "act()", "gold") +
      "</div>",
    "field",
  );
}
function notice(t, msg) {
  popup(t, msg, btn("Continue", "field()", "gold"));
}
function move(dx, dy) {
  if (ui.className !== "field") return;
  let x = g.x + dx,
    y = g.y + dy;
  if (x < 0 || x > 29) {
    if (x < 0 && !g.zone)
      return notice("River’s end", "The road east leads to Lowbell.");
    if (x > 29 && g.zone === 16)
      return notice("Lastlight", "The bells end here.");
    if (x > 29 && g.zone > g.badges)
      return notice(
        "Road closed",
        "Earn the local badge at the blue, green or violet GYM to pass.",
      );
    g.zone += dx;
    x = dx > 0 ? 1 : 28;
  }
  let t = tile(x, y);
  if (!["road", "grass", "field", "hole", "star"].includes(t)) return;
  Object.assign(g, { x, y });
  g.steps++;
  if (g.egg && !--g.egg.wait) {
    let m = create(g.egg.id, 1);
    m.iv = g.egg.iv;
    heal(m);
    add(m);
    delete g.egg;
    save();
    draw();
    return notice("The egg hatched!", nameOf(m) + " joined you.");
  }
  if (t === "grass" && roll(100) < 25) {
    let id = !roll(50)
      ? 15
      : !roll(10)
        ? 9 + roll(3)
        : (g.zone +
            roll(4) +
            (night() ? 3 : 0) +
            (rain() ? 1 : 0) +
            (g.cave ? 4 : 0)) %
          9;
    return battle("wild", [create(id, 3 + g.zone * 2 + roll(3))]);
  }
  field();
}
let last = 0;
document.addEventListener("keydown", (e) => {
  let k = e.key.toLowerCase();
  if (ui.className !== "field") {
    if (k === "escape" && g && !g.battle) field();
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
  if (!e.repeat && ["e", " ", "enter"].includes(k)) act();
  if (k === "escape" || k === "m") menu();
});
window.onresize = () => {
  if (g) draw();
};
titleScreen();
const leaders =
  "Vale Ira Teo Moss Ada Ken Lark Eden Noor Kite Hana Fern Brook Gray Sid Rose Mara".split(
    " ",
  );
const clues = [
  "Ren lowers his voice. “I know that coat. Beat me and I’ll tell you where I saw it.”",
  "The missing register is blank. Hold it above a candle and a name appears. Mara signed herself in.",
  "Every ferry ticket bears a thumbprint. Mara bought passage for forty children. Only the ferryman returned.",
  "The furnace runs on strips of film. A little boy watches his mother’s face curl into smoke.",
  "You find a ledger. Every streetlight burns for one borrowed memory. The brightest district is the hospital.",
  "Ren admits he sold your address to the bell keeper. “My brother was on a ventilator. What would you have done?”",
  "Under a hospital pillow you find a letter. “I made them forget the children so no one could follow us.”",
  "The keeper gives you his key. His hands shake. “She built the bells. We only rang them.”",
  "Across the strait, a second set of bells answers. The ferryman whispers, “Rime remembers everything we lose.”",
  "Forty children wait at the pier. Each knows your name. One calls you the architect.",
  "The archives hold your plans for a city powered by grief. You signed the order to erase your part in it.",
  "Ren plays a recording of your voice. “One night without the bells and the floodgates fail.”",
  "Mara has been building a hand crank at the spillway. It takes forty people to hold it steady.",
  "The first trial fails. A bell cracks. Everyone remembers the same funeral at once.",
  "Ren offers to man the crank. He has written his brother’s name on both hands.",
  "Mara waits inside the final tower. “You promised we’d share the cost. Then you chose to forget me.”",
  "The last bell falls silent. Forty hands close around the crank. Mara gives you the hammer.",
];
function heal(m) {
  m.hp = max(m);
}
function add(m) {
  (g.team.length < 6 ? g.team : g.box).push(m);
}
function act() {
  let z = g.zone,
    l = 4 + 2 * z;
  switch (nearby()) {
    case "heal":
      g.team.forEach(heal);
      g.orbs = Math.max(12, g.orbs);
      save();
      return notice(
        "Rest house",
        "Your team is fully healed. Your supply of capture orbs is replenished.",
      );
    case "gym":
      if (!z) return nursery();
      if (z <= g.badges) return notice(leaders[z], clues[z]);
      return popup(
        "Leader " + leaders[z],
        types[z % 6] +
          " gym · Lv " +
          l +
          "<br>“The badge opens the road. The records stay between us.”",
        btn("Battle", "gym()", "gold") + btn("Leave", "field()"),
      );
    case "tower":
      return popup(
        "Battle Tower",
        "Win consecutive matches against rising odds. A defeat resets your streak.<br>Streak · " +
          g.streak,
        btn(
          "Fight",
          "battle('tower',[create(roll(12),g.team[0].lv+g.streak)])",
          "gold",
        ) +
          (g.team.filter((m) => m.hp).length > 1
            ? btn("Double battle", "doubles()")
            : "") +
          btn("Leave", "field()"),
      );
    case "npc":
      return popup(
        "Ren",
        z
          ? "“The records are in the gym. Look beyond the eastern roof for a path into the rock.”"
          : clues[0],
        btn(
          "Duel Ren",
          "battle('rival',[create(2*g.zone%12," + l + ")])",
          "gold",
        ) + btn("Leave", "field()"),
      );
    case "hole":
      Object.assign(
        g,
        g.cave ? { x: 26, y: 4, cave: false } : { x: 14, y: 14, cave: true },
      );
      return field();
    case "star":
      if (g.seals.includes(z))
        return notice("Silent stone", "The relic has gone cold.");
      if (g.seals.length === 2 && !g.legend)
        return battle("legend", [create(12 + (z % 3), l + 2)]);
      g.seals.push(z);
      save();
      return notice(
        "A stolen note",
        g.legend
          ? "The lost chord hums in your pocket."
          : "You hear a giant stir. Visit three different grotto relics to summon a guardian. " +
              g.seals.length +
              "/3",
      );
    default:
      menu();
  }
}
function gym() {
  battle(
    "gym",
    Array.from({ length: g.zone < 3 ? 1 : g.zone < 10 ? 2 : 3 }, (_, i) =>
      create((g.zone + i * 5) % 12, 4 + g.zone * 2),
    ),
  );
}
function nursery() {
  if (g.egg || g.team.length < 2)
    return notice(
      "Field lab",
      g.egg
        ? "The egg needs " + g.egg.wait + " more steps."
        : "Bring two companions to breed an egg.",
    );
  popup(
    "Field lab",
    "Breed your first two companions. The hatchling inherits the first species and the higher IV.",
    btn("Take egg", "egg()", "gold") + btn("Back", "field()"),
  );
}
function egg() {
  let [a, b] = g.team;
  g.egg = { id: a.id, iv: Math.max(a.iv, b.iv), wait: 75 };
  field();
}
function menu() {
  let goal =
    g.badges === 16
      ? "Choose what becomes of the bells."
      : g.zone <= g.badges
        ? "Follow the road east to " + towns[g.zone + 1] + "."
        : "Win the badge at " + towns[g.zone] + " gym, north of the road.";
  popup(
    towns[g.zone] + " · " + levels[g.mode],
    goal +
      "<br><small>" +
      g.orbs +
      " orbs · " +
      g.badges +
      " badges · " +
      g.seals.length +
      " relics · " +
      (unsafe ? "Save failed. Export now!" : "Autosaved locally") +
      "</small>",
    btn("Team & storage", "party()", "gold") +
      btn("Journal", "journal()") +
      btn("Travel", "travel()") +
      btn("Export save", "download()") +
      btn("Title", "titleScreen()") +
      btn("Resume", "field()"),
  );
}
function journal() {
  popup(
    "Field journal",
    clues[g.badges] +
      "<br><br><small>Fire beats Leaf beats Water beats Fire.<br>Shade beats Spark beats Stone beats Shade.<br>Look in tall grass at night or in rain. Find three cave relics to call a guardian. Nyxara roams all grass. Shiny odds are 1 in 256.</small>",
    (g.badges === 16 ? btn("The last bell", "ending()", "gold") : "") +
      btn("Back", "menu()"),
  );
}
function travel() {
  popup(
    "Rail pass",
    "Return to a connected town.",
    towns
      .slice(0, Math.min(17, g.badges + 2))
      .map((x, i) => btn(x, "warp(" + i + ")"))
      .join("") + btn("Back", "menu()"),
  );
}
function warp(zone) {
  Object.assign(g, { zone, x: 11, y: 9, cave: false });
  field();
}
function party() {
  const card = (m, i, stored) =>
    btn(
      pic(m) +
        nameOf(m) +
        " · " +
        m.lv +
        "<small>" +
        m.hp +
        "/" +
        max(m) +
        " HP</small>",
      stored ? "swap(" + i + ")" : "details(" + i + ")",
      "pick",
    );
  show(
    "<h2>Team</h2><div class=row>" +
      g.team.map((m, i) => card(m, i, false)).join("") +
      "</div><p>Storage · Select to exchange with lead</p><div class=row>" +
      g.box.map((m, i) => card(m, i, true)).join("") +
      "</div>" +
      btn("Back", "menu()"),
  );
}
function swap(i) {
  if (g.box[i].hp) {
    let old = g.team[0];
    g.team[0] = g.box[i];
    g.box[i] = old;
    save();
  }
  party();
}
function details(i) {
  let m = g.team[i];
  popup(
    nameOf(m),
    types[m.id % 6] +
      " · Lv " +
      m.lv +
      " · " +
      m.xp +
      "/3 XP<br>" +
      ["Steady", "Bold (+attack)", "Hardy (+HP)"][m.nature] +
      " · IV " +
      m.iv +
      " · EV " +
      m.ev +
      "<br>Ability · " +
      (m.id % 2 ? "Mend (+1 HP each turn)" : "Grit (+2 damage below half HP)") +
      "<br>Held · " +
      ["None", "Fang (+2 damage)", "Shell (−2 incoming)"][m.item],
    (m.hp ? btn("Lead", "lead(" + i + ")", "gold") : "") +
      btn("Change gear", "gear(" + i + ")") +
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
function doubles() {
  g.team.sort((a, b) => Number(!a.hp) - Number(!b.hp));
  g.battle = {
    kind: "tower",
    foes: g.team.slice(0, 2).map((m) => create(roll(12), m.lv + g.streak)),
    turn: 0,
    pair: true,
  };
  fight("Your second companion attacks their partner automatically.");
}
function battle(kind, foes) {
  g.battle = { kind, foes, turn: 0 };
  draw();
  fight();
}
const hits = ["Ember", "Torrent", "Vine", "Haunt", "Surge", "Quake"];
function fight(msg = "") {
  save();
  let b = g.battle,
    m = g.team[0],
    e = b.foes[0],
    wild = ["wild", "legend"].includes(b.kind);
  function stats(a) {
    return (
      "<div>" +
      nameOf(a) +
      " · " +
      a.lv +
      "<br>" +
      types[a.id % 6] +
      pic(a) +
      "<meter max=" +
      max(a) +
      " value=" +
      a.hp +
      "></meter>" +
      a.hp +
      "/" +
      max(a) +
      " HP</div>"
    );
  }
  show(
    "<h2>" +
      {
        wild: "Wild encounter",
        gym: "Leader " + leaders[g.zone],
        rival: "Ren",
        tower: "Battle Tower",
        legend: "Ancient guardian",
      }[b.kind] +
      "</h2><div class=arena>" +
      stats(m) +
      (b.pair && g.team[1]?.hp ? stats(g.team[1]) : "") +
      stats(e) +
      (b.pair && b.foes[1] ? stats(b.foes[1]) : "") +
      "</div><p class=log>" +
      (msg || "Choose a move.") +
      "</p><div class=row>" +
      [hits[m.id % 6], "Quick strike", "Stun", "Recover"]
        .map((x, i) => btn(x, "turn(" + i + ")", i === 0 ? "gold" : ""))
        .join("") +
      "</div><div class=row>" +
      (wild
        ? btn("Orb × " + g.orbs, "turn(4)") + btn("Run", "escapeFight()")
        : "") +
      (b.turn >= 2 && !b.power ? btn("Awaken", "turn(5)") : "") +
      g.team
        .slice(1)
        .map((a, i) =>
          a.hp ? btn("↔ " + nameOf(a), "turn(" + (6 + i) + ")") : "",
        )
        .join("") +
      "</div>",
  );
}
function escapeFight() {
  delete g.battle;
  field();
}
function turn(n) {
  let b = g.battle,
    e = b.foes[0],
    m = g.team[0],
    msg = "",
    stun = false;
  b.turn++;
  if (n === 4) {
    if (!g.orbs) {
      b.turn--;
      return fight("Rest in town for more orbs.");
    }
    g.orbs--;
    if (
      Math.random() <
      (0.22 + 0.77 * (1 - e.hp / max(e))) * (e.id >= 12 ? 0.65 : 1)
    ) {
      add(e);
      return win("Caught " + nameOf(e) + "!", true);
    }
    msg = "It broke free! ";
  } else if (n === 3) {
    m.hp = Math.min(max(m), m.hp + Math.ceil(max(m) * 0.4));
    msg = "Recovered. ";
  } else if (n === 5) {
    b.power = true;
    stun = true;
    msg = "Awakened! Damage ×1.6. ";
  } else if (n >= 6) {
    [g.team[0], g.team[n - 5]] = [g.team[n - 5], m];
    m = g.team[0];
    msg = "Go, " + nameOf(m) + "! ";
  } else {
    let a = m.id % 6,
      d = e.id % 6,
      eff = strong[a] === d ? 1.8 : strong[d] === a ? 0.55 : 1;
    let base =
      5 +
      m.lv +
      (m.evo ? 3 : 0) +
      (m.item === 1 ? 2 : 0) +
      (m.nature === 1 ? 1 : 0) +
      Math.floor(m.ev / 32) +
      (m.id % 2 === 0 && m.hp < max(m) / 2 ? 2 : 0);
    let damage = Math.ceil(base * [eff, 0.85, 0.48][n] * (b.power ? 1.6 : 1));
    e.hp = Math.max(0, e.hp - damage);
    stun = n === 2 && roll(2) === 0;
    msg =
      (n === 0 && eff > 1 ? "Effective! " : "") +
      damage +
      " damage. " +
      (stun ? "Stunned! " : "");
    if (!e.hp) {
      b.foes.shift();
      if (!b.foes.length) return win("Victory!");
      return fight("Next opponent!");
    }
  }
  if (b.pair && g.team[1]?.hp) {
    let ally = g.team[1],
      other = b.foes[1] || e;
    other.hp = Math.max(0, other.hp - ally.lv - 4);
    if (!other.hp) {
      b.foes.pop();
      if (!b.foes.length) return win("Victory!");
    } else if (other !== e) {
      ally.hp = Math.max(0, ally.hp - Math.ceil(3 + other.lv * 0.7));
      if (!ally.hp && g.mode === 3) g.team.splice(1, 1);
    }
  }
  if (!stun) {
    let mult = strong[e.id % 6] === m.id % 6 ? 1.35 : 1;
    let damage = Math.max(
      1,
      Math.round(
        (3 + e.lv * 0.69 + roll(3)) * [0.65, 1, 1.28, 1.28][g.mode] * mult,
      ) - (m.item === 2 ? 2 : 0),
    );
    m.hp = Math.max(0, m.hp - damage);
    msg += "Took " + damage + ".";
  }
  if (!m.hp) {
    if (g.mode === 3) g.team.shift();
    if (!g.team.some((a) => a.hp)) {
      if (g.mode === 3) {
        localStorage.removeItem(key);
        localStorage.removeItem(key + ".bak");
        g = null;
        return popup(
          "The bells claim you",
          "Your Hardcore journey ends here.",
          btn("Title", "titleScreen()"),
        );
      }
      delete g.battle;
      g.streak = 0;
      g.team.forEach(heal);
      Object.assign(g, { x: 6, y: 8, cave: false });
      save();
      draw();
      return notice(
        "Defeat",
        "The rest house took you in. Your companions have recovered.",
      );
    }
    g.team.unshift(
      g.team.splice(
        g.team.findIndex((a) => a.hp),
        1,
      )[0],
    );
    msg = "Go, " + nameOf(g.team[0]) + "!";
  } else if (m.id % 2) m.hp = Math.min(max(m), m.hp + 1);
  fight(msg);
}
function win(text, caught = false) {
  let kind = g.battle.kind;
  delete g.battle;
  if (kind === "legend") {
    g.legend = true;
    g.seals.push(g.zone);
  }
  if (kind === "tower") g.streak++;
  if (kind === "rival")
    text +=
      " Ren points east. “I saw Mara boarding a prison ferry. She was carrying the keys.”";
  if (kind === "gym") {
    g.badges = g.zone;
    text += " Badge " + g.badges + "/16<br>" + clues[g.zone];
  }
  for (let m of g.team) {
    if (!m.hp || m.lv === 100) continue;
    m.xp += kind === "gym" ? 6 : caught ? 1 : 2;
    m.ev = Math.min(252, m.ev + 3);
    while (m.xp >= 3 && m.lv < 100) {
      m.xp -= 3;
      m.lv++;
      m.hp += 3;
      if (m.lv >= 12 && m.id < 12 && !m.evo) {
        text += "<br>" + nameOf(m) + " evolved!";
        m.evo = true;
        m.hp += 9;
      }
    }
  }
  save();
  if (kind === "gym" && g.badges === 16) return ending();
  notice(kind === "gym" ? "Badge earned" : "Battle over", text);
}
function ending(choice = g.ending) {
  if (!choice)
    return popup(
      "The last bell",
      clues[16],
      btn("Break it", "ending(1)") +
        btn("Ring it", "ending(2)") +
        (g.legend ? btn("Call the guardian", "ending(3)") : ""),
    );
  g.ending = choice;
  save();
  notice(
    "Epilogue",
    [
      "",
      "You shatter the bell. The lower streets flood before the crank catches. At dawn the survivors read out every missing name. Yours comes last.",
      "You ring it once. The water recedes. A stranger in a familiar coat asks why you are crying.",
      "The guardian answers with the stolen chord. For the first time the floodgates lift on a song freely given. Mara takes your hand. Neither of you forgets.",
    ][choice],
  );
}
