(function(root) {
  "use strict";
  const RED = new Set([1,3,5,7,9,12,14,16,18,19,21,23,25,27,30,32,34,36]);
  const WHEEL = [0,32,15,19,4,21,2,25,17,34,6,27,13,36,11,30,8,23,10,5,24,16,33,1,20,14,31,9,22,18,29,7,28,12,35,3,26];
  const colour = n => n === 0 ? "green" : RED.has(n) ? "red" : "black";
  const dozen = n => n === 0 ? null : Math.ceil(n / 12);
  function validBet(bet) {
    const n = bet.amountPence;
    if (!Number.isSafeInteger(n) || n <= 0) return false;
    const v = bet.value;
    switch (bet.type) {
      case "straight": return Number.isInteger(v) && v >= 0 && v <= 36;
      case "red": case "black": case "odd": case "even": case "low": case "high": return true;
      case "dozen": case "column": return Number.isInteger(v) && v >= 1 && v <= 3;
      case "split": return Array.isArray(v) && v.length === 2 && v.every(x=>Number.isInteger(x)&&x>=0&&x<=36);
      case "street": return Array.isArray(v) && v.length === 3 && v.every(x=>Number.isInteger(x)&&x>=1&&x<=36);
      case "corner": return Array.isArray(v) && v.length === 4 && v.every(x=>Number.isInteger(x)&&x>=1&&x<=36);
      case "six-line": return Array.isArray(v) && v.length === 6 && v.every(x=>Number.isInteger(x)&&x>=1&&x<=36);
      default: return false;
    }
  }
  function wins(number, bet) {
    const v = bet.value;
    switch (bet.type) {
      case "straight": return number === v;
      case "red": return colour(number) === "red";
      case "black": return colour(number) === "black";
      case "odd": return number !== 0 && number % 2 === 1;
      case "even": return number !== 0 && number % 2 === 0;
      case "low": return number >= 1 && number <= 18;
      case "high": return number >= 19 && number <= 36;
      case "dozen": return dozen(number) === v;
      case "column": return number !== 0 && ((number - 1) % 3) + 1 === v;
      default: return Array.isArray(v) && v.includes(number);
    }
  }
  const MULTIPLIERS = {straight:35,split:17,street:11,corner:8,"six-line":5,dozen:2,column:2,red:1,black:1,odd:1,even:1,low:1,high:1};
  function settle(number, bets) {
    if (!Number.isInteger(number) || number < 0 || number > 36) throw new RangeError("Roulette number must be 0–36");
    return bets.map(bet => {
      if (!validBet(bet)) throw new TypeError("Invalid roulette bet");
      const win = wins(number, bet);
      const payoutPence = win ? bet.amountPence * (MULTIPLIERS[bet.type] + 1) : 0;
      return {...bet, win, payoutPence};
    });
  }
  function spin(rng = Math.random) {
    const index = Math.floor(rng() * WHEEL.length);
    return WHEEL[Math.max(0,Math.min(WHEEL.length-1,index))];
  }
  root.LuckyVaultRoulette = {RED,WHEEL,colour,validBet,wins,settle,spin};
  if (typeof module !== "undefined" && module.exports) module.exports = root.LuckyVaultRoulette;
})(typeof window !== "undefined" ? window : globalThis);
