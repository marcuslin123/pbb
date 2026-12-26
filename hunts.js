// The clock only advances on the island. Battles and reading never cost time.
const curseSheet = asset("fx/curses.webp");
const firstCurse = names.length;
for (const [name, a, b] of [
  ["Rootling", "Thorn Trap", "Briar Crush"],
  ["Lantern Maw", "False Light", "Bonfire"],
  ["Marrow Crab", "Shell Snap", "Undertow"],
  ["Rime Fox", "Snowblind", "Winter Fang"],
  ["Dream Eater", "Sleep Dust", "Moon Scales"],
  ["Last Conductor", "Ticket Punch", "End of the Line"],
]) {
  fighters.push(names.length);
  names.push(name);
  profiles.push([
    [a, "bind"],
    [b, "burst"],
  ]);
}
const species = [72, 73, 74, 75, 76, 77, 24, 25, 26, 27];
const habitats = [
  ["Bamboo woods", 72, 76, 26, 430, 320],
  ["Snow ridge", 75, 73, 25, 605, 190],
  ["East ward", 73, 76, 24, 980, 405],
  ["Wisteria", 76, 72, 26, 275, 810],
  ["Coast", 74, 73, 27, 935, 870],
  ["Lowlands", 72, 74, 24, 680, 745],
];
function biome(x = g.x, y = g.y) {
  if (y < 235 && x > 420 && x < 875) return 1;
  if (x < 485 && y >= 740) return 3;
  if (y > 850) return 4;
  if (x > 860) return 2;
  if (y < 480 && x < 610) return 0;
  return 5;
}
function night() {
  return g.hunt.time < 360 || g.hunt.time >= 1080;
}
function timeText() {
  let t = g.hunt.time;
  return (
    (night() ? "☾ " : "☀ ") +
    String(Math.floor(t / 60)).padStart(2, "0") +
    ":" +
    String(t % 60).padStart(2, "0")
  );
}
function wildGround() {
  return (
    !g.room &&
    Math.hypot(g.x - 615, g.y - 580) > 112 &&
    !(g.x > 155 && g.x < 455 && g.y > 460 && g.y < 660) &&
    !points().some((p) => distance(p) < 25) &&
    !nearby()
  );
}
function pool(zone, dark) {
  if (g.hunt.tasks[6] === 3 && zone === 2 && dark) return [[77, 100]];
  let [, a, b, c] = habitats[zone];
  return dark
    ? [
        [b, 48],
        [a, 30],
        [77, 14],
        [c, 8],
      ]
    : [
        [a, 74],
        [b, 24],
        [c, 2],
      ];
}
function initHunt() {
  let date = new Date();
  g.hunt ??= {
    time: date.getHours() * 60 + date.getMinutes(),
    grace: 18,
    record: species.map(() => 0),
    tasks: jobs.map(() => 0),
    track: -1,
    points: 0,
    choice: 0,
  };
}
function validHunt(h, num) {
  return (
    !h ||
    (num(h.time, 1439) &&
      num(h.grace, 100) &&
      num(h.points, 1e9) &&
      num(h.choice, 2) &&
      (h.track === -1 || num(h.track, jobs.length - 1)) &&
      Array.isArray(h.tasks) &&
      h.tasks.length === jobs.length &&
      h.tasks.every((v, i) => num(v, jobs[i].steps.length + 2)) &&
      Array.isArray(h.record) &&
      h.record.length === species.length &&
      h.record.every((v) => num(v, 1e9)) &&
      (h.sighting == null || species.includes(h.sighting)))
  );
}
function tryEncounter() {
  if (g.room) return false;
  let h = g.hunt;
  h.time = (h.time + 2) % 1440;
  if (h.grace) {
    h.grace--;
    return false;
  }
  if (!wildGround() || roll(100) >= (night() ? 5 : 3)) return false;
  let r = roll(100);
  h.sighting = pool(biome(), night()).find(
    ([, weight]) => (r -= weight) < 0,
  )[0];
  h.grace = 24;
  step = null;
  draw();
  save();
  sighting();
  return true;
}
function grade(id) {
  return id < firstCurse
    ? "Special grade"
    : id === 77
      ? "Rare · Midnight"
      : "Field curse";
}
function sighting() {
  let id = g.hunt.sighting;
  if (!id) return field();
  stopWalk();
  releaseDirection();
  show(
    '<section class="sighting"><small>' +
      habitats[biome()][0] +
      "　" +
      timeText() +
      "</small>" +
      pic(id) +
      '<div class="rarity">' +
      grade(id) +
      "</div><h2>" +
      names[id] +
      "</h2><p>" +
      profiles[id].map((a) => a[0]).join("　·　") +
      "</p><div class=row>" +
      btn("Exorcise", "engage()", "gold") +
      btn("Slip away", "field()") +
      "</div></section>",
    "modal encounter",
  );
}
function engage() {
  let id = g.hunt.sighting;
  if (!id || g.battle) return;
  delete g.hunt.sighting;
  battle(false, id);
}
function rest() {
  g.hunt.time = night() ? 420 : 1140;
  field();
}
function fieldNotes() {
  let z = biome(...outside()),
    h = g.hunt;
  show(
    '<div class="ledger"><small>FIELD GUIDE　/　' +
      timeText() +
      "</small><h2>Curse sightings</h2><p>" +
      (g.room
        ? "Indoors · Safe"
        : habitats[z][0] + (wildGround() ? " · Exposed" : " · Sheltered")) +
      "　·　" +
      h.record.filter(Boolean).length +
      "/10 defeated</p><div class=row>" +
      btn(night() ? "Rest until 07:00" : "Rest until 19:00", "rest()", "gold") +
      btn("Quests", "questLog()") +
      btn("Back", "field()") +
      "</div><p>Walk outside the school and court. Night runs from 18:00 to 06:00. Pick a region for walking directions. Percentages show which curse you’ll meet when one appears.</p>" +
      habitats
        .map(
          ([label], i) =>
            '<div class="habitat">' +
            btn(label, "markRegion(" + i + ")", z === i ? "next" : "") +
            "<div>" +
            pool(i, night())
              .map(
                ([id, w]) => "<span>" + names[id] + " <b>" + w + "%</b></span>",
              )
              .join(" ") +
            "</div></div>",
        )
        .join("") +
      "<h3>Exorcisms · " +
      h.points +
      " marks</h3><div class=collection>" +
      species
        .map(
          (id, i) =>
            "<div>" +
            pic(id) +
            names[id] +
            "<small> × " +
            h.record[i] +
            "</small></div>",
        )
        .join("") +
      "</div><p>Each 4 marks adds 1 maximum HP, up to 10. Rare curses award 2 marks and special grades award 3.</p></div>",
  );
}
function markRegion(i) {
  g.pin = "hunt" + i;
  g.hunt.track = -1;
  field();
}
function regionTarget(i) {
  let [label, , , , x, y] = habitats[i];
  return { x, y, label, type: "Hunt" };
}
function patrolResult(b, win) {
  let h = g.hunt,
    m = g.team[0],
    id = b.foes[0].id;
  let msg = "Shoko got you out. The trail is quiet for a while.";
  if (win) {
    let marks = id < firstCurse ? 3 : id === 77 ? 2 : 1;
    if (h.choice === 2) marks *= 2;
    h.record[species.indexOf(id)]++;
    h.points += marks;
    msg =
      names[id] +
      " defeated · +" +
      marks +
      " marks<br>" +
      progressTasks("hunt", biome());
    if (
      Math.floor(h.points / 4) > Math.floor((h.points - marks) / 4) &&
      h.points - marks < 40
    )
      msg += "<br>Maximum HP +1";
  }
  m.hp = max(m);
  save();
  draw();
  popup(
    win ? "Exorcism complete" : "Retreat",
    msg,
    btn("Continue", "field()", "gold") + btn("Field guide", "fieldNotes()"),
  );
}
function supportReady() {
  let b = g.battle;
  return b.wild && !b.assisted && g.bonds[g.partner] >= 1 && b.turn >= 1;
}
function supportLabel() {
  return ["Yuji · Extra hit", "Megumi · Shield", "Nobara · +2 energy"][
    g.partner
  ];
}
async function support() {
  if (busy || !supportReady()) return;
  busy = true;
  try {
    let b = g.battle,
      id = g.partner,
      e = b.foes[0];
    await animateMove(id, e.id, 0, false, true);
    b.assisted = true;
    let rank = g.bonds[id];
    if (id === 0) {
      e.hp = Math.max(1, e.hp - 9 - 2 * rank);
      b.msg =
        "Yuji leaves an opening · " +
        (9 + 2 * rank) +
        " damage (cannot finish)";
    }
    if (id === 1) {
      b.power = Math.max(0, b.power - 8 - 2 * rank);
      b.msg = "Megumi shields the next hit.";
    }
    if (id === 2) {
      b.energy = Math.min(6, b.energy + 2);
      e.hp = Math.max(1, e.hp - 3 - rank);
      b.msg = "Nobara pins the curse · +2 energy";
    }
    fight();
  } finally {
    busy = false;
  }
}
function wildTip(id, k, tip) {
  if (k === 3 && [72, 26].includes(id))
    return "Root drain · Interrupt to stop 8 HP recovery.";
  if (k === 3 && [76, 24].includes(id))
    return "Mind theft · Interrupt or lose 2 energy.";
  if (k === 1 && [74, 27].includes(id))
    return "Shell · Break the guard for 8 extra damage.";
  if (k === 2 && [73, 25].includes(id))
    return "Flare · Counter to reflect 6 extra damage.";
  if (k === 0 && id === 75) return "Ice · Counter to avoid losing 1 energy.";
  if (id === 77)
    return "Last train · Each turn adds 2 damage to the next attack.";
  return tip;
}
function campfire() {
  const id = g.partner,
    rank = g.bonds[id],
    chapter = rank >= 4 ? 2 : rank >= 2 ? 1 : 0;
  const lines = [
    [
      "I always buy three buns. Today I bought four. I stood there holding the bag like an idiot, trying to remember who liked red bean.",
      "Ren split his lunch with me the day I got here. Weird how you can remember a taste before a face.",
      "Let’s buy four tomorrow. I’ll wait on the platform with you until he comes.",
    ],
    [
      "My dogs keep sitting by an empty bench. They won’t move until I tell them he’s gone. I don’t even know who I mean.",
      "One of them brought back a glove. It smells like the wooden practice swords. There’s an R stitched inside.",
      "You used to rush ahead. Lately you wait for me. Ren did that too. I think that’s how the dogs knew to trust you.",
    ],
    [
      "There’s a photograph in my wallet with a space between us. Whoever took it must have been terrible at framing.",
      "I held a nail to that photograph and it pulled toward the station. Someone’s still connected to it.",
      "I’m keeping the picture. We’ll take another one on the platform, and this time I’m setting the timer.",
    ],
  ];
  let line = lines[id][chapter];
  if (g.hunt.choice)
    line = [
      "He ate two buns. I knew we should’ve bought five.",
      "The dogs finally left the bench. He took them to the beach.",
      "Look. He blinked in the new photo. I’m keeping both.",
    ][id];
  popup(
    "After practice · " + names[id],
    pic(id) +
      "<br>“" +
      line +
      "”<br><br><b>Bond " +
      rank +
      "/5</b><br>" +
      (rank ? "From turn two, once per hunt · " : "Reach bond 1 to unlock · ") +
      [
        "Double impact deals up to " + (9 + 2 * rank) + " damage.",
        "Shadow cover reduces incoming damage by " + (8 + 2 * rank) + ".",
        "Nail trap restores 2 energy and deals up to " +
          (3 + rank) +
          " damage.",
      ][id],
    btn("Squad", "squad()") + btn("Head out", "field()", "gold"),
  );
}
