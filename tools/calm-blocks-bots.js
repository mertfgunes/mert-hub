// Bot players for tuning Calm Blocks difficulty. Load into the game page (e.g. browser console) and run botGames(30, 150).
window.botGames = (games = 20, cap = 150) => {
  const contact = (b, cells, r, c) => { let n = 0; cells.forEach(([a, d]) => [[1, 0], [-1, 0], [0, 1], [0, -1]].forEach(([dr, dc]) => { const rr = r + a + dr, cc = c + d + dc; if (cells.some(([x, y]) => x === a + dr && y === d + dc)) return; if (rr < 0 || rr >= N || cc < 0 || cc >= N || b[rr * N + cc]) n++; })); return n; };
  const spotValue = (b, cells, r, c) => { const nb = applyPlace(b, cells, r, c); return { nb, v: (b.filter(Boolean).length + cells.length - nb.filter(Boolean).length) * 2 + contact(b, cells, r, c) * 0.25 + Math.random() * 0.01 }; };
  // casual: biggest shape first, each at its best-looking spot, no planning ahead
  const casual = (b, tray) => {
    const left = tray.slice().sort((x, y) => y.cells.length - x.cells.length), moves = [];
    while (left.length) {
      let best = null;
      for (const p of left) { for (let r = 0; r < N; r++) for (let c = 0; c < N; c++) if (fits(b, p.cells, r, c)) { const s = spotValue(b, p.cells, r, c); if (!best || s.v > best.v) best = { ...s, p }; } if (best) break; }
      if (!best) return null;
      moves.push(best); b = best.nb; left.splice(left.indexOf(best.p), 1);
    }
    return moves;
  };
  // careful: also checks the remaining shapes can still be placed after each move
  const careful = (b, tray) => {
    let left = tray.slice(); const moves = [];
    while (left.length) {
      let best = null;
      for (const p of left) for (let r = 0; r < N; r++) for (let c = 0; c < N; c++) if (fits(b, p.cells, r, c)) {
        const s = spotValue(b, p.cells, r, c), rest = left.filter(x => x !== p);
        if (rest.length && !solvable(s.nb, rest)) continue;
        if (!best || s.v > best.v) best = { ...s, p };
      }
      if (!best) return null;
      moves.push(best); b = best.nb; left = left.filter(x => x !== best.p);
    }
    return moves;
  };
  const out = {};
  for (const [name, bot] of [["casual", casual], ["careful", careful]]) {
    const sets = [], scores = [];
    for (let g = 0; g < games; g++) {
      let b = Array(64).fill(null), score = 0, combo = 0, left = 0, n = 0;
      for (; n < cap; n++) {
        const moves = bot(b, newTray(b, score));
        if (!moves) break;
        for (const m of moves) {
          const lines = Math.round((b.filter(Boolean).length + m.p.cells.length - m.nb.filter(Boolean).length) / 8);
          [combo, left] = comboStep(combo, left, lines);
          score += moveScore(m.p.cells.length, lines, combo, lines > 0 && m.nb.every(v => !v));
          b = m.nb;
        }
      }
      sets.push(n); scores.push(score);
    }
    sets.sort((a, b) => a - b); scores.sort((a, b) => a - b);
    out[name] = { medianSets: sets[games >> 1], p10Sets: sets[Math.floor(games * 0.1)], p90Sets: sets[Math.floor(games * 0.9)], lost: sets.filter(x => x < cap).length + "/" + games, medianScore: scores[games >> 1] };
  }
  return out;
};
