// Chapter n opens after n-1 barriers. No separate quest counter to drift out of sync.
const cases = [
  null,
  [
    "Two Makis",
    "Maki’s at the red gate. I can see her from here. So why is she also on the phone asking us to let her out?",
    "Defeat the copy and free Maki.",
  ],
  [
    "The second clap",
    "Maki checks the call log. “Todo called her too. His last message was a recording of two claps. Listen to what comes after the second one.” A station chime rings out.",
    "Get past Todo’s echo and trace the chime.",
  ],
  [
    "Passenger count",
    "The numbers on the wall match the tags on the bridge. One ticket has blood on it. Eso’s echo is guarding the conductor’s bag.",
    "Recover the passenger list.",
  ],
  [
    "Blood relatives",
    "Choso is searching the shuttered mall for his brother. When he sees the stained ticket, the shutters slam down.",
    "Break through to Choso and identify the blood.",
  ],
  [
    "Voicemail",
    "A phone rings beneath a tree. The caller is a little girl on the train. Hanami’s roots coil around the receiver.",
    "Free the phone before the call drops.",
  ],
  [
    "High tide",
    "The girl says the carriage is filling with water. Through the window you see Dagon standing on a platform under the sea.",
    "Drain the platform and find the child.",
  ],
  [
    "Burning timetable",
    "The child points to a man with white hair in her drawing. Behind him is a timetable. Jogo sets it alight before you can read the destination.",
    "Save the timetable and locate the train.",
  ],
  [
    "The silent phone",
    "A second curtain leads below Shibuya. On the platform, Mahito is taking attendance. Every time he says a name, a phone goes silent.",
    "Stop Mahito and recover the missing names.",
  ],
  [
    "Fine print",
    "One name is written on the back of a Zenin family contract. Naoya bars the archive door. “You don’t want to know the price of that ticket.”",
    "Read the contract that holds the train here.",
  ],
  [
    "The hearing",
    "Higuruma offers to challenge the vow. His courtroom demands proof that a passenger can exist in two places at once.",
    "Survive the hearing and inspect the extra ticket.",
  ],
  [
    "Borrowed time",
    "The ticket bears your signature, dated tomorrow. Kashimo guards a station clock that stopped at midnight.",
    "Restart the clock to reveal the other passenger.",
  ],
  [
    "The man outside",
    "Your double remembers a man who can cross a curtain undetected. Toji is already on the other side, knife drawn.",
    "Follow Toji through the curtain to find Gojo.",
  ],
  [
    "Cold storage",
    "Gojo keeps the door open just long enough to pass you a frozen ticket. Uraume has sealed the rest of the carriage in ice.",
    "Thaw the ticket and uncover its seal.",
  ],
  [
    "A familiar voice",
    "Geto offers safe passage over the intercom. Gojo shakes his head. “Ask him something only the two of us would know.” The intercom cuts out.",
    "Expose the voice behind the announcement.",
  ],
  [
    "The engineer",
    "The voice belongs to Kenjaku. A wire runs from his hand through the driver’s cabin to your double’s temple.",
    "Sever Kenjaku’s hold on the train.",
  ],
  [
    "Last stop",
    "The train finally stops. Sukuna is waiting at the exit with your ticket between his fingers. “Which one of you gets to keep the name?”",
    "Defeat Sukuna and decide who goes home.",
  ],
];
function objective() {
  const n = g.cleared + 1;
  if (n > 16)
    return {
      title: "The last train",
      goal: g.ending
        ? "The passengers are home."
        : "Decide who stays on the train.",
      action: g.ending ? "Read epilogue" : "Make your choice",
      run: "ending()",
    };
  const title = "Story " + n + "/16 · " + cases[n][0];

  if (g.cave)
    return { title, goal: "Return to the tunnel exit.", point: [14, 15] };
  if (g.route) {
    const [name, , id] = trails[g.zone];
    if (!routeDone())
      return {
        title,
        goal:
          "Interview " +
          names[id] +
          " on the " +
          (witnessNorth() ? "north" : "south") +
          " path.",
        point: point(true),
      };
    return {
      title,
      goal: "Walk east to " + towns[g.zone + 1] + ".",
      point: [55, 16],
      east: true,
    };
  }
  if (!g.zone && !g.briefed && !g.cleared)
    return {
      title,
      goal: "Walk up to Ijichi and talk to him.",
      point: [16, 8],
    };
  if (g.zone < n)
    return {
      title,
      goal: "Walk east to " + trails[g.zone][0] + ".",
      point: [29, 9],
      east: true,
    };
  return {
    title,
    goal:
      nearby() === "gym"
        ? cases[n][2]
        : "Enter the red torii to face " + names[bosses[n]] + ".",
    point: [14, 6],
  };
}
function briefing() {
  if (nearby() !== "npc") return;
  const line =
    [
      "“Then we get both of them out. Where do we start?”",
      "“Two traces of the same cursed energy. One has to be a copy.”",
      "“Two Makis? Great. One of them can explain why I’m here at midnight.”",
    ][g.team[0].id] || "“Show me where she disappeared.”";
  popup(
    "Ijichi · Emergency dispatch",
    pic(37) +
      "A train carrying 103 people vanished beneath Shibuya. Maki followed its signal to the Training Yard. Now I have two calls coming in. Both are from her.<br><br><small>" +
      names[g.team[0].id] +
      "</small><br>" +
      line +
      "<br><br><b>Walk east across the bridge to Sakura Pass. Speak to Shoko on the north path.</b>",
    btn("Take the assignment", "depart()", "gold"),
  );
}
function depart() {
  if (nearby() !== "npc") return;
  g.briefed = true;
  field();
}
function tracker() {
  const q = objective();
  return (
    '<aside class="quest"><div><small>◆ ' +
    q.title +
    "</small><span>" +
    q.goal +
    "</span></div>" +
    (q.action ? btn(q.action, q.run, "next") : "") +
    "</aside>"
  );
}
function missionBrief() {
  const n = g.zone,
    id = bosses[n],
    [title, intro, goal] = cases[n];
  popup(
    n + " · " + title,
    pic(id) +
      intro +
      "<br><br><b>" +
      goal +
      "</b><br><small>" +
      names[id] +
      " · Lv " +
      (4 + 2 * n) +
      " · " +
      profiles[id].map((p) => p[0]).join(" / ") +
      "</small>",
    btn("Enter barrier", "mission()", "gold") +
      btn("Prepare squad", "party()") +
      btn("Leave", "field()"),
  );
}
function afterMission(text) {
  const next = g.cleared + 1;
  popup(
    "Cleared · " + cases[g.cleared][0],
    pic(bosses[g.cleared]) +
      text +
      "<br><br><small>Next · " +
      cases[next][0] +
      "</small><br>" +
      "Head east through " +
      trails[g.zone][0] +
      " toward " +
      towns[next] +
      ".",
    btn("Continue on foot", "field()", "gold"),
  );
}
function battleTip(b, m) {
  if (b.kind === "wild" && !b.turn)
    return "Optional patrol · Weaken an echo to recruit it, or retreat for free.";
  if (b.kind !== "gym" || g.zone !== 1) return "";
  let hint =
    m.hp < max(m) * 0.35 && b.kit
      ? "Use a medkit to recover HP."
      : b.energy >= 4
        ? "Use " + profiles[m.id][1][0] + " now. It costs 4 momentum."
        : "Choose Strike to gain 2 momentum. Save 4 for " +
          profiles[m.id][1][0] +
          ".";
  return '<div class="coach">Free Maki · ' + hint + "</div>";
}
