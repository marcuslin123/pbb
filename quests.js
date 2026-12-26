// Each case advances on a concrete world event. State 0 is unaccepted,
// 1..N are objectives, N+1 is a return visit, N+2 is resolved.
const jobs = [
  {
    title: "The seventh pulse",
    giver: 36,
    home: -1,
    pitch:
      "Six students came back from the woods. My monitor recorded seven heartbeats. Bring me a sample from a forest curse, then check the school’s old practice blades.",
    steps: [
      ["hunt", 0, "Defeat a curse in the bamboo woods"],
      ["inspect", 0, "Examine the sword rack in the dojo"],
    ],
    reveal:
      "Shoko holds the blade to the light. “Ren. I stitched that name onto a uniform myself. Why did I forget doing it?”",
    prize: "First aid · Medkits heal 10% more HP",
  },
  {
    title: "One seat empty",
    giver: 39,
    home: 0,
    pitch:
      "I made seven training dolls. Every morning one turns to face the station. Win a team duel so I can watch what it copies, then check the ticket machine.",
    steps: [
      ["pair", 0, "Win a team duel with Yaga in the dojo"],
      ["inspect", 3, "Check the city station ticket machine"],
    ],
    reveal:
      "Yaga winds the seventh doll. It takes your hand. “It learned that from Ren. He’d never let a first-year walk home alone.”",
    prize: "Teamwork · Both classmates gain a bond rank",
  },
  {
    title: "The train at 00:00",
    giver: 37,
    home: 3,
    pitch:
      "Someone keeps punching the same ticket after the last train. I’ve heard my own voice calling the stops. Find out what rides the night train.",
    steps: [
      ["hunt", 2, "Defeat an East ward curse at night", true],
      ["inspect", 1, "Read the snow library field notes"],
    ],
    reveal:
      "Ijichi lines up the punched holes. “That isn’t a route. It’s a ward. Every midnight it trades one memory of Ren for another day of protection.”",
    prize: "Night watch · +1 starting energy on night hunts",
  },
  {
    title: "A cup for two",
    giver: 38,
    home: 4,
    pitch:
      "My old dorm mate’s favorite tea keeps appearing here. Please brew a fresh pot. Follow the steam into the grove and bring back whatever answers.",
    steps: [
      ["inspect", 4, "Brew tea at the Moon teahouse"],
      ["hunt", 3, "Defeat a curse in Wisteria"],
    ],
    reveal:
      "Akari reads the steam. “Ren used to leave a cup outside my door before every exam. The ward kept the island safe. He never agreed to be forgotten.”",
    prize: "Tea ceremony · Counter reflects 4 extra damage",
  },
  {
    title: "The lighthouse keeper",
    giver: 9,
    home: 5,
    pitch:
      "The light flashes once for every student on the island. Tonight it flashed once too often. Check the lens, then follow the signal down the coast.",
    steps: [
      ["inspect", 5, "Look through the lighthouse telescope"],
      ["hunt", 4, "Defeat a coastal curse"],
    ],
    reveal:
      "Nanami opens the keeper’s log. “Ren’s signature was forged. The committee needed a volunteer, so they invented one.” He hands you the ledger.",
    prize: "Overtime · +3 damage after turn five",
  },
  {
    title: "A name in the snow",
    giver: 43,
    home: 1,
    pitch:
      "The class register has a blank line that never dries. Hunt on the ridge, then carry the ink to the fox shrine. It might show us who was erased.",
    steps: [
      ["hunt", 1, "Defeat a curse on Snow ridge"],
      ["inspect", 2, "Offer incense in the fox shrine"],
    ],
    reveal:
      "The ink settles into a single sentence. “When the bell rings, say my name.” Kusakabe folds the paper into your palm.",
    prize: "Steady hands · +5 maximum HP",
  },
  {
    title: "The missing minute",
    giver: 19,
    home: 2,
    pitch:
      "You’ve gathered enough memories to call Ren back. The ward will break unless someone carries it. Ask your partner to stand with you, then find the train’s shadow.",
    steps: [
      ["pair", 0, "Win a team duel in the school dojo"],
      ["inspect", 3, "Use the station machine at night", true],
      [
        "hunt",
        2,
        "Defeat the curse carrying Ren’s ticket in East ward at night",
        true,
      ],
    ],
    reveal:
      "The bell stops halfway through its last note. The shrine floor gives way to a vision of the platform. Ren is waiting there, his hand outstretched. You have one minute to decide who will carry the ward.",
    prize: "Share the ward for +6 HP or break it for double hunt marks.",
  },
];
const done = (i) => g.hunt.tasks[i] === jobs[i].steps.length + 2;
const ready = (i) => g.hunt.tasks[i] === jobs[i].steps.length + 1;
const unlocked = (i) =>
  i !== 6 || jobs.slice(0, 6).filter((_, j) => done(j)).length >= 3;
const objective = (i) => jobs[i].steps[g.hunt.tasks[i] - 1];
function objectiveText(i) {
  let j = jobs[i];
  if (done(i)) return "Complete";
  if (!unlocked(i)) return "Resolve three cases to unlock";
  if (!g.hunt.tasks[i] || ready(i))
    return (
      (ready(i) ? "Return to " : "Talk to ") +
      names[j.giver] +
      " · " +
      (j.home < 0 ? "Infirmary" : doors[j.home][2])
    );
  return objective(i)[2];
}
function questGoal(i) {
  let job = jobs[i],
    step = objective(i);
  if (step?.[0] === "hunt") return regionTarget(step[1]);
  let k = step ? step[1] : job.home;
  return k < 0 ? points().find((p) => p.type === "Shoko") : entry()[k];
}
function questFor(id) {
  return jobs.findIndex((j) => j.giver === id);
}
function questSign(id) {
  let i = questFor(id);
  return i < 0 || !unlocked(i) || done(i)
    ? ""
    : ready(i)
      ? "◆ "
      : g.hunt.tasks[i]
        ? "• "
        : "! ";
}
function offer(id) {
  let i = questFor(id);
  return i < 0
    ? ""
    : btn(
        (done(i) ? "✓ " : ready(i) ? "Report · " : "Quest · ") + jobs[i].title,
        "caseFile(" + i + ")",
        !done(i) && unlocked(i) ? "next" : "",
      );
}
function caseFile(i) {
  let j = jobs[i],
    status = g.hunt.tasks[i];
  let story = ready(i) || done(i) ? j.reveal : "“" + j.pitch + "”";
  if (i === 6 && done(i)) story = epilogue();
  if (!unlocked(i))
    story =
      "The shrines keep the island safe. Bring me three witnesses who remember the cost.";
  let controls = btn("Leave", "field()");
  if (unlocked(i) && !done(i)) {
    if (ready(i))
      controls =
        (i === 6
          ? btn("Share the ward", "turnIn(6,1)", "gold") +
            btn("Break the ward", "turnIn(6,2)")
          : btn("Turn in", "turnIn(" + i + ")", "gold")) + controls;
    else
      controls =
        btn(
          status ? "Track" : "Accept quest",
          "acceptCase(" + i + ")",
          "gold",
        ) + controls;
  }
  popup(
    j.title,
    pic(j.giver) +
      "<br><b>" +
      names[j.giver] +
      "</b><br>" +
      story +
      "<br><br>" +
      (done(i) ? "✓ " : objectiveText(i) + "<br>") +
      j.prize,
    controls,
  );
}
function acceptCase(i) {
  if (nearby()?.id !== jobs[i].giver || !unlocked(i) || done(i)) return;
  g.hunt.tasks[i] ||= 1;
  track(i);
}
function track(i) {
  g.pin = null;
  g.hunt.track = i;
  field();
}
function epilogue() {
  return g.hunt.choice === 1
    ? "Ren steps off the train. Each student takes a thread of the ward. At dawn the bell rings seven times. Nobody loses a name again."
    : "The ward shatters. Ren steps onto the beach and sees the sunrise for the first time in years. The island needs patrols now. He takes the first shift.";
}
function turnIn(i, choice = 0) {
  if (!ready(i) || nearby()?.id !== jobs[i].giver) return;
  let h = g.hunt;
  h.tasks[i]++;
  if (h.track === i) h.track = -1;
  if (choice) h.choice = choice;
  for (let id of [0, 1, 2])
    if (id === g.partner || (i === 1 && id !== g.team[0].id))
      g.bonds[id] = Math.min(5, g.bonds[id] + 1);
  save();
  popup(
    jobs[i].title,
    (choice
      ? epilogue() +
        "<br>" +
        (choice === 1
          ? "Shared ward · +6 maximum HP"
          : "Open island · Double marks on all hunts")
      : jobs[i].prize) +
      "<br><br>" +
      pic(g.partner) +
      "<br>" +
      names[g.partner] +
      " · Bond " +
      g.bonds[g.partner] +
      "/5<br>Visit Squad to talk and check your assist.<br>“" +
      [
        "We’ll bring everyone home this time.",
        "If the trail goes cold, my dogs will find it.",
        "Next time someone erases a name, I’m bringing a hammer.",
      ][g.partner] +
      "”<br>" +
      (unlocked(6) && !h.tasks[6] ? "New lead · Visit the fox shrine." : ""),
    btn("Continue", "field()", "gold") + btn("Casebook", "questLog()"),
  );
}
function progressTasks(type, where) {
  let report = "";
  jobs.forEach((j, i) => {
    let s = objective(i);
    if (!s || s[0] !== type || s[1] !== where || (s[3] && !night())) return;
    g.hunt.tasks[i]++;
    report += "<br><b>" + j.title + "</b> · " + objectiveText(i);
  });
  return report;
}
function questLog() {
  let h = g.hunt;
  show(
    '<div class="ledger"><small>CASEBOOK　/　' +
      timeText() +
      "</small><h2>The missing minute</h2><p>Every night, the island clock skips a minute. Resolve three cases to unlock the final witness at the fox shrine.</p><div class=row>" +
      btn("Resume", "field()", "gold") +
      btn("Main story", "track(-1)") +
      btn("Field guide", "fieldNotes()") +
      "</div>" +
      jobs
        .map(
          (j, i) =>
            "<article><div>" +
            pic(j.giver) +
            "</div><div><b>" +
            j.title +
            "</b><br>" +
            objectiveText(i) +
            "<br><small>" +
            (done(i) ? (i === 6 ? epilogue() : j.reveal) : j.prize) +
            "</small></div>" +
            (done(i) || !unlocked(i)
              ? ""
              : btn(
                  h.track === i ? "Tracked" : h.tasks[i] ? "Track" : "Find",
                  "track(" + i + ")",
                  h.track === i ? "next" : "",
                )) +
            "</article>",
        )
        .join("") +
      "</div>",
  );
}
