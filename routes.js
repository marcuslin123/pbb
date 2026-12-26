// Paths in source artwork pixels. Rasterize once onto a five-pixel navigation grid.
const roads = [
  [
    305, 322, 362, 295, 395, 249, 430, 231, 484, 220, 569, 205, 655, 199, 734,
    213, 775, 240, 825, 251, 873, 268, 913, 304, 979, 331, 1067, 362, 1125, 406,
    1154, 453, 1184, 538, 1184, 584, 1168, 619, 1184, 678, 1164, 732, 1128, 766,
    1096, 785, 1051, 816, 989, 824, 934, 861, 879, 900, 836, 920, 781, 964, 722,
    977, 673, 975, 596, 956, 515, 964, 454, 978, 370, 964, 312, 988, 256, 1028,
    220, 1026, 160, 966, 112, 943, 59, 893, 44, 865, 52, 786, 62, 735, 48, 679,
    75, 609, 57, 563, 70, 502, 101, 431, 143, 391, 193, 362, 305, 322,
  ],
  [
    305, 322, 315, 366, 363, 403, 405, 441, 486, 490, 613, 584, 710, 522, 832,
    440, 898, 410, 951, 367, 979, 331, 1024, 315, 1041, 204,
  ],
  [
    655, 134, 655, 199, 618, 294, 616, 583, 616, 838, 586, 895, 594, 960, 581,
    1110,
  ],
  [
    75, 609, 128, 623, 182, 657, 324, 655, 315, 716, 364, 751, 436, 711, 615,
    584, 725, 675, 754, 710, 809, 737, 882, 794, 934, 861, 965, 910, 1054, 953,
    1168, 950,
  ],
  [615, 584, 865, 592, 909, 618, 948, 632, 1011, 644, 1082, 644, 1168, 619],
  [1011, 614, 1011, 677, 988, 704, 942, 726, 860, 778],
  [360, 750, 299, 813],
  [370, 964, 329, 944, 308, 907, 243, 910, 213, 849],
  [324, 655, 324, 565],
  [321, 594, 615, 584],
  [305, 322, 280, 297, 265, 295],
  [265, 295, 282, 321],
  [1091, 953, 1054, 1027, 976, 1032, 924, 1063],
  [1054, 1027, 1090, 1067, 1081, 1104, 969, 1118],
  [580, 1053, 496, 1055, 417, 1116],
  [579, 1052, 689, 1053, 773, 1109],
  [492, 221, 476, 329, 374, 398],
  [476, 329, 618, 370, 756, 375, 833, 440],
  [482, 490, 476, 329],
  [754, 375, 710, 522],
  [364, 751, 466, 815, 476, 878],
  [465, 815, 616, 818, 690, 796, 765, 805, 809, 737],
  [755, 712, 836, 661],
  [324, 655, 463, 683],
  [1011, 644, 1084, 750, 1128, 766],
];
const grid = 256,
  cell = 5,
  walkable = new Uint8Array(grid * grid);
function clearing(x, y, r) {
  for (let j = Math.floor((y - r) / cell); j <= (y + r) / cell; j++)
    for (let i = Math.floor((x - r) / cell); i <= (x + r) / cell; i++)
      if ((i * cell - x) ** 2 + (j * cell - y) ** 2 <= r * r)
        walkable[j * grid + i] = 1;
}
roads.forEach((line, k) => {
  for (let i = 2; i < line.length; i += 2) {
    let x = line[i - 2],
      y = line[i - 1],
      dx = line[i] - x,
      dy = line[i + 1] - y,
      n = Math.ceil(Math.hypot(dx, dy));
    for (let j = 0; j <= n; j++)
      clearing(x + (dx * j) / n, y + (dy * j) / n, k >= 13 ? 20 : 11);
  }
});
for (let a of [
  [615, 582, 81],
  [480, 361, 79],
  [548, 350, 56],
  [696, 397, 65],
  [508, 660, 50],
  [701, 708, 61],
  [800, 667, 37],
  [291, 586, 28],
  [1007, 666, 33],
  [918, 799, 43],
  [437, 676, 34],
  [627, 732, 40],
  [331, 578, 35],
  [550, 746, 38],
  [616, 460, 32],
  [384, 367, 38],
])
  clearing(...a);
const indexAt = (x, y) => Math.round(y / cell) * grid + Math.round(x / cell);
let destination, dist;
function directions(to) {
  let end = indexAt(to.x, to.y);
  if (end !== destination) {
    destination = end;
    dist = new Int32Array(grid * grid).fill(-1);
    dist[end] = 0;
    let queue = [end];
    for (let i = 0; i < queue.length; i++) {
      let a = queue[i];
      for (let b of [a + 1, a - 1, a + grid, a - grid])
        if (walkable[b] && dist[b] < 0) {
          queue.push(b);
          dist[b] = dist[a] + 1;
        }
    }
  }
  let p = indexAt(g.x, g.y),
    route = [],
    prev = 0;
  while (dist[p] > 0) {
    let d = [prev, 1, -1, grid, -grid].find((d) => dist[p + d] === dist[p] - 1);
    prev = d;
    p += d;
    route.push([(p % grid) * cell, Math.floor(p / grid) * cell]);
  }
  return route;
}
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
    heldDirection = setTimeout(repeat, 85 / speed);
  };
  repeat();
});
for (const type of ["pointercancel", "pointerup", "blur"])
  window.addEventListener(type, releaseDirection);
