(function(root) {
  "use strict";
  const roundPence = value => Math.round(Number(value) || 0);
  function evaluateLine(grid, line, paytable, wild = "WILD") {
    const symbols = line.map(([x,y]) => grid[y][x]);
    const first = symbols.find(s => s !== wild);
    let target = first || symbols[0];
    if (first === undefined) target = Object.keys(paytable).sort((a,b)=>(paytable[b]?.[symbols.length]||0)-(paytable[a]?.[symbols.length]||0))[0] || wild;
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
    const rows=config.rows||3, columns=config.columns||5, symbols=config.symbols||["A","K","Q","J","10","WILD"];
    if(!Number.isInteger(rows)||!Number.isInteger(columns)||rows<1||columns<1||rows>10||columns>10||!Array.isArray(symbols)||symbols.length<1) throw new RangeError("Invalid slot grid configuration");
    return Array.from({length:rows},()=>Array.from({length:columns},()=>symbols[Math.min(symbols.length-1,Math.max(0,Math.floor(Math.min(0.999999999,Math.max(0,Number(rng())||0))*symbols.length)))]));
  }
  function spin(config, betPence, rng = Math.random) {
    const rawBet=Number(betPence);
    if (!Number.isSafeInteger(rawBet) || rawBet <= 0 || rawBet > 10_000_000) throw new RangeError("Bet must be a positive safe integer within the wallet limit");
    const bet = roundPence(rawBet);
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
  function applyMultiplier(basePence, multiplier) {
    if (!Number.isSafeInteger(basePence) || basePence < 0 || !Number.isFinite(multiplier) || multiplier < 0)
      throw new RangeError("Invalid payout or multiplier");
    return Math.min(Number.MAX_SAFE_INTEGER, Math.round(basePence * multiplier));
  }
  function dropSymbols(grid, removedCells, refill = () => "A") {
    const rows = grid.length, columns = grid[0]?.length || 0;
    const removed = new Set(removedCells.map(([x,y]) => x + ":" + y));
    const result = Array.from({length:rows},()=>Array(columns).fill(null));
    for(let x=0;x<columns;x++) {
      const survivors=[];
      for(let y=rows-1;y>=0;y--) if(!removed.has(x+":"+y)) survivors.push(grid[y][x]);
      let y=rows-1;
      for(const symbol of survivors) result[y--][x]=symbol;
      while(y>=0) { result[y][x]=refill(x,y); y--; }
    }
    return result;
  }
  function advanceHoldAndWin(state, landedValues, rules = {}) {
    const locked=[...(state.lockedValues || [])];
    for(const value of landedValues) if(Number.isSafeInteger(value) && value>=0) locked.push(value);
    const start=rules.startRespins || 3;
    const remaining=landedValues.length ? (rules.resetRespins || start) : Math.max(0,(state.respins ?? start)-1);
    const target=rules.targetCoins || 10;
    return {lockedValues:locked,respins:remaining,totalValuePence:locked.reduce((a,b)=>a+b,0),
      complete:remaining===0 || locked.length>=target};
  }
  function pickPrize(prizes, rng = Math.random) {
    if(!Array.isArray(prizes) || prizes.length===0) throw new RangeError("At least one prize is required");
    const index=Math.max(0,Math.min(prizes.length-1,Math.floor(rng()*prizes.length)));
    return {index,prize:prizes[index]};
  }
  function advanceCollection(state, collected, rules = {}) {
    const threshold=rules.threshold || 10;
    const amount=Number.isFinite(collected) ? Math.max(0,Math.floor(collected)) : 0;
    const total=(state.count || 0)+amount;
    const awards=Math.floor(total/threshold);
    return {count:total%threshold,awards:(state.awards || 0)+awards,totalCollected:(state.totalCollected || 0)+amount};
  }
  root.LuckyVaultEngine = { roundPence, evaluateLine, evaluateLines, makeGrid, spin, advanceFreeSpins,
    applyMultiplier, dropSymbols, advanceHoldAndWin, pickPrize, advanceCollection };
  if (typeof module !== "undefined" && module.exports) module.exports = root.LuckyVaultEngine;
})(typeof window !== "undefined" ? window : globalThis);
