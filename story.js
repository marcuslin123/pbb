const seconds = [4, 5, 6, 7, 13, 14, 17],
  thirds = [12, 15, 16, 20, 21];
function shuffle(a) {
  let b = a.slice();
  for (let i = b.length - 1; i; i--) {
    let j = roll(i + 1);
    [b[i], b[j]] = [b[j], b[i]];
  }
  return b;
}
// Each draw belongs to the save, including optional challenges.
const sites = [
  [615, 545, "Exchange Court"],
  [325, 635, "School gate"],
  [485, 330, "Bamboo meadow"],
  [1010, 645, "Station square"],
  [245, 910, "Wisteria Hall"],
  [1040, 275, "Autumn shrine"],
  [585, 1055, "Fishing port"],
  [655, 180, "Snow temple"],
  [615, 575, "Finals court"],
  [1115, 950, "Breakwater"],
  [615, 585, "Exchange Court"],
];
const chapters = [
  "Check in with Gojo",
  "Win your opening duel",
  "Win two qualifying bouts",
  "Win two qualifying bouts",
  "Win two qualifying bouts",
  "Beat both third-years",
  "Beat both third-years",
  "Win the semifinal",
  "Win the Exchange Cup",
  "Break the curtain",
  "Return to Gojo",
];
const scenes = [
  "Gojo flicks a paper slip across the courtyard. “You drew a second-year. They’ve watched you train. Show them something new.”",
  "Your opponent stamps your card. Three judges raise flags across the island. Win at any two of the meadow, station and pagoda to qualify.",
  "A judge hands you a seal. It ticks like a little clock. Under the wax, a seventh name has been scratched out.",
  "Two seals lock together. A third-year whistles from the shrine steps. “You made the cut. See you and the harbor captain in round two.”",
  "",
  "The wind shifts. A black thread unspools from the back of the judge’s flag and snakes out toward the sea.",
  "Both captains sign your card. The temple bell sounds. You’ve drawn the last seeded student on the mountain.",
  "From the snowline you can see the whole island. A black ring is closing around the harbor. The referee calls you down for the final.",
  "Your opponent catches the trophy before it hits the stones. Roots burst through the podium. The students sprint for the port. Follow the black thread to the lighthouse.",
  "The roots loosen. Beneath them you find the missing judges’ flags. Everyone is safe. Gojo is waiting at the court.",
  "Gojo hands you the cracked cup. “You can keep it. Or we can melt it down and make everyone a medal.”",
];
function phase(s = g) {
  let n = s.wins.length;
  return n <= 3 ? n : n + 1;
}
function active() {
  let p = phase();
  return (
    p === 2 || p === 3
      ? [2, 3, 4]
      : p === 5 || p === 6
        ? [5, 6]
        : p > 10
          ? []
          : [p]
  ).filter((i) => !g.wins.includes(i));
}
const extras = [
  [265, 295, "Waterfall", "Charm"],
  [765, 805, "Mill", "Charm"],
  [985, 1115, "Pier", "Charm"],
  [275, 590, "Infirmary", "Shoko"],
  [725, 970, "Duel circuit", "Challenge"],
  [565, 755, "Rice fields", "Spar"],
  [905, 800, "Coastal grove", "Spar"],
  [470, 675, "Maples", "Spar"],
];
function points() {
  return [
    ...active().map((i) => ({
      i,
      x: sites[i][0],
      y: sites[i][1],
      label: sites[i][2],
      id: g.draw[i],
      main: true,
    })),
    ...entry(),
    ...extras.flatMap(([x, y, label, type], j) =>
      g.found.includes(j)
        ? []
        : [
            {
              x,
              y,
              label,
              type,
              j,
              id: j === 3 ? 36 : j === 4 ? 18 : j > 4 ? g.rivals[j - 5] : null,
            },
          ],
    ),
  ];
}
const distance = (p) => Math.hypot(g.x - p.x, g.y - p.y);
function nearby() {
  return (g.room ? locals() : [...points(), ...patrols, ...traces()])
    .filter((p) => distance(p) <= (g.room ? 30 : p.k != null ? 12 : 16))
    .sort((a, b) => distance(a) - distance(b))[0];
}
function target() {
  if (g.hunt.track >= 0) return questGoal(g.hunt.track);
  if (/^hunt[0-5]$/.test(g.pin)) return regionTarget(+g.pin[4]);
  let list = points();
  return list.find((p) => p.label === g.pin) || list[0];
}
function place() {
  if (g.room) return doors[g.room - 1][2];
  let p = points().find((p) => distance(p) < 42);
  if (p) return p.label;
  return g.y < 240
    ? "Snow ridge"
    : g.y < 430
      ? g.x < 575
        ? "Bamboo falls"
        : g.x > 825
          ? "Autumn shrine"
          : "North pass"
      : g.y > 905
        ? g.x < 400
          ? "Wisteria Hall"
          : g.x > 860
            ? "Breakwater"
            : "Fishing port"
        : g.x < 445
          ? g.y > 700
            ? "Wisteria grove"
            : "Jujutsu High"
          : g.x > 855
            ? "City ward"
            : g.y > 680
              ? "Rice fields"
              : "Exchange Court";
}
function year(id) {
  return seconds.includes(id)
    ? "Second year"
    : thirds.includes(id)
      ? "Third year"
      : "Special grade";
}
function act() {
  let p = nearby();
  if (!p) return journal();
  if (g.room || p.talk || p.k != null || p.secret != null) return discover(p);
  if (p.main && (p.i === 0 || p.i === 10)) {
    if (p.i === 10)
      return popup(
        "Closing ceremony",
        pic(71) + "<br>" + scenes[10],
        btn("Keep the cup", "finish(1)", "gold") +
          btn("Share the medals", "finish(2)"),
      );
    g.wins.push(0);
    g.pin = null;
    save();
    return popup(
      "Tokyo × Kyoto",
      pic(71) +
        "<br>" +
        scenes[0] +
        "<br><br>Walk west to the school gate. Your draw is <b>" +
        names[g.draw[1]] +
        "</b>. Walk north through the gate to enter the dojo for team training. Shoko has a case near the gate. Look for ! markers or open Quests.",
      btn("Head out", "field()", "gold"),
    );
  }
  if (p.type === "Charm") {
    g.found.push(p.j);
    g.pin = null;
    save();
    return popup(
      "Protection charm",
      "Max HP increased by 3 for the rest of this event.",
      btn("Continue", "field()", "gold"),
    );
  }
  if (p.type === "Shoko")
    return popup(
      "Shoko Ieiri",
      pic(36) +
        "<br>“I’ll patch you up between rounds. There are three protective charms on the island. Try the waterfall, the old mill and the end of the pier.”",
      offer(36) + btn("Map", "journal()", "gold") + btn("Back", "field()"),
    );
  let id = p.j === 4 ? g.champion : p.id;
  popup(
    (p.j === 4 ? "Circuit " + (g.streak + 1) : year(id)) + " · " + names[id],
    pic(id) +
      "<br>" +
      profiles[id].map((a) => a[0]).join("  /  ") +
      "<br><br>" +
      (p.i === 1
        ? "Read the red intent before moving. Counter heavy attacks and use a technique against a guard. Repeating a move leaves you open."
        : p.i === 9
          ? "Hanami has the harbor trapped. Stop the roots before the last boat sinks."
          : p.main
            ? "Official match · Full health on entry"
            : "Practice bout · Win to earn a training point (max 3)."),
    btn("Fight", "battle()", "gold") +
      (!p.main ? btn("Team duel", "battle(true)") : "") +
      btn("Back", "field()"),
  );
}
function finish(n) {
  g.wins.push(10);
  g.ending = n;
  g.pin = null;
  save();
  popup(
    "Exchange champion",
    (n === 1
      ? "Your name is etched into the cup. Next year, the rookies will draw you."
      : "At roll call, every student wears a sliver of the cup. Even the rivals who tried to knock you out.") +
      (g.hunt.choice
        ? "<br><br>" + epilogue()
        : "<br><br>The clock skips a minute. Someone is still missing. Check your casebook."),
    btn("Free roam", "field()", "gold"),
  );
}
function journal() {
  let list = points();
  show(
    '<div class=atlas><div class=isle><img src="island.webp">' +
      list
        .map(
          (p, i) =>
            '<button class="' +
            (p.main ? "mission" : "") +
            '" style="left:' +
            p.x / 12.54 +
            "%;top:" +
            p.y / 12.54 +
            '%" onclick="pin(' +
            i +
            ')">' +
            (i + 1) +
            "</button>",
        )
        .join("") +
      '<span style="left:' +
      outside()[0] / 12.54 +
      "%;top:" +
      outside()[1] / 12.54 +
      '%">◆</span></div><div><h2>Island map</h2><small>◆ You　 Pick a walking route</small>' +
      list
        .map((p, i) =>
          btn(
            i + 1 + "　" + p.label + " · " + (p.main ? names[p.id] : p.type),
            "pin(" + i + ")",
            p.main ? "gold" : "",
          ),
        )
        .join("") +
      btn("Close", "field()") +
      "</div></div>",
  );
}
function pin(i) {
  g.hunt.track = -1;
  g.pin = points()[i].label;
  field();
}
function menu() {
  popup(
    "Exchange Event",
    names[g.team[0].id] +
      " · " +
      levels[g.mode] +
      "<br>" +
      (chapters[phase()] || "Champion") +
      " · " +
      g.found.length +
      "/3 charms · " +
      g.training +
      "/3 training<br>Best circuit streak " +
      g.best,
    btn("Resume", "field()", "gold") +
      btn("Quests", "questLog()", "next") +
      btn("Field guide", "fieldNotes()") +
      btn("Squad", "squad()") +
      btn("Discoveries", "discoveries()") +
      btn("Map", "journal()") +
      btn("Effects · " + modeName(), "cycleEffects();menu()") +
      btn("Walk speed ×" + speed, "speed=3-speed;menu()") +
      btn("Export", "download()") +
      btn("Title", "titleScreen()"),
  );
}
