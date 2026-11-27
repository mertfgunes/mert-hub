// Usage: node tools/tune-levels.js games/lantern-night.html [--write]
// Loads the game's own RULES block (including its fair dealer), simulates a casual player,
// and picks each level's lantern budget so win rates follow the planned difficulty curve.
const fs = require("fs");
const file = process.argv[2], write = process.argv.includes("--write");
const html = fs.readFileSync(file, "utf8");
const rules = html.split("/*RULES*/")[1].split("/*END RULES*/")[0];
const G = new Function(rules + "; return { N, LEVELS, step, value, levelSpec, mulberry32, playSeq, deal, careful };")();
const { N, LEVELS, step, value, levelSpec, mulberry32, playSeq, deal } = G;

// A casual player: best-looking move right now, ignores the "next" lantern, small randomness.
const casualBot = noise => (R, c) => {
  let best = -1e9, bk = -1;
  for (let k = 0; k < N; k++) if (R[k] === null) { const v = value(step(R, k, c), k, c) + noise() * 0.05; if (v > best) { best = v; bk = k; } }
  return bk;
};
function winRate(base, budget, games) {
  const spec = { ...base, budget };
  let w = 0, dealt = 0;
  for (let s = 1; s <= games; s++) {
    const seq = deal(spec, mulberry32(s * 2654435761 >>> 0));
    dealt += playSeq(spec, seq, G.careful);
    w += playSeq(spec, seq, casualBot(mulberry32(s ^ 0x5bd1e995)));
  }
  return { casual: w / games, fair: dealt / games };
}
// Planned difficulty for a casual player.
function target(n) {
  if (n <= 3) return 0.97;
  if (n <= 10) return n % 5 === 0 ? 0.8 : 0.95;           // chapter 1: learning, nearly always winnable
  let t = Math.max(0.3, 0.9 - (n - 11) * 0.012);           // then a steady climb
  if (n % 5 === 0) t = Math.max(0.2, t - 0.2);             // every 5th level is a hard spike
  else if (n % 5 === 1) t += 0.07;                          // and a breather right after
  return Math.min(0.95, t);
}
const GAMES = +(process.env.GAMES || 200), budgets = [];
console.log("lvl col stones goal | budget | casual win (target) | fair deals");
for (let n = 1; n <= LEVELS; n++) {
  const spec = levelSpec(n);
  let lo = 4, hi = 45, t = target(n);
  const ceiling = winRate(spec, hi, GAMES).casual;
  t = Math.min(t, ceiling * 0.97); // when the ring itself caps the win rate, aim just under that cap
  while (lo < hi) { const m = (lo + hi) >> 1; if (winRate(spec, m, GAMES).casual >= t) hi = m; else lo = m + 1; }
  budgets.push(lo);
  const r = winRate(spec, lo, GAMES);
  console.log(`${String(n).padStart(3)} ${spec.colors} ${spec.stones} ${String(spec.goal).padStart(2)} | ${String(lo).padStart(3)} | ${(r.casual * 100).toFixed(0).padStart(3)}% (${(t * 100).toFixed(0)}%) | ${(r.fair * 100).toFixed(0)}%`);
}
if (write) {
  fs.writeFileSync(file, html.replace(/const BUDGETS = \[[^\]]*\];[^\n]*/, `const BUDGETS = [${budgets.join(", ")}]; // tuned by simulation, see tools/tune-levels.js`));
  console.log("wrote budgets into", file);
}
