// Usage: node tools/tune-ferry.js games/ferry-captain.html [NAME=value ...] [--games 200]
// Loads Ferry Captain's own RULES block, optionally overrides constants (e.g. SPAWN_TOP=2),
// and lets two bot captains play. Prints how many turns games last.
const fs = require("fs");
const args = process.argv.slice(2), file = args[0];
const games = +(args[args.indexOf("--games") + 1] || 0) || 200;
let rules = fs.readFileSync(file, "utf8").split("/*RULES*/")[1].split("/*END RULES*/")[0];
for (const a of args.slice(1)) {
  const m = a.match(/^([A-Z_]+)=(.+)$/);
  if (m) rules = rules.replace(new RegExp(`\\b${m[1]} = [^,;]+`), `${m[1]} = ${m[2]}`);
}
const G = new Function(rules + "; return { sail, startState, comboStep, deliverScore, PIERS, MAX_WAIT, SEATS };")();
function mulberry32(a) { return () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
const quiet = () => 0.999; // planning ignores passengers who haven't arrived yet
// How good a stop is: people home, people picked up (more if they were about to give up),
// relief for crowded piers, and a big penalty for anyone who gives up.
const stopValue = (s, r) => {
  const here = s.wait[r.s.at], urgent = here.slice().sort((a, b) => a.p - b.p).slice(0, r.boarded.length).filter(p => p.p <= 3).length;
  return r.dropped * 3 + r.boarded.length + urgent * 4 + (here.length >= 4 ? here.length * 2 : 0) - r.left.length * 12;
};
const casual = s => [1, -1].map(d => ({ d, v: stopValue(s, G.sail(s, d, quiet)) + Math.random() * 0.01 })).sort((a, b) => b.v - a.v)[0].d;
const careful = s => {
  let best = null;
  for (const d1 of [1, -1]) {
    const r1 = G.sail(s, d1, quiet);
    let v2 = -Infinity;
    for (const d2 of [1, -1]) {
      const r2 = G.sail(r1.s, d2, quiet);
      let v3 = -Infinity;
      for (const d3 of [1, -1]) v3 = Math.max(v3, stopValue(r2.s, G.sail(r2.s, d3, quiet)));
      v2 = Math.max(v2, stopValue(r1.s, r2) + 0.8 * v3);
    }
    const v = stopValue(s, r1) + 0.8 * v2 + Math.random() * 0.01;
    if (!best || v > best.v) best = { d: d1, v };
  }
  return best.d;
};
function play(bot, seed, cap = 2000) {
  const rand = mulberry32(seed);
  let s = G.startState(rand), turns = 0, score = 0, combo = 0;
  for (; turns < cap; turns++) {
    const r = G.sail(s, bot(s), rand);
    s = r.s; combo = G.comboStep(combo, r.dropped); score += G.deliverScore(r.dropped, combo);
    if (s.hearts <= 0) break;
  }
  return { turns, score };
}
const q = (a, p) => a[Math.min(a.length - 1, Math.floor(a.length * p))];
for (const [name, bot] of [["casual", casual], ["careful", careful]]) {
  const res = Array.from({ length: games }, (_, i) => play(bot, i + 1));
  const t = res.map(r => r.turns).sort((a, b) => a - b), sc = res.map(r => r.score).sort((a, b) => a - b);
  console.log(`${name.padEnd(8)} turns p10 ${q(t, .1)}  median ${q(t, .5)}  p90 ${q(t, .9)}  capped ${t.filter(x => x >= 2000).length}/${games} | score median ${q(sc, .5)}`);
}
