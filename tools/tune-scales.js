// Usage: node tools/tune-scales.js games/bazaar-scales.html [NAME=value ...] [--games 200]
// Loads Bazaar Scales' own RULES block, optionally overrides constants (e.g. SUB_LIMIT=5),
// and lets two bot players play full games. Prints how long games last and how they score.
const fs = require("fs");
const args = process.argv.slice(2), file = args[0];
const games = +(args[args.indexOf("--games") + 1] || 0) || 200;
let rules = fs.readFileSync(file, "utf8").split("/*RULES*/")[1].split("/*END RULES*/")[0];
for (const a of args.slice(1)) {
  const m = a.match(/^([A-Z_]+)=(.+)$/);
  if (m) rules = rules.replace(new RegExp(`\\b${m[1]} = [^,;]+`), `${m[1]} = ${m[2]}`);
}
const G = new Function(rules + "; return { put, legalPans, tilts, comboStep, saleScore, drawItem, orderStep, SUB_LIMIT, MAIN_LIMIT, CAP, ORDER_BONUS, HEARTS };")();

function mulberry32(a) { return () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
// How a sensible player rates a position after a move.
let order = {}; // the customer the bots are currently serving (set by play())
function value(res, i, t) {
  t = res.as;
  const tl = G.tilts(res.pans);
  const risk = Math.abs(tl.left) / G.SUB_LIMIT + Math.abs(tl.right) / G.SUB_LIMIT + Math.abs(tl.main) / G.MAIN_LIMIT;
  const same = res.pans[i].filter(x => x === t).length;
  const room = res.pans.reduce((s, p) => s + (G.CAP - p.length), 0);
  const wanted = order.t === t ? (res.sold ? 12 : same * 2) : 0;
  return res.sold * 10 + (res.sold ? 0 : same * 2) + wanted - risk * 3 + room * 0.1;
}
const casual = (pans, t) => {
  let best = null;
  for (const i of [0, 1, 2, 3]) { const r = G.put(pans, i, t); if (r) { const v = value(r, i, t) + Math.random() * 0.01; if (!best || v > best.v) best = { v, r }; } }
  return best && best.r;
};
const careful = (pans, t, nxt) => {
  let best = null;
  for (const i of [0, 1, 2, 3]) {
    const r = G.put(pans, i, t);
    if (!r) continue;
    let v = value(r, i, t), b2 = -100, n2 = 0;
    for (const j of [0, 1, 2, 3]) { const r2 = G.put(r.pans, j, nxt); if (r2) { n2++; b2 = Math.max(b2, value(r2, j, nxt)); } }
    v += n2 ? 0.8 * b2 + n2 * 0.5 : -1000;
    if (!best || v > best.v) best = { v, r };
  }
  return best && best.r;
};
function play(bot, seed, cap = 1500) {
  const rand = mulberry32(seed);
  let pans = [[], [], [], []], score = 0, combo = 0, left = 0, cur = G.drawItem(rand, 0), nxt = G.drawItem(rand, 0), moves = 0, served = 0, hearts = G.HEARTS;
  order = { gap: 3 };
  for (; moves < cap; moves++) {
    const r = bot(pans, cur, nxt) || { pans, sold: 0, as: -1, dropped: true }; // nothing fits: the item falls off
    if (r.dropped && --hearts <= 0) break;
    [combo, left] = G.comboStep(combo, left, r.sold);
    const o = G.orderStep(order, r.sold ? r.as : -1, rand, score);
    if (r.sold) score += G.saleScore(r.as, combo) * (o.served ? 1 + G.ORDER_BONUS : 1);
    if (o.served) served++;
    order = o.next; pans = r.pans; cur = nxt; nxt = G.drawItem(rand, score);
  }
  return { moves, score, served };
}
const q = (a, p) => a[Math.min(a.length - 1, Math.floor(a.length * p))];
for (const [name, bot] of [["casual", casual], ["careful", careful]]) {
  const res = Array.from({ length: games }, (_, s) => play(bot, s + 1));
  const mv = res.map(r => r.moves).sort((a, b) => a - b), sc = res.map(r => r.score).sort((a, b) => a - b);
  const sv = res.map(r => r.served).sort((a, b) => a - b);
  console.log(`${name.padEnd(8)} moves p10 ${q(mv, .1)}  median ${q(mv, .5)}  p90 ${q(mv, .9)}  capped ${mv.filter(m => m >= 1500).length}/${games}  | score median ${q(sc, .5)} | customers served median ${q(sv, .5)}`);
}
