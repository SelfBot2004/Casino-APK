(function(root) {
  "use strict";
  const roundPence = value => Math.round(Number(value) || 0);
  function evaluateLine(grid, line, paytable, wild = "WILD") {
    const symbols = line.map(([x,y]) => grid[y][x]);
    const first = symbols.find(s => s !== wild);
    const target = first || symbols[0];
    let count = 0;
    for (const symbol of symbols) {
      if (symbol === target || symbol === wild) count++;
      else break;
    }
    const payout = paytable[target] && paytable[target][count] ? paytable[target][count] : 0;
    return { symbol: target, count, multiplier: payout };
  }
  function evaluateLines(grid, paylines, paytable, wild = "WILD") {
    return paylines.map((line, index) => ({ line: index, ...evaluateLine(grid, line, paytable, wild) }))
      .filter(result => result.multiplier > 0);
  }
  function makeGrid(config, rng = Math.random) {
    const rows = config.rows || 3, columns = config.columns || 5;
    const symbols = config.symbols || ["A","K","Q","J","10","WILD"];
    return Array.from({length: rows}, () =>
      Array.from({length: columns}, () => symbols[Math.floor(rng() * symbols.length)]));
  }
  function spin(config, betPence, rng = Math.random) {
    const bet = roundPence(betPence);
    if (bet <= 0) throw new RangeError("Bet must be positive");
    const grid = makeGrid(config, rng);
    const wins = evaluateLines(grid, config.paylines || [], config.paytable || {}, config.wildSymbol || "WILD");
    const totalMultiplier = wins.reduce((sum, win) => sum + win.multiplier, 0);
    const payoutPence = Math.min(Number.MAX_SAFE_INTEGER, Math.round(bet * totalMultiplier));
    return { grid, wins, betPence: bet, payoutPence, netPence: payoutPence - bet };
  }
  function advanceFreeSpins(state, scatters, rules = {}) {
    const next = {...state};
    const triggerAt = rules.triggerAt || 3;
    if (scatters >= triggerAt && next.remaining === 0) next.remaining = rules.award || 10;
    else if (scatters >= (rules.retriggerAt || triggerAt) && next.remaining > 0)
      next.remaining += rules.retriggerAward || 5;
    else if (next.remaining > 0) next.remaining -= 1;
    return next;
  }
  root.LuckyVaultEngine = { roundPence, evaluateLine, evaluateLines, makeGrid, spin, advanceFreeSpins };
  if (typeof module !== "undefined" && module.exports) module.exports = root.LuckyVaultEngine;
})(typeof window !== "undefined" ? window : globalThis);
