// Usage: node tools/tune-endless.js games/lantern-night.html [NAME=value ...] [--games 150]
// Plays Lantern Night's endless mode with the game's own RULES block (constants can be overridden,
// e.g. ENDLESS_RAMP=2000) using a casual bot (best move now) and a careful one (also plans for the
// "next" lantern). Prints how many moves games last and the scores.
const fs = require("fs");
const args = process.argv.slice(2), file = args[0];
const games = +(args[args.indexOf("--games") + 1] || 0) || 150;
let rules = fs.readFileSync(file, "utf8").split("/*RULES*/")[1].split("/*END RULES*/")[0];
for (const a of args.slice(1)) {
  const m = a.match(/^([A-Z_]+)=(.+)$/);
  if (m) rules = rules.replace(new RegExp(`\\b${m[1]} = [^,;]+`), `${m[1]} = ${m[2]}`);
}
const G = new Function(rules + "; return { N, STONE, step, value, careful, mulberry32, endlessStart, endlessTick, endlessColors, popScore, STONE_BREAK };")();
const casual = (R, c) => {
  let best = -1e9, bk = -1;
  for (let k = 0; k < G.N; k++) if (R[k] === null) { const v = G.value(G.step(R, k, c), k, c) + Math.random() * 0.01; if (v > best) { best = v; bk = k; } }
  return bk;
};
function play(bot, seed, cap = 3000) {
  const rand = G.mulberry32(seed);
  let E = G.endlessStart(rand), moves = 0, maxCombo = 0;
  for (; moves < cap && E.R.includes(null); moves++) {
    const res = G.step(E.R, bot(E.R, E.cur, E.nxt), E.cur);
    const life = E.life.slice(); res.broken.forEach(j => (life[j] = 0));
    if (res.released.length) { E.streak++; E.score += G.popScore(res.released.length, E.streak) + res.broken.length * G.STONE_BREAK; } else E.streak = 0;
    maxCombo = Math.max(maxCombo, E.streak);
    const t = G.endlessTick({ ...E, R: res.R, life }, rand);
    E = { ...E, R: t.R, life: t.life, nextStone: t.nextStone, cur: E.nxt, nxt: Math.floor(rand() * G.endlessColors(E.score)) };
  }
  return { moves, score: E.score, maxCombo };
}
const q = (a, p) => a[Math.min(a.length - 1, Math.floor(a.length * p))];
for (const [name, bot] of [["casual", casual], ["careful", G.careful]]) {
  const res = Array.from({ length: games }, (_, i) => play(bot, i + 1));
  const mv = res.map(r => r.moves).sort((a, b) => a - b), sc = res.map(r => r.score).sort((a, b) => a - b), cb = res.map(r => r.maxCombo).sort((a, b) => a - b);
  console.log(`${name.padEnd(8)} moves p10 ${q(mv, .1)}  median ${q(mv, .5)}  p90 ${q(mv, .9)}  capped ${mv.filter(m => m >= 3000).length}/${games} | score median ${q(sc, .5)} | best combo median ${q(cb, .5)}`);
}
