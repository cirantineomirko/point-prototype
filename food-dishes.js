// Point demo: a drawing of every dish in Diet, in one style: smooth shapes, soft light from the top left, no outlines.
// Dishes.svg(id) gives the whole drawing, 360 × 230, for a card, a recipe and a story.
(function (root) {
  "use strict";
  const rng = (seed) => { let h = 2166136261; for (const ch of String(seed)) { h ^= ch.charCodeAt(0); h = Math.imul(h, 16777619); } return () => { h += 0x6D2B79F5; let t = h; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; };
  const n1 = (v) => Math.round(v * 10) / 10;
  let uid = 0;
  function kit() { // gradients for one drawing, with ids of their own
    const u = "dz" + uid++ + "_", defs = []; let n = 0;
    const st = (s) => s.map(([o, c, a]) => `<stop offset="${o}" stop-color="${c}"${a === undefined ? "" : ` stop-opacity="${a}"`}/>`).join("");
    const add = (t) => { defs.push(t.replace("ID", u + n)); return `url(#${u + n++})`; };
    return {
      lin: (s, x1 = 0, y1 = 0, x2 = 0, y2 = 1) => add(`<linearGradient id="ID" x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}">${st(s)}</linearGradient>`),
      rad: (s, cx = 0.36, cy = 0.3, r = 0.8) => add(`<radialGradient id="ID" cx="${cx}" cy="${cy}" r="${r}">${st(s)}</radialGradient>`),
      radU: (s, cx, cy, r) => add(`<radialGradient id="ID" gradientUnits="userSpaceOnUse" cx="${cx}" cy="${cy}" r="${r}">${st(s)}</radialGradient>`),
      clip: (d) => { defs.push(`<clipPath id="${u + n}"><path d="${d}"/></clipPath>`); return `url(#${u + n++})`; },
      defs: () => `<defs>${defs.join("")}</defs>`,
    };
  }
  const E = (cx, cy, rx, ry, f, x = "") => `<ellipse cx="${n1(cx)}" cy="${n1(cy)}" rx="${n1(rx)}" ry="${n1(ry)}" fill="${f}"${x}/>`;
  const C = (cx, cy, r, f, x = "") => `<circle cx="${n1(cx)}" cy="${n1(cy)}" r="${n1(r)}" fill="${f}"${x}/>`;
  const P = (d, f, x = "") => `<path d="${d}" fill="${f}"${x}/>`;
  const R = (x, y, w, h, r, f, a = "") => `<rect x="${n1(x)}" y="${n1(y)}" width="${n1(w)}" height="${n1(h)}" rx="${n1(r)}" fill="${f}"${a}/>`;
  const at = (x, y, a, s, inner) => `<g transform="translate(${n1(x)} ${n1(y)})${a ? ` rotate(${n1(a)})` : ""}${s !== 1 ? ` scale(${Math.round(s * 100) / 100})` : ""}">${inner}</g>`;
  const line = (d, c, w, x = "") => `<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"${x}/>`;
  const op = (a) => ` opacity="${a}"`;
  const eD = (cx, cy, rx, ry) => `M${cx - rx} ${cy}A${rx} ${ry} 0 1 0 ${cx + rx} ${cy}A${rx} ${ry} 0 1 0 ${cx - rx} ${cy}Z`;

  // things at random inside the ellipse s, from the back to the front, a little smaller at the back
  // list: [count, draw(q), how far out (0..1), turn them?]
  function scatter(seed, s, list) {
    const r = rng(seed), out = [];
    list.forEach(([n, draw, f = 0.9, spin = true]) => { for (let i = 0; i < n; i++) { const a = r() * 6.2832, d = Math.sqrt(r()) * f, x = s.cx + Math.cos(a) * s.rx * d, y = s.y + Math.sin(a) * s.ry * d; out.push([y, x, (y - s.y + s.ry) / (2 * s.ry), draw, spin ? r() * 360 : (r() - 0.5) * 30, r()]); } });
    return out.sort((a, b) => a[0] - b[0]).map(([y, x, z, draw, a, q]) => at(x, y, a, 0.86 + 0.28 * z, draw(q))).join("");
  }
  const place = (list) => list.slice().sort((a, b) => a[1] - b[1]).map(([x, y, a, s, d]) => at(x, y, a, s, d)).join(""); // [x, y, turn, size, drawing], back to front

  // ---- the stage: a light wall, and a soft shadow under everything ----
  // the light tint behind each dish, as on the cards before: set by the recipe's colour (c) in food-meals.js
  const TINT = { y: ["#FFEBBE", "#FFD480"], g: ["#E0F3D4", "#AFDDA0"], r: ["#FFDFD6", "#FFB8A4"], b: ["#DBE9FF", "#AECBFF"], o: ["#FFE5C8", "#FFC38A"], v: ["#EBE3FF", "#C9BAFF"] };
  const INK = { y: "#6E4A08", g: "#2C5220", r: "#7A2E22", b: "#1E2A55", o: "#7A3E0E", v: "#3A2A6E" }; // shadows take the colour of the tint
  const back = (k, t) => `<rect x="-400" y="-300" width="1160" height="900" fill="${k.lin([[0, TINT[t][0]], [1, TINT[t][1]]], 0, 0, 1, 1)}"/>`;
  const shade = (k, cx, cy, rx, ry, a = 0.3) => E(cx, cy, rx, ry, k.rad([[0, k.ink, a], [0.55, k.ink, a * 0.45], [1, k.ink, 0]], 0.5, 0.5, 0.5));

  // ---- what the food sits in ----
  const OUT = { char: ["#606066", "#3A3A3F", "#232327", "#151518"], cream: ["#FFFFFC", "#F1EBE1", "#DCD2C2", "#C3B6A1"], terra: ["#F7A56E", "#DE7039", "#B9521F", "#8E3B13"], orange: ["#FFBE5C", "#F58A28", "#D2661A", "#A54A0E"], olive: ["#D6DC80", "#A9B348", "#808C2C", "#5E6A1C"] };
  const GLAZE = { olive: ["#CED574", "#A2AD40", "#7A8628"], terra: ["#F8B386", "#E07B40", "#B8582A"], cream: ["#FFFDF7", "#F2EADD", "#DED2BE"], char: ["#66666C", "#46464B", "#2C2C30"] };
  // A bowl seen a little from above: the far wall shows its glaze above the food, the near rim hides what spills over.
  function bowl(k, o, food) {
    const cx = o.cx || 180, y = o.y || 104, rx = o.rx || 146, ry = o.ry || 46, h = o.h || 88, A = OUT[o.out || "char"], B = GLAZE[o.glaze || "olive"], t = o.lip || 7;
    const irx = rx - t, iry = ry - t * 0.7, frx = irx - 5, fry = iry - (o.deep || 8), fy = y + 1 + iry - fry, s = { cx, y: fy, rx: frx, ry: fry };
    const inside = k.clip(`M${cx - irx} ${y - 400}H${cx + irx}V${y + 1}A${irx} ${iry} 0 0 1 ${cx - irx} ${y + 1}Z`); // food may rise above the bowl, never hang over its front
    const wall = o.pot
      ? `M${cx - rx} ${y}C${cx - rx - 2} ${y + h * 0.55} ${cx - rx + 6} ${y + h} ${cx - rx * 0.55} ${y + h}H${cx + rx * 0.55}C${cx + rx - 6} ${y + h} ${cx + rx + 2} ${y + h * 0.55} ${cx + rx} ${y}A${rx} ${ry} 0 0 1 ${cx - rx} ${y}Z`
      : `M${cx - rx} ${y}C${cx - rx + 2} ${y + h * 0.8} ${cx - rx * 0.4} ${y + h} ${cx} ${y + h}C${cx + rx * 0.4} ${y + h} ${cx + rx - 2} ${y + h * 0.8} ${cx + rx} ${y}A${rx} ${ry} 0 0 1 ${cx - rx} ${y}Z`;
    const lip = `M${cx - rx} ${y}A${rx} ${ry} 0 0 0 ${cx + rx} ${y}L${cx + irx} ${y + 1}A${irx} ${iry} 0 0 1 ${cx - irx} ${y + 1}Z`;
    return (o.under || "") + shade(k, cx, y + h + 1, rx * 0.84, 11, 0.36)
      + P(wall, k.lin([[0, A[2]], [0.13, A[0]], [0.5, A[1]], [0.85, A[2]], [1, A[3]]], 0, 0, 1, 0))
      + E(cx, y, rx, ry, k.lin([[0, A[0]], [1, A[2]]], 0, 0, 1, 0.3))
      + E(cx, y + 1, irx, iry, k.lin([[0, B[0]], [0.5, B[1]], [1, B[2]]]))
      + E(s.cx, s.y, s.rx, s.ry, o.surf)
      + `<g clip-path="${inside}">${food(s)}</g>`
      + P(lip, k.lin([[0, A[1]], [0.5, A[2]], [1, A[3]]], 0, 0, 1, 0))
      + line(`M${cx - rx + 4} ${y + 0.6}A${rx - 3.6} ${ry - 2.6} 0 0 0 ${cx + rx - 4} ${y + 0.6}`, "#fff", 1.8, ` stroke-opacity=".28"`)
      + (o.over || "");
  }
  const PLATE = { cream: ["#FFFFFD", "#F2EDE4", "#DDD3C3", "#C9BCA7"], char: ["#626268", "#404045", "#29292D", "#1A1A1D"], olive: ["#D3D97C", "#A9B348", "#808C2C", "#5E6A1C"] };
  function plate(k, o, food) { // a wide plate with a shallow well
    const cx = o.cx || 180, y = o.y || 146, rx = o.rx || 166, ry = o.ry || 50, c = PLATE[o.col || "cream"], s = { cx, y: y + 3, rx: rx * 0.74, ry: ry * 0.7 };
    return (o.under || "") + shade(k, cx, y + 13, rx * 0.92, ry * 0.6, 0.32)
      + E(cx, y + 6, rx, ry, k.lin([[0, c[2]], [1, c[3]]], 0, 0, 1, 0))
      + E(cx, y, rx, ry, k.lin([[0, c[0]], [1, c[1]]], 0, 0, 0.4, 1))
      + E(s.cx, s.y, s.rx, s.ry, k.rad([[0, c[0]], [0.7, c[1]], [1, c[2]]], 0.45, 0.25, 0.75))
      + food(s) + (o.over || "");
  }
  function board(k, o, food) { // a wooden board, its front edge showing
    const y = o.y || 116, top = (d) => `M64 ${y + d}H296Q312 ${y + d} 316 ${y + 12 + d}L332 ${y + 60 + d}Q336 ${y + 74 + d} 320 ${y + 74 + d}H40Q24 ${y + 74 + d} 28 ${y + 60 + d}L44 ${y + 12 + d}Q48 ${y + d} 64 ${y + d}Z`;
    const r = rng("board" + y); let grain = "";
    for (let i = 0; i < 7; i++) grain += E(110 + r() * 140, y + 8 + i * 9 + r() * 4, 60 + r() * 60, 1.2 + r(), "#fff", op(n1(0.08 + r() * 0.1)));
    return (o.under || "") + shade(k, 180, y + 84, 170, 13, 0.34) + P(top(9), k.lin([[0, "#B9773E"], [1, "#8C5427"]], 0, 0, 1, 0)) + P(top(0), k.lin([[0, "#F2C48C"], [0.6, "#E0A665"], [1, "#C98B4C"]], 0, 0, 1, 1)) + grain
      + food({ cx: 180, y: y + 37, rx: 128, ry: 30 }) + (o.over || "");
  }

  // ---- small things, drawn around 0,0 ----
  const sprig = (k, x, y, a, len = 60, s = 1) => { // rosemary or thyme
    const st = k.lin([[0, "#86964A"], [1, "#56682C"]], 0, 0, 1, 0), nd = k.lin([[0, "#A6C870"], [1, "#4C7C2E"]], 0, 0, 1, 1); let o = line(`M0 0C${len * 0.3} -3 ${len * 0.7} -2 ${len} 3`, st, 2.2);
    for (let i = 0; i < 16; i++) { const t = (i + 0.5) / 16, px = len * t, py = -2.4 * Math.sin(Math.PI * t) + 3 * t * t; o += at(px, py, (i % 2 ? 1 : -1) * 55 - 14, s, P("M0 0C3-1.5 9-1.5 12 0C9 1.5 3 1.5 0 0Z", nd)); }
    return at(x, y, a, 1, o);
  };
  const leaf = (f, v = "#fff") => P("M0 0C4-7 15-8 22 0C15 7 4 6 0 0Z", f) + line("M2 0C8-.6 14-.6 20 0", v, 0.8, op(0.35));
  const bigLeaf = (f) => P("M0 0C2-10 16-15 28-8C33-4 28 6 18 8C9 9 2 6 0 0Z", f) + line("M1 0C10-1 18-3 27-7", "#fff", 0.9, op(0.3)); // spinach
  const herb = (f) => P("M0 0C-1-4 2-7 5-6C6-9 10-9 11-6C14-6 15-2 12 0C14 3 11 6 8 4C7 7 2 7 2 4C-1 4-2 2 0 0Z", f); // parsley, coriander
  const oil = (k, s, seed, n = 7) => { const r = rng(seed), g = k.rad([[0, "#FFF6CF", 0.95], [0.5, "#F5CB55", 0.5], [1, "#F5CB55", 0]], 0.45, 0.4, 0.55); let o = ""; for (let i = 0; i < n; i++) { const a = r() * 6.28, d = Math.sqrt(r()) * 0.75; o += E(s.cx + Math.cos(a) * s.rx * d, s.y + Math.sin(a) * s.ry * d, 5 + r() * 6, 1.8 + r() * 1.6, g); } return o; };
  const ball = (k, c, cx = 0.34, cy = 0.28) => k.rad([[0, c[0]], [0.55, c[1]], [1, c[2]]], cx, cy, 0.8);
  const bean = (f) => P("M-7.4-1C-7.4-5.2-2.4-6.4 1-4.8C3-3.8 5-5 6.6-3.2C8.6-.4 7.2 4.8 2 5.2C-2 5.6-7.4 4.4-7.4-1Z", f) + E(-2.4, -2.6, 3, 1.1, "#fff", op(0.35));
  const pea = (f) => C(0, 0, 5.4, f) + E(3.6, -3.1, 1.4, 0.9, "#9C6E33", op(0.5)) + E(-1.8, -2, 2.1, 1.3, "#fff", op(0.45)); // chickpea
  const nut = (f) => C(0, 0, 4.8, f) + E(0, -3.2, 3.4, 1.6, "#E8C08A", op(0.7)) + E(-1.6, -1.2, 1.4, 1, "#fff", op(0.4)); // hazelnut
  const walnut = (f, g) => P("M-9 0C-10-6-5-9 0-7C5-9 10-6 9 0C10 6 5 9 0 7C-5 9-10 6-9 0Z", f) + line("M0-6.4C-2.6-2 2.6 2 0 6.4M-6-1.6C-3-3-1.6-.4-4 1.6M6-1.6C3-3 1.6-.4 4 1.6", g, 1.3, op(0.7));
  const blue = (f) => C(0, 0, 4.4, f) + C(1.2, -1.6, 1.1, "#24234F") + E(-1.6, -1.4, 1.6, 1, "#fff", op(0.3));
  const rasp = (f) => [[0, 0], [-2.6, -1.4], [2.6, -1.4], [-2.6, 1.6], [2.6, 1.6], [0, -3], [0, 3]].map(([x, y]) => C(x, y, 2.3, f)).join("") + E(-1.4, -2, 1.5, 0.9, "#fff", op(0.35));
  const seed = (f) => P("M-5 0C-3-3 3-3 5 0C3 3-3 3-5 0Z", f) + line("M-3.6 0H3.6", "#fff", 0.7, op(0.3)); // pumpkin seed
  const flake = (f) => P("M-5-1C-4-3.6 3-4 5-1.6C6 1 3 3.4-1 3.2C-4 3-6 1.6-5-1Z", f); // oats
  const grain = (f) => E(0, 0, 3.8, 1.6, f); // rice
  const banana = (k) => { const g = k.rad([[0, "#FFFBE6"], [0.7, "#F8E7A8"], [1, "#EBCB6E"]], 0.45, 0.4, 0.6); return () => E(0, 2.6, 13, 8.4, "#D9B652") + E(0, 0, 13, 8.4, g) + line("M0-3.2V-.4M-3.4 2.2L-1 .9M3.4 2.2L1 .9", "#C99A4E", 1.6) + E(-4, -3, 4, 1.6, "#fff", op(0.5)); };
  const appleCut = (k) => { const fl = k.lin([[0, "#FFF6C8"], [1, "#F1D57A"]]), sk = k.lin([[0, "#FF6F5E"], [1, "#C21F30"]], 0, 0, 1, 0); return () => P("M-17 5C-15-10 15-10 17 5C9 1.6-9 1.6-17 5Z", "#8A6A3A", ` opacity=".3" transform="translate(1.4 2.6)"`) + P("M-17 5C-15-10 15-10 17 5C9 1.6-9 1.6-17 5Z", fl) + line("M-16.4 4.2C-14.6-9 14.6-9 16.4 4.2", sk, 3.4) + E(-3, -1, 1.1, 2, "#5E3A1A") + E(3, -1, 1.1, 2, "#5E3A1A") + E(-7, -4.6, 4, 1.2, "#fff", op(0.6)); };
  const PEAR = "M0-15C4-15 5-10 5-7C5-3 10 0 10 6C10 12 5.4 15.6 0 15.6C-5.4 15.6-10 12-10 6C-10 0-5-3-5-7C-5-10-4-15 0-15Z";
  const pearCut = (k) => { const fl = k.rad([[0, "#FFFDF0"], [0.7, "#F8EDC2"], [1, "#EAD99A"]], 0.4, 0.35, 0.8); return () => P(PEAR, fl) + line(PEAR, "#B8C24C", 1.8) + P("M0 2C2.4 4 2.4 8 0 10C-2.4 8-2.4 4 0 2Z", "#EAD592") + E(-1, 6.4, 0.9, 1.5, "#5E3A1A") + E(1, 6.4, 0.9, 1.5, "#5E3A1A"); };
  const segment = (k) => { const g = k.lin([[0, "#FFC965"], [0.6, "#F79A26"], [1, "#E57512"]], 0, 0, 0, 1); return () => P("M-13 2C-12-10 12-10 13 2C7-1.4-7-1.4-13 2Z", g) + line("M-9-4C-4-7.6 4-7.6 9-4", "#FFE6A8", 1.4, op(0.85)) + E(-5, -5.4, 3, 1, "#fff", op(0.55)); }; // mandarin
  const tofu = (k) => { const t = k.lin([[0, "#FFFBEE"], [1, "#F1E2C0"]], 0, 0, 1, 1), l = k.lin([[0, "#F1C27A"], [1, "#D29447"]]), r = k.lin([[0, "#DCA25A"], [1, "#B57635"]]); return () => P("M0-7L9-2.6L0 1.8L-9-2.6Z", t) + P("M-9-2.6L0 1.8V10.8L-9 6.4Z", l) + P("M9-2.6L0 1.8V10.8L9 6.4Z", r); };
  const BREAD = "M-34-12C-40-26-26-36-14-30C-8-38 10-38 16-30C28-36 42-26 36-12L32 24C31 30 27 32 21 32H-19C-25 32-29 30-30 24Z";
  const toast = (k) => P(BREAD, k.lin([[0, "#DDA052"], [1, "#9C6024"]], 0, 0, 1, 1)) + `<path d="${BREAD}" fill="${k.rad([[0, "#FFF2D2"], [0.7, "#F7DDA6"], [1, "#EBC27E"]], 0.4, 0.35, 0.8)}" transform="translate(1 2.4) scale(.86)"/>`;
  const mush = (k) => { // a whole button mushroom, seen from the side
    const cap = k.rad([[0, "#DCA87C"], [0.55, "#A0653A"], [1, "#663919"]], 0.34, 0.25, 0.85), stem = k.lin([[0, "#FFF8E8"], [1, "#D9C29A"]], 0, 0, 1, 0);
    return () => P("M-4.6 0L-5.6 10Q0 12.6 5.6 10L4.6 0Z", stem) + P("M-11.6 1.6C-12-9 12-9 11.6 1.6C7 3.6-7 3.6-11.6 1.6Z", cap) + E(0, 1.8, 10.4, 1.8, "#4E2C14", op(0.55)) + E(-4.4, -4.6, 3.6, 1.8, "#fff", op(0.3));
  };
  const mushCut = (k) => { // a sliced mushroom, browned in the pan
    const fl = k.lin([[0, "#F6D8A6"], [1, "#BA8044"]], 0, 0, 0, 1);
    return () => P("M-12 2C-12-10 12-10 12 2C11 3.4 7.6 3.8 5.4 3.6L5.6 11C5.6 13.4-5.6 13.4-5.6 11L-5.4 3.6C-7.6 3.8-11 3.4-12 2Z", fl) + line("M-11 1C-11.6-8.6 11.6-8.6 11 1", "#6A3A1A", 2.4) + line("M-8.6 3.2H8.6", "#7A4A26", 1.4, op(0.6));
  };
  const stick = (k) => R(-30, -5, 60, 10, 5, k.lin([[0, "#B87444"], [0.5, "#94552A"], [1, "#6A3818"]])) + E(29, 0, 3.6, 5, "#C98A58") + line("M29-2.6C31-1 30.6 1.6 28.6 1.2", "#7A4220", 0.9); // cinnamon
  const glassy = (x1, y1, x2, y2, w = 4, a = 0.5) => line(`M${x1} ${y1}L${x2} ${y2}`, "#fff", w, op(a));

  // ---- the dishes ----
  const D = {};

  D.pancakes = (k, o = {}) => {
    const side = k.lin([[0, "#FFF3D4"], [0.5, "#F7D9A0"], [1, "#DDA25E"]]), under = "#B8722F", top = k.rad([[0, "#EFB86E"], [0.55, "#DE974C"], [0.86, "#CB8039"], [1, "#E9B575"]], 0.46, 0.42, 0.6);
    const yo = k.rad([[0, "#FFFFFF"], [0.7, "#F5F7FA"], [1, "#DCE2EC"]], 0.4, 0.3, 0.8), yog = "M104 113C108 98 140 94 180 94S254 98 258 112C260 121 249 122 246 127C243 133 246 146 236 146S230 131 222 129C212 126 200 132 186 132C176 132 176 152 165 152S156 134 148 129C138 124 102 124 104 113Z";
    const edge = (l, r, y, c) => P(`M${l} ${y}C${l - 5} ${y + 5} ${l - 4} ${y + 12} ${l + 5} ${y + 15}A97 17 0 0 0 ${r - 5} ${y + 15}C${r + 4} ${y + 12} ${r + 5} ${y + 5} ${r} ${y}z`, c);
    const cake = ([x, y, w]) => edge(x - w + 2, x + w - 2, y + 3, under) + edge(x - w, x + w, y, side) + E(x, y, w, 17, top);
    const sl = banana(k), r = rng("pancake"); let spots = ""; for (let i = 0; i < 9; i++) spots += E(130 + r() * 100, 108 + r() * 14, 1.6 + r() * 2, 1 + r(), "#B86F2C", op(n1(0.18 + r() * 0.2)));
    return plate(k, { y: 186, rx: o.small ? 120 : 146, ry: o.small ? 21 : 24 }, () => "")
      + `<g transform="translate(-14.4 -17.4) scale(1.08)">${[[180, 168, 97], [184, 150, 95], [177, 132, 96], [181, 114, 94]].map(cake).join("")}${spots}
        ${P(yog, "#A8641F", ` opacity=".3" transform="translate(0 3.5)"`)}${P(yog, yo)}${E(150, 104, 18, 4, "#fff", op(0.9))}${line("M165 147q-4.5 0-5.5-6M236 141.5q-4 0-4.5-5", "#DCE1EE", 3)}
        ${at(143, 105, -9, 1, sl())}${at(217, 105, 9, 1, sl())}${at(180, 92, 0, 1.1, sl())}</g>`;
  };

  D.muesli = (k) => {
    const fl = k.rad([[0, "#FFF7E2"], [1, "#DCC498"]]), shred = k.lin([[0, "#FBF8DA"], [1, "#DDE3A6"]]), cut = appleCut(k), rb = k.rad([[0, "#FF7A8E"], [0.6, "#DC2F52"], [1, "#9E1534"]]), bb = ball(k, ["#7C82CC", "#40418C", "#22224F"]), hz = ball(k, ["#DDA368", "#A9662F", "#6E3C16"]), mint = k.lin([[0, "#8FD07A"], [1, "#3E8A3C"]], 0, 0, 1, 1);
    return bowl(k, { surf: k.rad([[0, "#FFF9EC"], [0.6, "#F2E6CE"], [1, "#D8C39E"]], 0.4, 0.3, 0.8) }, (s) =>
      scatter("muesli", s, [[40, () => flake(fl), 0.95], [24, () => P("M-9 0C-4-1.8 4-1.8 9 0C4 1.5-4 1.5-9 0Z", shred), 0.9]])
      + place([[s.cx - 78, s.y + 8, -30, 1.7, cut()], [s.cx - 60, s.y + 2, -12, 1.7, cut()], [s.cx - 40, s.y, 6, 1.7, cut()], [s.cx - 20, s.y + 3, 24, 1.7, cut()],
        [s.cx + 44, s.y - 6, 10, 1.8, rasp(rb)], [s.cx + 62, s.y + 4, -20, 1.8, rasp(rb)], [s.cx + 30, s.y + 8, 30, 1.8, rasp(rb)], [s.cx + 58, s.y - 16, 0, 1.6, blue(bb)], [s.cx + 78, s.y - 6, 0, 1.6, blue(bb)], [s.cx + 46, s.y + 18, 0, 1.6, blue(bb)], [s.cx + 82, s.y + 10, 0, 1.6, blue(bb)], [s.cx + 22, s.y - 8, 0, 1.6, blue(bb)],
        [s.cx - 8, s.y + 14, 0, 1.6, nut(hz)], [s.cx + 4, s.y - 18, 0, 1.5, nut(hz)], [s.cx - 22, s.y + 2, 0, 1.6, nut(hz)], [s.cx + 100, s.y - 2, 0, 1.5, nut(hz)], [s.cx - 96, s.y + 6, 0, 1.5, nut(hz)],
        [s.cx + 6, s.y - 2, -150, 1.5, leaf(mint)], [s.cx + 10, s.y - 4, -100, 1.3, leaf(mint)]]));
  };

  D.porridge = (k) => {
    const fl = k.rad([[0, "#FFF6E0"], [1, "#E2CBA0"]]), cut = pearCut(k), wn = k.rad([[0, "#E4B678"], [0.6, "#B57D42"], [1, "#7E4E22"]]), r = rng("porridge");
    let dust = ""; for (let i = 0; i < 46; i++) { const a = r() * 6.28, d = Math.sqrt(r()); dust += C(180 + 34 + Math.cos(a) * 44 * d, 116 + Math.sin(a) * 12 * d, 0.6 + r() * 0.7, "#9A5A28", op(n1(0.45 + r() * 0.45))); }
    return bowl(k, { out: "cream", glaze: "terra", surf: k.rad([[0, "#FCF1DC"], [0.6, "#EEDDB8"], [1, "#D4B886"]], 0.4, 0.3, 0.8) }, (s) =>
      scatter("porr", s, [[34, () => flake(fl), 0.95]])
      + line(`M${s.cx - 90} ${s.y + 6}C${s.cx - 50} ${s.y - 6} ${s.cx + 10} ${s.y + 12} ${s.cx + 70} ${s.y - 4}`, "#fff", 3, op(0.35))
      + dust
      + place([[s.cx - 76, s.y + 2, -62, 1.9, cut()], [s.cx - 62, s.y - 8, -36, 1.9, cut()], [s.cx - 44, s.y - 12, -10, 1.9, cut()], [s.cx - 26, s.y - 10, 16, 1.9, cut()], [s.cx - 12, s.y - 2, 42, 1.9, cut()],
        [s.cx + 50, s.y - 16, 12, 1.5, walnut(wn, "#7A4A1E")], [s.cx + 74, s.y - 2, -20, 1.5, walnut(wn, "#7A4A1E")], [s.cx + 36, s.y + 12, 40, 1.4, walnut(wn, "#7A4A1E")]])
      + line(`M${s.cx - 20} ${s.y + 16}C${s.cx + 4} ${s.y + 4} ${s.cx + 30} ${s.y + 22} ${s.cx + 60} ${s.y + 10}C${s.cx + 76} ${s.y + 4} ${s.cx + 90} ${s.y + 12} ${s.cx + 98} ${s.y + 6}`, "#D98C22", 3.2, op(0.85))
      + line(`M${s.cx - 14} ${s.y + 14}C${s.cx + 6} ${s.y + 4} ${s.cx + 30} ${s.y + 20} ${s.cx + 58} ${s.y + 8}`, "#FFE3A0", 1, op(0.8)));
  };

  D.tofu = (k) => {
    const sc = k.rad([[0, "#FFF6BE"], [0.5, "#FFD860"], [1, "#E3A92C"]], 0.38, 0.3, 0.8), sp = k.lin([[0, "#5FA23E"], [1, "#24561A"]], 0, 0, 1, 1), ch = "#5EA03C";
    return plate(k, {}, (s) => {
      const r = rng("tofu"); let blobs = [];
      for (let i = 0; i < 40; i++) { const a = r() * 6.28, d = Math.sqrt(r()), x = s.cx + 26 + Math.cos(a) * 62 * d, y = s.y - 8 + Math.sin(a) * 20 * d; blobs.push([x, y, r() * 360, 1, E(0, 0, 6 + r() * 5, 4.4 + r() * 3, sc) + E(-2, -2, 3, 1.4, "#fff", op(0.55))]); }
      for (let i = 0; i < 6; i++) { const a = r() * 6.28, d = Math.sqrt(r()), x = s.cx + 26 + Math.cos(a) * 58 * d, y = s.y - 8 + Math.sin(a) * 18 * d; blobs.push([x, y - 1, r() * 360, 1.4, bigLeaf(sp)]); }
      let o = at(s.cx - 52, s.y - 2, -12, 1, `<g transform="scale(1.5 .86)">${toast(k)}</g>`) + place(blobs);
      for (let i = 0; i < 16; i++) o += R(s.cx - 20 + r() * 100, s.y - 22 + r() * 30, 4.4, 1.8, 0.9, ch, ` transform="rotate(${n1(r() * 180)} ${n1(s.cx + 30)} ${n1(s.y - 8)})"`);
      for (let i = 0; i < 26; i++) o += C(s.cx - 20 + r() * 110, s.y - 24 + r() * 34, 0.7, "#3A2E26", op(0.7));
      return o;
    });
  };

  D.hummus = (k) => {
    const hm = k.rad([[0, "#FBEBC8"], [0.6, "#EED39E"], [1, "#D6B274"]], 0.4, 0.3, 0.8), car = k.lin([[0, "#FFC274"], [0.5, "#F7942E"], [1, "#DE6614"]], 0, 0, 1, 1), sd = k.lin([[0, "#B4D06A"], [1, "#5E852C"]], 0, 0, 1, 1);
    const og = k.rad([[0, "#FFF4B8"], [0.6, "#E6C24A"], [1, "#B8922A"]], 0.4, 0.4, 0.7), pars = k.lin([[0, "#8CC25A"], [1, "#3C7A2A"]], 0, 0, 1, 1), cp = ball(k, ["#F8E2AE", "#D9AE66", "#A97A38"]);
    const ribbon = P("M-20 0C-13-8-7 3 0-3C7-9 13 1 20-4L20 2C13 7 7-4 0 3C-7 9-13-2-20 6Z", car) + line("M-19 0.4C-13-7-7 3 0-2.6C7-8.4 13 1 19-3.4", "#FFE0B0", 1, op(0.8));
    const spread = (key) => { const r = rng(key); let o = P("M-30-10C-32-22-14-27-2-23C10-29 32-23 30-8C36 2 28 19 13 17C0 23-21 21-26 11C-34 7-34-4-30-10Z", hm)
        + line("M-20-2C-20-12-4-16 6-12C16-8 16 2 6 5C-2 8-10 2-6-3C-2-8 6-6 6-2", "#CFA866", 3.4, op(0.5)) // the swirl of the spoon
        + P("M-6-3C-2-8 6-6 6-2C6 2 0 3-2 1C-5-1-8 0-6-3Z", og) + E(-2, -4, 3, 1, "#fff", op(0.7)); // a little olive oil in it
      for (let i = 0; i < 10; i++) o += C(-22 + r() * 44, -16 + r() * 28, 1, "#C8401E", op(0.7));
      return o + at(-12, -12, -14, 1, ribbon) + at(10, 8, 10, 1, ribbon) + at(16, -14, 34, 0.8, ribbon) + at(-18, 8, 40, 0.9, seed(sd)) + at(22, -2, -20, 0.9, seed(sd))
        + at(-4, 13, 0, 1, pea(cp)) + at(24, 11, 0, 0.95, pea(cp)) + at(-2, -19, 0, 0.6, herb(pars)) + at(-25, -6, 40, 0.55, herb(pars)); };
    return board(k, {}, (s) => {
      const t = (x, y, a, key) => at(x, y, a, 1, `<g transform="scale(1.62 .96)">${toast(k)}</g>` + `<g transform="translate(0 -3) scale(1.48 .88)">${spread(key)}</g>`);
      return t(s.cx - 64, s.y - 8, -8, "h1") + t(s.cx + 62, s.y - 2, 7, "h2");
    });
  };

  D.smoothie = (k) => {
    const gr = k.lin([[0, "#5A8A2A"], [0.12, "#8DBF48"], [0.3, "#B6DC72"], [0.7, "#86B93E"], [1, "#4E7A22"]], 0, 0, 1, 0), top = k.rad([[0, "#E6F5B4"], [1, "#A6CF5C"]], 0.4, 0.4, 0.7), fl = k.rad([[0, "#FFF6E0"], [1, "#E2CBA0"]]);
    const ban = k.lin([[0, "#FFEA8C"], [0.6, "#F6CC3A"], [1, "#D9A21A"]]), sp = k.lin([[0, "#5FA23E"], [1, "#24561A"]], 0, 0, 1, 1), r = rng("smoothie");
    let froth = ""; for (let i = 0; i < 14; i++) froth += C(146 + r() * 68, 54 + r() * 6, 0.8 + r() * 1.6, "#F4FBDC", op(0.8));
    let oats = ""; for (let i = 0; i < 6; i++) oats += at(156 + r() * 46, 52 + r() * 6, r() * 360, 0.8, flake(fl));
    return shade(k, 180, 204, 64, 8, 0.36) + shade(k, 262, 200, 70, 9, 0.3)
      + E(180, 40, 44, 10, "#fff", op(0.35))
      + P("M137 54L146 190C147 197 153 201 161 201H199C207 201 213 197 214 190L223 54Z", gr)
      + E(180, 54, 43, 9, top) + froth + oats
      + P("M135 40L145 192C146 200 152 205 161 205H199C208 205 214 200 215 192L225 40A45 10 0 0 0 135 40Z", k.lin([[0, "#fff", 0.45], [0.2, "#fff", 0.08], [0.8, "#fff", 0.05], [1, "#fff", 0.35]], 0, 0, 1, 0))
      + glassy(146, 64, 153, 186, 5, 0.55) + glassy(212, 66, 207, 180, 2, 0.4) + line("M135 40A45 10 0 0 0 225 40A45 10 0 0 0 135 40", "#fff", 2, op(0.7)) + E(180, 200, 30, 4.5, "#fff", op(0.3))
      + at(218, 176, -6, 1.2, P("M0 0C22 14 62 16 86 2C90 0 92 5 88 8C62 27 18 25-4 7C-7 3-3-2 0 0Z", ban) + E(-2, 3, 3.4, 3, "#6B4A1E") + E(87, 4, 3, 3, "#6B4A1E") + line("M6 4C26 14 56 15 78 6", "#FFF6C8", 2, op(0.7)) + C(30, 13, 1.6, "#8A5A22", op(0.6)) + C(46, 15, 1.2, "#8A5A22", op(0.5)))
      + at(124, 196, -164, 2, bigLeaf(sp)) + at(98, 190, -130, 1.7, bigLeaf(sp));
  };

  D.lenticchie = (k) => {
    const lent = k.rad([[0, "#B39561"], [0.6, "#7A5D38"], [1, "#523D24"]], 0.35, 0.3, 0.8), past = k.lin([[0, "#FFF4CF"], [0.5, "#F7D990"], [1, "#D9AA58"]]), car = k.lin([[0, "#FFBA66"], [1, "#E26E1C"]], 0, 0, 1, 1);
    const tube = () => R(-8, -5, 14, 10, 3.6, past) + E(5.8, 0, 2.8, 5, "#FCE7AE") + E(6, 0, 1.5, 2.9, "#9A3A20");
    return bowl(k, { surf: k.rad([[0, "#DE6B41"], [0.55, "#BA472B"], [1, "#87301C"]], 0.45, 0.35, 0.75) }, (s) =>
      scatter("lent", s, [[120, () => E(0, 0, 4.6, 3.2, lent), 0.96], [22, () => at(0, 0, 0, 1.5, tube()), 0.82], [10, () => R(-5, -5, 10, 10, 2.4, car), 0.85]])
      + oil(k, s, "lento") + sprig(k, s.cx - 20, s.y - 6, -12, 80, 1.3));
  };

  D.soup = (k) => {
    const sd = k.lin([[0, "#B9D66E"], [1, "#5E852C"]], 0, 0, 1, 1), pars = k.lin([[0, "#8CC25A"], [1, "#3C7A2A"]], 0, 0, 1, 1), r = rng("soup");
    const pk = (x, y, s) => { const a = k.rad([[0, "#FFB862"], [0.6, "#F07A22"], [1, "#BE4E0E"]], 0.35, 0.3, 0.85), b = k.rad([[0, "#FFA94E"], [0.6, "#E06818"], [1, "#A9420B"]], 0.35, 0.3, 0.85);
      return at(x, y, 0, s, E(-22, 4, 22, 26, b) + E(22, 4, 22, 26, b) + E(-10, 2, 22, 29, a) + E(10, 2, 22, 29, a) + E(0, 0, 18, 30, a) + P("M-3-27C-4-36 0-42 5-44C7-44 8-42 7-40C4-38 3-33 4-27Z", k.lin([[0, "#9AA552"], [1, "#4E5A22"]], 0, 0, 1, 0)) + E(-10, -12, 7, 11, "#fff", op(0.18))); };
    let chili = ""; for (let i = 0; i < 12; i++) chili += R(160 + r() * 60, 104 + r() * 20, 2.6, 1.6, 0.6, "#C8361E", ` transform="rotate(${n1(r() * 180)} 190 112)"`);
    return bowl(k, { out: "cream", glaze: "olive", over: shade(k, 56, 218, 38, 5, 0.32) + pk(54, 194, 0.8), surf: k.rad([[0, "#FFC56C"], [0.5, "#F79426"], [1, "#D66814"]], 0.42, 0.32, 0.8) }, (s) =>
      line(`M${s.cx} ${s.y}C${s.cx + 14} ${s.y - 4} ${s.cx + 18} ${s.y + 8} ${s.cx + 8} ${s.y + 12}C${s.cx - 6} ${s.y + 18} ${s.cx - 26} ${s.y + 8} ${s.cx - 22} ${s.y - 2}C${s.cx - 18} ${s.y - 16} ${s.cx + 10} ${s.y - 22} ${s.cx + 30} ${s.y - 12}C${s.cx + 50} ${s.y - 2} ${s.cx + 44} ${s.y + 18} ${s.cx + 22} ${s.y + 24}`, "#FFF6E4", 5)
      + line(`M${s.cx - 2} ${s.y - 1}C${s.cx + 12} ${s.y - 5} ${s.cx + 16} ${s.y + 6} ${s.cx + 7} ${s.y + 10}`, "#fff", 1.4, op(0.8))
      + chili + scatter("seeds", { cx: s.cx + 6, y: s.y, rx: 70, ry: 20 }, [[16, () => at(0, 0, 0, 1.5, seed(sd)), 1]])
      + at(s.cx - 56, s.y - 8, -20, 0.8, herb(pars)) + at(s.cx + 60, s.y + 2, 30, 0.75, herb(pars)) + at(s.cx - 30, s.y + 14, 60, 0.7, herb(pars)));
  };

  D.curry = (k) => {
    const rice = k.rad([[0, "#FFFFFF"], [0.7, "#F4F0E8"], [1, "#D8D0C0"]], 0.35, 0.3, 0.8), gr = k.lin([[0, "#FFFFFF"], [1, "#E4DDCE"]]), cp = ball(k, ["#F8E2AE", "#D9AE66", "#A97A38"]), sp = k.lin([[0, "#5FA23E"], [1, "#24561A"]], 0, 0, 1, 1), co = k.lin([[0, "#9AD06A"], [1, "#4A8A30"]], 0, 0, 1, 1);
    return bowl(k, { glaze: "terra", surf: k.rad([[0, "#FCC650"], [0.55, "#EB941E"], [1, "#BE6A10"]], 0.5, 0.35, 0.75) }, (s) => {
      const dome = `M${s.cx - 128} ${s.y + 10}C${s.cx - 130} ${s.y - 34} ${s.cx - 30} ${s.y - 50} ${s.cx - 6} ${s.y - 10}C${s.cx + 4} ${s.y + 10} ${s.cx - 56} ${s.y + 32} ${s.cx - 128} ${s.y + 10}Z`;
      return scatter("cp", { cx: s.cx + 56, y: s.y + 2, rx: 70, ry: 24 }, [[7, () => at(0, 0, 0, 1.5, bigLeaf(sp)), 0.9], [26, () => at(0, 0, 0, 1.5, pea(cp)), 0.95, false]])
        + line(`M${s.cx + 10} ${s.y + 14}C${s.cx + 40} ${s.y + 6} ${s.cx + 70} ${s.y + 20} ${s.cx + 104} ${s.y + 8}`, "#FFF3DA", 2.4, op(0.75))
        + P(dome, rice) + scatter("rice", { cx: s.cx - 66, y: s.y - 10, rx: 54, ry: 24 }, [[70, () => grain(gr), 0.95]])
        + at(s.cx + 34, s.y - 10, -20, 0.6, herb(co)) + at(s.cx + 84, s.y - 4, 30, 0.55, herb(co)) + at(s.cx + 60, s.y + 16, 10, 0.55, herb(co)) + at(s.cx - 40, s.y - 34, 0, 0.55, herb(co));
    });
  };

  D.chili = (k) => {
    const bn = ball(k, ["#CF5E64", "#922834", "#5E1420"], 0.35, 0.3), cn = k.rad([[0, "#FFF3A6"], [0.6, "#FFD23E"], [1, "#E9A812"]]), pep = k.lin([[0, "#FF7A4C"], [1, "#D8331E"]], 0, 0, 1, 1), co = k.lin([[0, "#9AD06A"], [1, "#4A8A30"]], 0, 0, 1, 1);
    const lime = at(300, 128, 18, 1.3, P("M-14 0A14 10 0 0 1 14 0Z", k.rad([[0, "#F4F9C4"], [1, "#C9E070"]], 0.5, 0.9, 0.9)) + line("M-13 0A13 9 0 0 1 13 0", "#5E9A2A", 2.6) + line("M0 0L-7-6M0 0L0-8M0 0L7-6", "#fff", 0.9, op(0.7)));
    const ears = R(14, 112, 30, 14, 7, "#C25A12") + R(316, 112, 30, 14, 7, "#C25A12");
    return bowl(k, { out: "orange", glaze: "cream", pot: true, h: 80, under: ears, over: lime, surf: k.rad([[0, "#DA5232"], [0.55, "#AE301C"], [1, "#7E1C12"]], 0.45, 0.35, 0.75) }, (s) =>
      scatter("chili", s, [[34, () => at(0, 0, 0, 1.45, bean(bn)), 0.95], [20, () => R(-3.6, -3, 7.2, 6.4, 2.2, cn), 0.9], [9, () => R(-4, -4, 8, 8, 2, pep), 0.85]])
      + at(s.cx - 40, s.y - 10, -20, 0.62, herb(co)) + at(s.cx + 20, s.y - 14, 30, 0.6, herb(co)) + at(s.cx + 4, s.y + 10, 70, 0.6, herb(co)) + at(s.cx - 80, s.y + 6, 10, 0.55, herb(co)));
  };

  D.polenta = (k) => {
    const pol = k.rad([[0, "#FFF1AE"], [0.5, "#FAD35C"], [1, "#E4A72C"]], 0.4, 0.3, 0.8), rag = k.rad([[0, "#A3643A"], [0.65, "#6E381B"], [1, "#4A220E"]], 0.4, 0.35, 0.75), m = mush(k), c = mushCut(k), g = k.lin([[0, "#96C35C"], [1, "#3E7A2A"]], 0, 0, 1, 1);
    return plate(k, {}, (s) => {
      const x = s.cx, y = s.y, r = rng("polenta");
      const mound = `M${x - 104} ${y + 6}C${x - 112} ${y - 24} ${x - 64} ${y - 44} ${x - 4} ${y - 42}C${x + 58} ${y - 44} ${x + 112} ${y - 26} ${x + 106} ${y + 4}C${x + 100} ${y + 26} ${x + 42} ${y + 33} ${x} ${y + 32}C${x - 54} ${y + 33} ${x - 100} ${y + 26} ${x - 104} ${y + 6}Z`;
      const sauce = `M${x - 64} ${y - 10}C${x - 70} ${y - 30} ${x - 24} ${y - 40} ${x + 12} ${y - 36}C${x + 54} ${y - 36} ${x + 76} ${y - 22} ${x + 70} ${y - 3}C${x + 63} ${y + 14} ${x + 22} ${y + 18} ${x - 6} ${y + 16}C${x - 40} ${y + 16} ${x - 60} ${y + 7} ${x - 64} ${y - 10}Z`;
      let o = P(mound, pol) + E(x - 46, y - 28, 34, 7, "#fff", op(0.4)) + P(sauce, rag) + E(x - 14, y - 26, 30, 5, "#fff", op(0.16));
      o += place([[x - 38, y - 20, -20, 2.1, c()], [x + 2, y - 30, 0, 2.1, m()], [x + 36, y - 14, 18, 2.1, c()], [x - 20, y + 2, 0, 2.1, m()], [x + 20, y + 6, -8, 2, c()], [x - 52, y + 2, 26, 1.9, c()]]);
      for (let i = 0; i < 12; i++) o += at(x - 56 + r() * 120, y - 30 + r() * 44, r() * 360, 0.36, herb(g));
      return o + sprig(k, x + 70, y - 34, 150, 40, 0.7);
    });
  };

  D.stirfry = (k) => {
    const nd = k.lin([[0, "#FCE6A8"], [1, "#DDAE5A"]]), cb = k.lin([[0, "#F2F8CC"], [1, "#B9D06A"]], 0, 0, 1, 1), car = k.lin([[0, "#FFBA66"], [1, "#E26E1C"]]), on = "#6FAE3E", tf = tofu(k), wood = k.lin([[0, "#E8BC82"], [1, "#B98446"]]);
    const handle = at(318, 112, -10, 1, R(0, -7, 70, 14, 7, k.lin([[0, "#5A5A60"], [1, "#2A2A2E"]])));
    const sticks = at(352, 62, 146, 1, R(0, -2.6, 140, 5.2, 2.6, wood)) + at(356, 76, 152, 1, R(0, -2.6, 140, 5.2, 2.6, wood));
    return bowl(k, { glaze: "char", h: 58, deep: 11, under: handle, over: sticks, surf: k.rad([[0, "#9A6A3A"], [1, "#4E3018"]]) }, (s) => {
      const r = rng("noodles"); let o = "";
      for (let i = 0; i < 30; i++) { const p = () => { const a = r() * 6.28, d = Math.sqrt(r()) * 0.86; return [s.cx + Math.cos(a) * s.rx * d, s.y + Math.sin(a) * s.ry * d]; }, [a, b, c, d] = [p(), p(), p(), p()]; const dd = `M${n1(a[0])} ${n1(a[1])}C${n1(b[0])} ${n1(b[1])} ${n1(c[0])} ${n1(c[1])} ${n1(d[0])} ${n1(d[1])}`; o += line(dd, i % 3 ? nd : "#D9A852", 3.6) + line(dd, "#FFF6DA", 1, op(0.5)); }
      return o + scatter("fry", s, [[9, () => at(0, 0, 0, 1.6, tf()), 0.72, false], [9, () => at(0, 0, 0, 1.6, P("M-12 0C-6-5 6-5 12 0C6-2-6-2-12 0Z", cb)), 0.8], [10, () => R(-8, -1.6, 16, 3.2, 1.6, car), 0.8], [12, () => C(0, 0, 2.6, "#E6F5C4", ` stroke="${on}" stroke-width="1.4"`), 0.8], [26, () => E(0, 0, 1.3, 0.7, "#FBF4DE"), 0.8]]);
    });
  };

  D.baked = (k) => {
    const red = k.rad([[0, "#FF8A6E"], [0.35, "#EE3B36"], [0.8, "#B3152C"], [1, "#7E0D1E"]], 0.32, 0.26, 0.9), blush = k.rad([[0, "#FFC95A", 0.7], [1, "#FFC95A", 0]], 0.5, 0.5, 0.5);
    const flesh = k.lin([[0, "#FFF4CF"], [1, "#E9CD8A"]]), oat = k.rad([[0, "#FBE3A8"], [0.7, "#E2B465"], [1, "#BE8638"]]), wn = k.rad([[0, "#E4B678"], [0.6, "#B57D42"], [1, "#7E4E22"]]), lf = k.lin([[0, "#8CCB5E"], [1, "#3C7E2E"]], 0, 0, 1, 1);
    const APPLE = "M0-24C9-31 31-30 34-6C37 16 21 33 0 31C-21 33-37 16-34-6C-31-30-9-31 0-24Z";
    const cap = P("M-15 0C-15-9 15-9 15 0C8 3-8 3-15 0Z", red) + E(0, 0.4, 15, 2.6, flesh) + E(-7, -4.4, 4, 1.4, "#fff", op(0.45)) + line("M0-6C0-12 2-16 5-18", "#6B4220", 2.6) + at(5, -17, -40, 0.75, leaf(lf));
    const apple = (key, side) => { const r = rng(key); let o = P(APPLE, red) + E(16, 12, 14, 16, blush) + line("M-26-4C-28 10-20 22-8 27", "#7E0D1E", 1.6, op(0.3)) + E(-15, -10, 9, 6, "#fff", op(0.5)) + E(-22, 3, 2.6, 5, "#fff", op(0.25));
      o += E(0, -24, 20, 6.4, "#8E1A1E") + E(0, -24.6, 18, 5.4, flesh); // the top is cut off, the core taken out
      for (let i = 0; i < 16; i++) o += E(-12 + r() * 24, -31 + r() * 9, 3 + r() * 2.4, 2.2 + r() * 1.4, oat); // filled with oats, nuts and raisins
      o += C(-6, -31, 1.8, "#5A2A2E") + C(8, -27, 1.6, "#5A2A2E") + C(-12, -26, 1.5, "#5A2A2E") + at(-1, -33, 14, 0.6, walnut(wn, "#7A4A1E"));
      return o + at(side * 12, -38, side * 22, 1, cap); };
    return bowl(k, { out: "terra", glaze: "cream", rx: 152, ry: 46, h: 42, deep: 12, over: shade(k, 296, 174, 36, 5, 0.3) + at(292, 166, -12, 1, stick(k)), surf: k.rad([[0, "#F9CB72"], [0.6, "#E39A3A"], [1, "#B6662A"]]) }, (s) =>
      oil(k, s, "bake", 5) + at(s.cx - 50, s.y - 12, -6, 1.3, apple("a1", 1)) + at(s.cx + 52, s.y - 6, 8, 1.2, apple("a2", -1)));
  };

  D.crumble = (k) => {
    const cr = k.rad([[0, "#FFEDB8"], [0.5, "#F0C470"], [1, "#C58A3A"]], 0.35, 0.3, 0.8), dk = k.rad([[0, "#EAAE5E"], [1, "#9E6224"]], 0.35, 0.3, 0.8), juice = k.rad([[0, "#FFE7A0"], [0.6, "#EDB955"], [1, "#B9772A"]]), pc = k.lin([[0, "#FFF8DA"], [1, "#EFD893"]], 0, 0, 1, 1), sil = k.lin([[0, "#FBFBFD"], [1, "#AEB1BA"]], 0, 0, 1, 1);
    const pear = shade(k, 68, 208, 26, 4, 0.3) + at(62, 176, -12, 1.05, P("M0-34C6-34 8-26 8-20C8-12 18-6 18 8C18 22 10 30 0 30C-10 30-18 22-18 8C-18-6-8-12-8-20C-8-26-6-34 0-34Z", k.rad([[0, "#F4F09A"], [0.6, "#CCD54E"], [1, "#8FA02A"]])) + E(8, 12, 8, 10, "#E0603A", op(0.2)) + line("M0-33C0-38 2-42 5-44", "#6B4A26", 2.4) + at(3, -40, -30, 0.6, leaf("#6FA83A")) + E(-6, -10, 3, 8, "#fff", op(0.3)));
    const lump = (q) => { const w = 3.8 + q * 4.4; return P(`M${n1(-w)} 1C${n1(-w)} ${n1(-w * 0.9)} ${n1(w * 0.3)} ${n1(-w)} ${n1(w)} ${n1(-w * 0.2)}C${n1(w * 1.1)} ${n1(w * 0.5)} ${n1(-w * 0.4)} ${n1(w * 0.8)} ${n1(-w)} 1Z`, q > 0.9 ? dk : cr) + E(-w * 0.3, -w * 0.45, w * 0.35, w * 0.16, "#fff", op(0.5)); };
    return bowl(k, { out: "olive", glaze: "cream", rx: 150, ry: 46, h: 44, deep: 10, over: at(244, 124, -28, 1, R(0, -3.6, 96, 7.2, 3.6, sil)) + pear, surf: k.rad([[0, "#F6D082"], [0.6, "#DDA455"], [1, "#B57A32"]]) }, (s) =>
      scatter("crumb", s, [[70, () => C(0, 0, 1.3, "#B97A34", op(0.55)), 0.95], [96, lump, 0.97]])
      + E(s.cx + 58, s.y + 8, 42, 14, "#8A5A22", op(0.45)) + E(s.cx + 58, s.y + 9, 39, 12.4, juice)
      + scatter("pf", { cx: s.cx + 58, y: s.y + 9, rx: 34, ry: 9 }, [[9, () => R(-5.4, -4.4, 10.8, 8.8, 2.6, pc) + E(-1.6, -2, 2.4, 1, "#fff", op(0.7)), 0.85]])
      + E(s.cx + 62, s.y + 10, 15, 8, sil) + E(s.cx + 59, s.y + 7, 6, 2.4, "#fff", op(0.7)));
  };

  D.bananabread = (k) => {
    const crust = k.lin([[0, "#B9733A"], [1, "#6E3A14"]], 0, 0, 0, 1), top = k.rad([[0, "#C88440"], [0.6, "#94511E"], [1, "#6A3410"]], 0.4, 0.3, 0.8), crumb = k.rad([[0, "#FBDA98"], [0.7, "#EBBC72"], [1, "#D49C50"]], 0.4, 0.35, 0.8), ban = k.lin([[0, "#FBDC86"], [0.6, "#EDB44E"], [1, "#C07E2A"]]), wn = "#8E5A2A";
    const sl = (sd) => { const r = rng(sd); let o = P("M-26 28V-4C-26-22-14-30 0-30C14-30 26-22 26-4V28Z", "#8E4E20") + P("M-22 25V-4C-22-19-12-25 0-25C12-25 22-19 22-4V25Z", crumb);
      for (let i = 0; i < 9; i++) o += E(-16 + r() * 32, -16 + r() * 36, 1.6 + r() * 1.6, 1.2 + r(), i % 3 ? wn : "#3E2010", op(0.8)); return o + E(-8, -14, 7, 3, "#fff", op(0.3)); };
    return board(k, {}, (s) =>
      E(150, 156, 82, 10, "#4A2E10", op(0.25))
      + P("M74 98C74 92 80 88 86 88H226C232 88 238 92 238 98V146C238 154 232 158 224 158H88C80 158 74 154 74 146Z", crust)
      + P("M74 98C76 70 110 58 156 58C202 58 236 70 238 98C230 106 82 106 74 98Z", top)
      + P("M92 80C112 60 200 58 222 74C227 78 222 84 215 82C196 70 120 72 101 88C94 92 87 86 92 80Z", ban) + line("M100 80C124 66 190 64 214 76", "#FFEFC0", 2.4, op(0.8)) + line("M108 82C130 72 186 70 206 78", "#9A5A1E", 1, op(0.45))
      + E(126, 72, 22, 5, "#fff", op(0.2))
      + at(258, 146, 10, 1.05, sl("s1")) + at(296, 154, 16, 1, sl("s2")));
  };

  D.mousse = (k) => {
    const ch = k.lin([[0, "#4A2412"], [0.15, "#8A5232"], [0.45, "#62321A"], [1, "#2E1408"]], 0, 0, 1, 0), tp = k.rad([[0, "#A56E4C"], [0.6, "#6A3A20"], [1, "#4A2412"]], 0.4, 0.3, 0.8), seg = segment(k), cp = ball(k, ["#F8E2AE", "#D9AE66", "#A97A38"]);
    const man = at(64, 136, 0, 1, C(0, 0, 26, ball(k, ["#FFC55A", "#F58A1A", "#C25A0A"])) + E(-8, -10, 7, 4, "#fff", op(0.35)) + at(2, -26, -30, 0.9, leaf(k.lin([[0, "#7CC05A"], [1, "#2E7A2E"]], 0, 0, 1, 1))));
    const cup = (x, y, s, key) => { const r = rng(key); let dust = ""; for (let i = 0; i < 16; i++) dust += C(-24 + r() * 48, 13 + r() * 9, 0.7, "#2E1408", op(0.6));
      return at(x, y, 0, s, shade(k, 0, 98, 46, 7, 0.36) + E(0, 0, 40, 9, "#E6EBEF", op(0.6)) // the far side of the glass
        + P("M-36.4 22L-31 86C-30 92-25 95-18 95H18C25 95 30 92 31 86L36.4 22Z", ch)
        + P("M-36.4 22C-33 10-22 12-16 6C-8-2 6 0 12 6C18 12 30 8 36.4 22C24 28-24 28-36.4 22Z", tp) + dust + E(-12, 10, 10, 3, "#fff", op(0.25))
        + at(10, 8, -20, 1, seg()) + at(-7, 10, 14, 0.9, seg()) + line("M20 10C24 4 28 6 30 0", "#F58A1A", 1.6)
        + P("M-40 0L-31.6 90C-30.6 96-24 100-16 100H16C24 100 30.6 96 31.6 90L40 0A40 9 0 0 0-40 0Z", k.lin([[0, "#fff", 0.5], [0.18, "#fff", 0.08], [0.8, "#fff", 0.05], [1, "#fff", 0.4]], 0, 0, 1, 0))
        + glassy(-31, 8, -25, 88, 4, 0.55) + line("M-40 0A40 9 0 0 0 40 0A40 9 0 0 0-40 0", "#fff", 1.8, op(0.75)) + E(0, 96, 24, 3.2, "#fff", op(0.25))); };
    return man + cup(140, 80, 1.06, "m1") + cup(232, 98, 0.96, "m2") + place([[96, 206, 0, 1.5, pea(cp)], [116, 212, 0, 1.5, pea(cp)], [300, 210, 0, 1.5, pea(cp)], [284, 214, 0, 1.4, pea(cp)]]);
  };

  D.ricepud = (k) => {
    const gr = k.lin([[0, "#FFFFFF"], [1, "#E9E0CF"]]), seg = segment(k), r = rng("ricepud");
    let dust = ""; for (let i = 0; i < 90; i++) { const a = r() * 6.28, d = Math.sqrt(r()); dust += C(176 + Math.cos(a) * 64 * d, 112 + Math.sin(a) * 15 * d, 0.5 + r() * 0.7, "#9A5A28", op(n1(0.3 + r() * 0.5))); }
    return bowl(k, { out: "terra", glaze: "cream", over: at(96, 76, -16, 1.1, stick(k)), surf: k.rad([[0, "#FFFCF4"], [0.6, "#F4EADA"], [1, "#D8C8AA"]], 0.4, 0.3, 0.8) }, (s) =>
      scatter("rice", s, [[110, () => grain(gr), 0.96]]) + dust
      + place([[s.cx + 36, s.y - 6, -18, 1.9, seg()], [s.cx + 74, s.y + 6, 14, 1.9, seg()], [s.cx + 96, s.y - 12, -6, 1.8, seg()], [s.cx + 4, s.y + 10, 10, 1.8, seg()]]));
  };

  D.frozen = (k) => {
    const pk = k.rad([[0, "#FFD2E4"], [0.5, "#EE7CB0"], [1, "#B43E7C"]], 0.36, 0.3, 0.8), rb = k.rad([[0, "#FF7A8E"], [0.6, "#DC2F52"], [1, "#9E1534"]]), bb = ball(k, ["#7C82CC", "#40418C", "#22224F"]), mint = k.lin([[0, "#8FD07A"], [1, "#3E8A3C"]], 0, 0, 1, 1);
    const scoop = (sd, rr) => { const r = rng(sd); let o = P(`M${-rr} 4C${-rr} ${-rr * 1.2} ${rr} ${-rr * 1.2} ${rr} 4C${rr * 0.8} 8 ${rr * 0.6} 4 ${rr * 0.4} 9C${rr * 0.2} 5 0 10 ${-rr * 0.2} 6C${-rr * 0.4} 10 ${-rr * 0.7} 5 ${-rr} 4Z`, pk);
      for (let i = 0; i < 12; i++) o += C(-rr * 0.6 + r() * rr * 1.2, -rr * 0.8 + r() * rr, 0.9, "#8E2A5E", op(0.4)); return o + E(-rr * 0.36, -rr * 0.56, rr * 0.3, rr * 0.16, "#fff", op(0.45)); };
    return bowl(k, { out: "cream", glaze: "cream", y: 118, surf: k.rad([[0, "#F9C6DA"], [1, "#D9779F"]]) }, (s) =>
      at(s.cx - 40, s.y - 8, -6, 1, scoop("f1", 40)) + at(s.cx + 42, s.y - 6, 6, 1, scoop("f2", 38)) + at(s.cx, s.y - 40, 0, 1, scoop("f3", 37))
      + place([[s.cx - 10, s.y - 78, 0, 1.8, rasp(rb)], [s.cx + 14, s.y - 74, 0, 1.6, blue(bb)], [s.cx + 2, s.y - 84, -20, 1.4, leaf(mint)], [s.cx - 2, s.y - 82, -150, 1.3, leaf(mint)], [s.cx + 56, s.y - 36, 0, 1.6, blue(bb)], [s.cx - 64, s.y - 34, 0, 1.7, rasp(rb)]]));
  };

  // Sprouts: broccoli on white stems, radish on pink ones. o.bottle: the small green bottle instead of the jar; o.cloth: a cloth instead of the steel lid; o.g: from seeds (0) to ready (1)
  D.jar = (k, o = {}) => {
    const r = rng("jar"), b = !!o.bottle, g = o.g === undefined ? 1 : o.g, lf = [k.lin([[0, "#A9DC78"], [1, "#4F9A3A"]], 0, 0, 1, 1), k.lin([[0, "#8CCB62"], [1, "#357E30"]], 0, 0, 1, 1)], stem = ["#F6FAE4", "#E4EFC4", "#F0A9C4"], sd = ball(k, ["#A8784A", "#6E4526", "#432612"]);
    const shape = b ? "M160 42V60C160 74 136 80 136 100V190C136 202 144 208 156 208H204C216 208 224 202 224 190V100C224 80 200 74 200 60V42Z" : "M122 74C122 64 130 60 140 60H220C230 60 238 64 238 74V190C238 202 230 208 218 208H142C130 208 122 202 122 190Z";
    const x0 = b ? 142 : 128, w = b ? 76 : 104, y0 = b ? 104 : 76, h = b ? 66 : 92, inside = k.clip(shape);
    let roots = "", grow = [], seeds = "", spill = "";
    for (let i = 0; i < (b ? 34 : 46); i++) { const t = `M${n1(x0 - 4 + r() * (w + 8))} ${n1(176 + r() * 30)}q${n1(-12 + r() * 24)} ${n1(-8 + r() * 10)} ${n1(-16 + r() * 32)} ${n1(-4 + r() * 10)}`; if (g > 0.15) roots += line(t, i % 5 ? "#F7F9EA" : "#F3C3D5", 2.2, op(0.9)); }
    for (let i = 0; i < (b ? 46 : 64); i++) { const x = x0 + r() * w, top = y0 + Math.pow(r(), 0.8) * h; grow.push([200 - (200 - top) * g, x, x + (r() - 0.5) * 20, r() * 50 - 25, (0.78 + r() * 0.34) * Math.min(1, 0.4 + g * 0.6), i % 4 === 0 ? 2 : i % 2, i % 2]); }
    const tuft = g > 0.15 ? grow.sort((a, c) => a[0] - c[0]).map(([y, x, a0, a, z, c, d]) => line(`M${n1(a0)} 202Q${n1(a0 + (x - a0) * 0.2)} ${n1((y + 202) / 2)} ${n1(x)} ${n1(y)}`, stem[c], 2.6) + (g > 0.3 ? at(x, y, a, z, P("M0 1C-2-8-12-11-14-5C-15 1-6 3 0 1Z", lf[d]) + P("M0 1C2-8 12-11 14-5C15 1 6 3 0 1Z", lf[1 - d]) + line("M-3-1.6C-6-4-9-4.6-11-4", "#fff", 1, op(0.45))) : C(x, y, 3.2, sd))).join("") : "";
    if (g < 0.45) for (let i = 0; i < 90; i++) { const x = x0 - 2 + r() * (w + 4), y = 206 - Math.pow(r(), 1.6) * 20; seeds += C(x, y, 3.4, sd) + E(x - 1, y - 1.2, 1.2, 0.7, "#fff", op(0.4)); }
    (b ? [[84, 206], [96, 212], [108, 206], [258, 212], [272, 206]] : [[62, 206], [74, 212], [86, 205], [98, 213], [270, 212], [284, 206], [296, 213], [80, 218], [278, 219]]).forEach(([x, y]) => { spill += E(x + 1, y + 3.4, 4.4, 1.4, k.ink, op(0.22)) + C(x, y, 3.8, sd) + E(x - 1.2, y - 1.4, 1.3, 0.8, "#fff", op(0.5)); });
    const cloth = k.lin([[0, "#FFFFFF"], [0.55, "#F3EEE4"], [1, "#D9CFBF"]], 0, 0, 1, 1);
    const glass = b
      ? P(shape, k.lin([[0, "#1F6B2C", 0.62], [0.2, "#3E9A47", 0.34], [0.55, "#3E9A47", 0.26], [0.82, "#2C8038", 0.42], [1, "#175A25", 0.7]], 0, 0, 1, 0)) + glassy(146, 104, 146, 178, 5, 0.5) + line("M215 108V156", "#fff", 2.4, op(0.35)) + line("M150 203C168 207 194 207 210 203", "#fff", 2, op(0.4))
      : P(shape, k.lin([[0, "#fff", 0.6], [0.14, "#fff", 0.12], [0.8, "#fff", 0.04], [1, "#fff", 0.42]], 0, 0, 1, 0)) + glassy(132, 82, 132, 178, 5, 0.6) + line("M229 92V150", "#fff", 2.4, op(0.5)) + line("M134 203C160 207 200 207 226 203", "#fff", 2, op(0.6));
    const steelLid = () => {
      const steel = k.lin([[0, "#8D98A4"], [0.16, "#EDF1F4"], [0.42, "#B9C2CB"], [0.72, "#DDE3E8"], [1, "#7F8A96"]], 0, 0, 1, 0), hole = k.clip("M131 47.6A49 11 0 0 1 229 47.6A49 11 0 0 1 131 47.6Z");
      let ribs = "", mesh = ""; for (let i = 0; i < 25; i++) { const t = -1.42 + i * 0.1183, x = 180 + 60 * Math.sin(t), y = 46 + 16 * Math.cos(t); ribs += line(`M${n1(x)} ${n1(y + 6)}V${n1(y + 14)}`, "#7B8692", 1.4, op(0.6)); }
      for (let x = 132; x < 230; x += 4) mesh += line(`M${x} 35V60`, "#95A0AB", 0.7); for (let y = 37; y < 60; y += 2.6) mesh += line(`M130 ${n1(y)}H230`, "#95A0AB", 0.7);
      return P("M120 46V64C120 73 147 80 180 80S240 73 240 64V46Z", steel) + ribs + E(180, 46, 60, 15.6, k.lin([[0, "#FBFCFD"], [0.5, "#D3DAE1"], [1, "#AEB8C2"]], 0, 0, 1, 1)) + E(180, 46.6, 50, 11.8, "#85909C") + E(180, 47.6, 49, 11, "#E6EBEF") + `<g clip-path="${hole}">${mesh}</g>` + line("M126 42C134 35 152 32 170 31.4", "#fff", 2.6, op(0.9)) + line("M128 56V66", "#fff", 4, op(0.55));
    };
    const cover = P("M128 44C128 34 146 28 180 28S232 34 232 44C236 52 240 62 243 74C236 71 232 79 225 75C219 72 214 80 207 76C200 73 196 81 188 77C181 74 176 81 169 77C162 74 156 80 150 76C143 73 138 79 131 75C126 73 122 76 117 74C120 62 124 52 128 44Z", cloth) + P("M130 45C130 37 150 32 180 32S230 37 230 45C230 50 208 53 180 53S130 50 130 45Z", "#fff", op(0.55)) + line("M128 56C142 62 218 62 232 56", "#4C7C2E", 4) + line("M150 62L147 72M172 64L170 74M196 64L198 73M218 61L222 70", "#B9AD98", 1.4, op(0.6));
    return shade(k, 180, 212, b ? 64 : 86, 10, 0.4) + P(shape, b ? "#CFE9CF" : "#EDF7EE", op(0.75)) + `<g clip-path="${inside}">${roots}${tuft}${seeds}</g>` + glass
      + (b ? `<g transform="translate(91.8 16) scale(.49)">${cover}</g>` : o.cloth ? cover : steelLid()) + spill;
  };

  // svg(id, box, o): o.tint is the recipe's colour (y g r b o v); o.small draws the pancakes on a smaller plate, for the square picture of their list
  root.Dishes = { svg(id, box = "0 0 360 230", o = {}) { const k = kit(), t = TINT[o.tint] ? o.tint : "y", f = D[id]; k.ink = INK[t]; const bg = back(k, t), body = f ? f(k, o) : ""; return `<svg viewBox="${box}" preserveAspectRatio="xMidYMid slice" aria-hidden="true">${k.defs()}${bg}${body}</svg>`; }, has: (id) => !!D[id] };
})(typeof window !== "undefined" ? window : globalThis);
