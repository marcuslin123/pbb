// Coordinates are measured at the feet of a sprite, in island artwork pixels.
const doors = [
  [
    325,
    565,
    "School dojo",
    39,
    205,
    "Sword rack",
    "The bamboo blades still bear the initials of last year’s champions. One has a copper bell in its hilt.",
  ],
  [
    655,
    140,
    "Snow library",
    43,
    125,
    "Field notes",
    "The last page shows a station ticket folded into a crane. Someone drew a bell under its wing.",
  ],
  [
    1040,
    205,
    "Fox shrine",
    19,
    315,
    "Offer incense",
    "The fox statues turn toward the sea. A copper chime drops out of the offering box.",
  ],
  [
    1010,
    615,
    "City station",
    37,
    100,
    "Ticket machine",
    "You press the unmarked button. The machine spits out an antique brass ticket.",
  ],
  [
    215,
    855,
    "Moon teahouse",
    38,
    315,
    "Brew tea",
    "A night train crosses the surface of the tea. A small flower floats up from the bottom.",
  ],
  [
    1140,
    950,
    "Lighthouse",
    9,
    150,
    "Telescope",
    "The telescope points at a black sail. Something on the beach is flashing back.",
  ],
  [
    225,
    225,
    "Echo cavern",
    27,
    315,
    "Open chest",
    "The relic strengthens your techniques. All attacks gain 2 damage.",
  ],
];
const grotto = asset("fx/scene18.webp");
const roomAtlas = asset("rooms.webp");
grotto.onload = roomAtlas.onload = () => {
  if (g?.room) draw();
};
const floors = [155, 160, 180, 195, 190, 175, 135];
const entry = () =>
  doors
    .slice(0, g?.notes?.includes(6) ? 7 : 6)
    .map(([x, y, label], k) => ({ x, y, label, k, type: "Enter" }));
const outside = () => (g.room ? doors[g.room - 1] : [g.x, g.y]);
const oldGround = walkable.slice();
function terrain() {
  // A coastline, solid architecture and river channels define the negative space.
  const coast = [
    24, 287, 57, 146, 170, 65, 365, 45, 445, 100, 548, 99, 655, 85, 783, 120,
    925, 72, 1113, 65, 1225, 180, 1188, 303, 1232, 365, 1171, 410, 1224, 560,
    1208, 692, 1150, 805, 1020, 893, 1152, 933, 1170, 870, 1200, 960, 1120,
    1032, 1102, 1130, 956, 1147, 965, 1103, 1040, 1098, 999, 1060, 903, 1098,
    914, 1004, 814, 997, 890, 1151, 675, 1214, 499, 1178, 382, 1120, 186, 1080,
    22, 891, 29, 688, 47, 549, 86, 422, 154, 363, 68, 350,
  ];
  const solids = [
    [155, 481, 444, 481, 451, 557, 178, 557],
    [185, 534, 236, 534, 236, 600, 185, 600],
    [240, 212, 312, 219, 349, 284, 245, 292],
    [
      552, 112, 760, 110, 746, 176, 676, 180, 672, 130, 635, 130, 632, 180, 553,
      174,
    ],
    [973, 147, 1125, 146, 1120, 201, 974, 197],
    [
      870, 505, 941, 440, 1086, 427, 1165, 517, 1165, 579, 1040, 608, 963, 607,
      864, 561,
    ],
    [175, 744, 246, 744, 245, 843, 170, 843],
    [465, 819, 519, 819, 519, 862, 460, 862],
    [696, 813, 752, 813, 751, 838, 690, 838],
    [1120, 916, 1170, 863, 1181, 943, 1117, 944],
    [529, 1087, 659, 1087, 766, 1155, 727, 1164, 530, 1148],
    [844, 1016, 928, 1035, 920, 1095, 861, 1100],
  ];
  function inside(x, y, p) {
    let on = false;
    for (let i = 0, j = p.length - 2; i < p.length; j = i, i += 2)
      if (
        p[i + 1] > y !== p[j + 1] > y &&
        x < ((p[j] - p[i]) * (y - p[i + 1])) / (p[j + 1] - p[i + 1]) + p[i]
      )
        on = !on;
    return on;
  }
  for (let y = 0; y <= 1250; y += 5)
    for (let x = 0; x <= 1250; x += 5) {
      let i = indexAt(x, y);
      walkable[i] = Number(
        (inside(x, y, coast) || oldGround[i]) &&
          !solids.some((s) => inside(x, y, s)),
      );
    }
  for (let line of [
    [
      415, 156, 480, 192, 495, 260, 565, 272, 610, 325, 746, 345, 798, 330, 850,
      180,
    ],
    [795, 329, 790, 355, 900, 409, 832, 520, 842, 676, 935, 713],
    [902, 704, 845, 792, 738, 938, 786, 1050],
    [269, 378, 302, 425, 446, 470, 452, 495],
    [131, 703, 298, 697, 451, 814, 381, 982, 316, 1087],
  ]) {
    for (let i = 2; i < line.length; i += 2)
      for (let n = 0; n <= 100; n++) {
        let x = line[i - 2] + ((line[i] - line[i - 2]) * n) / 100,
          y = line[i - 1] + ((line[i + 1] - line[i - 1]) * n) / 100;
        for (let dx = -5; dx <= 5; dx += 5)
          for (let dy = -5; dy <= 5; dy += 5) {
            let a = indexAt(x + dx, y + dy);
            if (!oldGround[a]) walkable[a] = 0;
          }
      }
  }
  for (let [x, y] of doors) clearing(x, y, 6);
  // Keep only the connected mainland. Old saves on newly solid tiles are moved to their nearest bank.
  let q = [indexAt(615, 600)],
    seen = new Set(q);
  for (let a of q)
    for (let b of [a - 1, a + 1, a - grid, a + grid])
      if (walkable[b] && !seen.has(b)) {
        seen.add(b);
        q.push(b);
      }
  walkable.fill(0);
  for (let a of q) walkable[a] = 1;
}
terrain();
function roomFloor(r, x, y) {
  if (r === 7 && y < 185 && (x < 155 || x > 470)) return false;
  return (
    x >= 65 &&
    x <= 560 &&
    y >= floors[r - 1] &&
    (y <= 325 || (x >= 275 && x <= 350 && y <= 365))
  );
}
function initLife() {
  g.notes ??= [];
  g.secrets ??= [];
  g.bonds ??= [0, 0, 0];
  g.partner ??= (g.team[0].id + 1) % 3;
  if (!g.room && !walkable[indexAt(g.x, g.y)]) {
    for (let d = 5; d <= 1255; d += 5)
      for (let i = -d; i <= d; i += 5)
        for (let [x, y] of [
          [i, d],
          [i, -d],
          [d, i],
          [-d, i],
        ])
          if (walkable[indexAt(g.x + x, g.y + y)]) {
            g.x += x;
            g.y += y;
            return;
          }
  }
}
function cross(k) {
  stopWalk();
  releaseDirection();
  step = null;
  facing = 0;
  if (g.room) {
    let [x, y] = outside();
    g.x = x;
    g.y = y + 15;
    g.room = 0;
    facing = 1;
  } else {
    g.room = k + 1;
    g.x = 315;
    g.y = 310;
    if (g.pin === doors[k][2]) g.pin = null;
  }
  field();
}
function locals() {
  if (g.room) {
    let k = g.room - 1,
      [, , label, id, x, type] = doors[k];
    let roomPoints = [
      { x: 315, y: 365, type: "Exit", exit: true, label },
      { x, y: floors[k] + 5, type, inspect: true, label },
      { id, x: 455, y: 245, type: "Talk to " + names[id], talk: true, label },
    ];
    return k === 6 && g.sentinel ? roomPoints.slice(0, 2) : roomPoints;
  }
  return [];
}
const chats = [
  [
    "When we trained here, a single bell decided who made the team. Choose a partner and take on a pair of seniors.",
    "Change partners in the Squad menu. Each win builds your partner’s bond.",
  ],
  [
    "People think the library is quiet. Try opening the book on the left.",
    "There’s a second set of footprints in the snow. Follow the ridge west.",
  ],
  [
    "Bow once for the people who got you here. Twice for the ones you plan to beat.",
    "That chime is one of three. A school weapon and a station ticket hold the others.",
  ],
  [
    "They keep charging my card for a train that doesn’t exist.",
    "At the shrine, a fox knows where the bells are hidden.",
  ],
  [
    "Sit for a minute. Being a first-year doesn’t mean you have to run everywhere.",
    "Tea tastes better after a win. Try it before the next round.",
  ],
  [
    "That boat has been following us all morning. See for yourself.",
    "Search the sand west of the lighthouse. I’ll keep watch.",
  ],
];
const finds = [
  [
    510,
    190,
    "Read tracks",
    "A frozen footprint hides a scrap of the original tournament flag.",
  ],
  [
    975,
    880,
    "Dig in sand",
    "Inside a bottle you find a warning about the roots beneath the cup.",
  ],
  [
    405,
    360,
    "Lift stone",
    "A paper crane unfolds. On its wing, a name has been scratched out.",
  ],
];
function discover(p) {
  let k = g.room - 1;
  if (p.exit || p.k != null) return cross(p.k);
  if (p.secret != null) {
    if (!g.secrets.includes(p.secret)) g.secrets.push(p.secret);
    save();
    return popup(
      "Lost dispatch",
      finds[p.secret][3] + "<br>Maximum HP +2",
      btn("Pocket it", "field()", "gold"),
    );
  }
  if (k === 6 && !g.sentinel)
    return popup(
      "Dagon · Keeper of the vault",
      pic(27) +
        "<br>The guardian wraps a tentacle around the chest. Beat Dagon to release the latch.",
      btn("Fight", "battle()", "gold") + btn("Back", "field()"),
    );
  if (k === 6 && !p.inspect)
    return popup(
      "Silent water",
      "The guardian has slipped back beneath the falls.",
      btn("Back", "field()"),
    );
  if (p.inspect) {
    if (!g.notes.includes(k)) g.notes.push(k);
    let report = progressTasks("inspect", k);
    save();
    return popup(
      p.type,
      doors[k][6] +
        report +
        "<br><br>" +
        (bells()
          ? "The three bells resonate. Start every battle with one extra energy."
          : "Bell fragments · " +
            [0, 2, 3].filter((i) => g.notes.includes(i)).length +
            "/3") +
        (k === 4 ? "<br>Tea increases medkit healing to 55%." : ""),
      btn("Back", "field()", "gold"),
    );
  }
  let words = p.roam != null ? walkers[p.roam][5] : chats[k];
  let line =
    words[g.notes.includes(k) || (p.roam != null && g.wins.length > 2) ? 1 : 0];
  popup(
    names[p.id],
    "<div class=speak>" + pic(p.id) + "</div>“" + line + "”",
    (g.room ? offer(p.id) : "") +
      btn("Ask more", "more(" + p.id + ")") +
      (!k
        ? btn("Team duel", "battle(true)", "gold") + btn("Squad", "squad()")
        : "") +
      btn("Leave", "field()"),
  );
}
function bells() {
  return [0, 2, 3].every((i) => g.notes.includes(i));
}
function more(id) {
  let k = g.room - 1;
  popup(
    names[id],
    pic(id) +
      "<br>" +
      (g.room ? chats[k][1] : walkers.find((w) => w[0] === id)[5][1]) +
      "<br><br>" +
      (g.ending
        ? "You’ve earned that medal."
        : phase() > 7
          ? "Keep an eye on the harbor."
          : "Check inside the dojo for team training."),
    btn("Thanks", "field()", "gold"),
  );
}
function squad() {
  popup(
    "Tag team",
    "Enter the school dojo or visit a sparring partner for 2 vs 2. Tag to switch fighters before attacking. Both teammates share energy. Each bond rank adds 3 HP and 1 damage. Resolve a case or win a team duel to unlock a partner assist on curse hunts.",
    [0, 1, 2]
      .filter((id) => id !== g.team[0].id)
      .map((id) =>
        btn(
          pic(id) + names[id] + "<small>Bond " + g.bonds[id] + "/5</small>",
          "g.partner=" + id + ";save();squad()",
          id === g.partner ? "pick gold" : "pick",
        ),
      )
      .join("") +
      btn("Talk to " + names[g.partner], "campfire()", "next") +
      btn("Back", "field()"),
  );
}
// Patrols pause when approached so that a moving character can be interviewed.
const walkers = [
  [
    40,
    550,
    615,
    690,
    615,
    [
      "First time here? The school is west, past the stone lanterns.",
      "I saw a shadow moving between the trees southwest of the falls.",
    ],
  ],
  [
    41,
    370,
    665,
    485,
    665,
    [
      "Even the crows hear those bells. Try the sword rack.",
      "Keep a little energy for a guard break.",
    ],
  ],
  [
    42,
    895,
    625,
    990,
    625,
    [
      "The last train leaves soon. I should get a ticket.",
      "The last machine on the left still takes old coins.",
    ],
  ],
  [
    44,
    520,
    215,
    630,
    215,
    [
      "Tracking something? Try west of the snow temple.",
      "I saw footprints vanish near the treeline.",
    ],
  ],
  [
    43,
    575,
    938,
    725,
    938,
    [
      "I came to fish. The fish have other plans.",
      "The jetty south of the light has a charm.",
    ],
  ],
  [
    38,
    185,
    886,
    305,
    886,
    ["The teahouse is still open.", "Their tea makes medicine more effective."],
  ],
  [
    9,
    960,
    335,
    1060,
    335,
    [
      "Don’t waste your whole day training.",
      "There are old fox statues inside the shrine.",
    ],
  ],
  [
    37,
    245,
    340,
    355,
    340,
    [
      "Someone left a message near the waterfall.",
      "Look for a stone in the bamboo meadow.",
    ],
  ],
];
let patrols = [];
function roam(dt) {
  walkers.forEach(([id, x, y, u, v], i) => {
    let a = (patrols[i] ??= {
      id,
      x,
      y,
      roam: i,
      talk: true,
      type: "Talk to " + names[id],
      dir: 1,
    });
    a.pause = Math.max(0, (a.pause || 0) - dt);
    a.walk = distance(a) > 24 && !lowMotion.matches && !a.pause;
    if (!a.walk) return;
    let next = a.x + a.dir * dt * (10 + (i % 3) * 3);
    let bend =
      y + Math.sin(((next - x) / (u - x)) * Math.PI * 2) * (i % 2 ? 8 : -8);
    if (next < x || next > u || !walkable[indexAt(next, bend)]) {
      a.dir *= -1;
      a.pause = 0.8 + i * 0.15;
      return;
    }
    a.x = next;
    a.y = bend;
  });
}
function traces() {
  return [
    ...(!g.notes.includes(6) && distance({ x: 225, y: 225 }) < 55
      ? [{ x: 225, y: 225, k: 6, type: "Enter cave" }]
      : []),
    ...finds.flatMap(([x, y, type], secret) =>
      g.secrets.includes(secret) || distance({ x, y }) > 48
        ? []
        : [{ x, y, type, secret }],
    ),
  ];
}
function weather(c, x, y, now) {
  if (lowMotion.matches) return;
  let snow = y < 235,
    petals = x < 450 && y > 700;
  c.fillStyle = snow ? "#fff" : petals ? "#ffc2f0" : "#fff1a3bb";
  for (let i = 0; i < (snow ? 65 : petals ? 40 : 14); i++) {
    let a =
      Math.floor(x / 200) * 200 -
      250 +
      ((i * 139 + Math.sin(now / 1450 + i) * 15) % 700);
    let b =
      Math.floor(y / 200) * 200 -
      250 +
      ((i * 79 + now * (snow ? 0.018 : petals ? 0.009 : 0.002)) % 700);
    c.fillRect(a, b, petals ? 2 : 1, 1);
  }
}
let clock = 0;
function ambient(now) {
  if (g && !map.hidden && ui.className === "field" && now - clock > 48) {
    if (!g.room) {
      roam(Math.min(0.1, (now - clock) / 1000));
    }
    clock = now;
    if (!lowMotion.matches) draw(now);
  }
  requestAnimationFrame(ambient);
}
function drawRoom(c, w, h, x, y, t, now, label) {
  let k = g.room - 1,
    top = [0, 395, 821][k >> 1],
    height = [393, 423, 432][k >> 1];
  let scale = Math.max(w / 625, h / 390, Math.min(w / 525, h / 345));
  let ox = Math.max(w - scale * 625, Math.min(0, w / 2 - x * scale)),
    oy = Math.max(h - scale * 390, Math.min(0, h * 0.51 - y * scale));
  c.fillStyle = "#0e1021";
  c.fillRect(-2000, -2000, 5000, 5000);
  c.setTransform(scale, 0, 0, scale, ox, oy);
  if (k === 6 && grotto.naturalWidth) c.drawImage(grotto, 0, 0, 625, 390);
  else if (roomAtlas.naturalWidth)
    c.drawImage(roomAtlas, (k % 2) * 627 + 1, top, 625, height, 0, 0, 625, 390);
  for (let p of locals()) {
    if (g.sentinel && k === 6 && p.talk) continue;
    if (p.id != null)
      actor(
        c,
        p.id,
        p.x,
        p.y,
        55,
        p.x > x ? -1 : 1,
        distance(p) < 50 ? "side" : "idle",
      );
    if (!p.exit && (!p.inspect || distance(p) > 32)) {
      c.save();
      c.translate(p.x, p.y - (p.talk ? 58 : distance(p) < 50 ? 53 : 16));
      c.scale(1.8, 1.8);
      label(
        0,
        0,
        p.talk ? questSign(p.id) + names[p.id] : "✦ " + p.type,
        "#ffec95",
      );
      c.restore();
    }
  }
  if (w / h < 1 && Math.abs(x - 315) > 75) {
    c.save();
    c.translate(x, y + 35);
    c.scale(1.4, 1.4);
    label(0, 0, x < 315 ? "Exit ↘" : "↙ Exit", "#ffdb75");
    c.restore();
  }
  actor(
    c,
    g.team[0].id,
    x,
    y,
    54,
    facing || 1,
    !facing ? "back" : t < 1 ? "walk" : "side",
    Math.sin(Math.PI * t) * (g.steps % 2 ? -1 : 1),
  );
}
function discoveries() {
  popup(
    "Island journal",
    "Rooms searched · " +
      g.notes.length +
      "/7<br>" +
      doors
        .slice(0, g.notes.includes(6) ? 7 : 6)
        .map(([, , name], i) => (g.notes.includes(i) ? "✓ " : "◇ ") + name)
        .join("　") +
      "<br><br>Lost dispatches · " +
      g.secrets.length +
      "/3<br>Look for sparks near the snow temple, bamboo meadow and beach. Search the west bank of the waterfall for a hidden entrance.<br><br>" +
      (bells()
        ? "Three bells · +1 starting energy"
        : "Find the bells in the dojo, shrine and station."),
    btn("Map", "journal()", "gold") + btn("Back", "menu()"),
  );
}
function startPair() {
  let b = g.battle,
    m = g.team[0],
    e = b.foes[0];
  b.pair = true;
  b.leader = m.id;
  let partner = { id: g.partner, lv: m.lv };
  partner.hp = max(partner);
  g.team.push(partner);
  let id = shuffle([...seconds, ...thirds].filter((i) => i !== e.id))[0];
  b.foes.push({ ...e, id });
  b.msg = "Tag before attacking. Defeat both opponents.";
}
function reserveBar(a) {
  return a
    ? "<small class=bench>" + names[a.id] + " · " + a.hp + " HP</small>"
    : "";
}
function tagIn() {
  let b = g.battle;
  if (busy || !b.pair || !g.team[1].hp || b.energy < 1) return;
  b.energy--;
  g.team.reverse();
  b.echo = 0;
  b.msg = names[g.team[0].id] + " steps in.";
  fight();
  if (!lowMotion.matches)
    $("stage").animate(
      [
        { filter: "brightness(1.8)", transform: "translateX(-8px)" },
        { filter: "brightness(1)", transform: "none" },
      ],
      { duration: 270 },
    );
}
function relayAfterHit() {
  let b = g.battle;
  if (!g.team[0].hp && g.team[1].hp) {
    g.team.reverse();
    b.echo = 0;
    b.energy = Math.max(2, b.energy);
    b.msg += " · " + names[g.team[0].id] + " joins!";
  }
  if (!b.foes[0].hp && b.foes.length > 1) {
    b.foes.shift();
    b.turn = 0;
    b.msg += " · " + names[b.foes[0].id] + " joins!";
  }
}
