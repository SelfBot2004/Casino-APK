(function(root) {
  "use strict";
  const RED = new Set([1,3,5,7,9,12,14,16,18,19,21,23,25,27,30,32,34,36]);
  const WHEEL = [0,32,15,19,4,21,2,25,17,34,6,27,13,36,11,30,8,23,10,5,24,16,33,1,20,14,31,9,22,18,29,7,28,12,35,3,26];
  const colour = n => n === 0 ? "green" : RED.has(n) ? "red" : "black";
  const dozen = n => n === 0 ? null : Math.ceil(n / 12);
  function sameSet(a,b) { return a.length===b.length && [...a].sort((x,y)=>x-y).every((n,i)=>n===[...b].sort((x,y)=>x-y)[i]); }
  function adjacentSplit(v) {
    if (sameSet(v,[0,1]) || sameSet(v,[0,2]) || sameSet(v,[0,3])) return true;
    const [a,b]=v;
    if (a===0 || b===0) return false;
    return Math.abs(a-b)===3 || (Math.floor((a-1)/3)===Math.floor((b-1)/3) && Math.abs(a-b)===1);
  }
  function validStreet(v) {
    if (v.length!==3 || !v.every(x=>Number.isInteger(x)&&x>=1&&x<=36)) return false;
    return Array.from({length:12},(_,i)=>[i*3+1,i*3+2,i*3+3]).some(row=>sameSet(v,row));
  }
  function validCorner(v) {
    if (v.length!==4 || !v.every(x=>Number.isInteger(x)&&x>=1&&x<=36)) return false;
    for(let row=0;row<11;row++) for(let col=0;col<2;col++) {
      const n=row*3+col+1;
      if(sameSet(v,[n,n+1,n+3,n+4])) return true;
    }
    return sameSet(v,[0,1,2,3]);
  }
  function validSixLine(v) {
    if (v.length!==6 || !v.every(x=>Number.isInteger(x)&&x>=1&&x<=36)) return false;
    return Array.from({length:11},(_,i)=>[i*3+1,i*3+2,i*3+3,i*3+4,i*3+5,i*3+6]).some(line=>sameSet(v,line));
  }
  function validBet(bet) {
    const n = bet.amountPence;
    if (!Number.isSafeInteger(n) || n <= 0 || n > 10_000_000) return false;
    const v = bet.value;
    switch (bet.type) {
      case "straight": return Number.isInteger(v) && v >= 0 && v <= 36;
      case "red": case "black": case "odd": case "even": case "low": case "high": return true;
      case "dozen": case "column": return Number.isInteger(v) && v >= 1 && v <= 3;
      case "split": return Array.isArray(v) && v.length === 2 && v.every(x=>Number.isInteger(x)&&x>=0&&x<=36) && v[0]!==v[1] && adjacentSplit(v);
      case "street": return Array.isArray(v) && validStreet(v);
      case "corner": return Array.isArray(v) && validCorner(v);
      case "six-line": return Array.isArray(v) && validSixLine(v);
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
  function settle(number, bets, options = {}) {
    if (!Number.isInteger(number) || number < 0 || number > 36) throw new RangeError("Roulette number must be 0–36");
    return bets.map(bet => {
      if (!validBet(bet)) throw new TypeError("Invalid roulette bet");
      const evenMoney=["red","black","odd","even","low","high"].includes(bet.type);
      const partage=number===0 && options.rule==="la-partage" && evenMoney;
      const win = wins(number, bet) || partage;
      const payoutPence = partage ? Math.floor(bet.amountPence/2) : win ? bet.amountPence * (MULTIPLIERS[bet.type] + 1) : 0;
      if(!Number.isSafeInteger(payoutPence)) throw new RangeError("Roulette payout exceeds the safe wallet limit");
      return {...bet, win, payoutPence};
    });
  }
  function settleWithPrison(number, bets, imprisoned = []) {
    if (!Number.isInteger(number) || number < 0 || number > 36) throw new RangeError("Roulette number must be 0–36");
    if (!Array.isArray(bets) || !Array.isArray(imprisoned)) throw new TypeError("Roulette bets and imprisoned stakes must be arrays");
    if (imprisoned.length > 100 || bets.length > 100) throw new RangeError("Too many roulette bets");
    for (const held of imprisoned) {
      if (!validBet(held) || !["red","black","odd","even","low","high"].includes(held.type)) {
        throw new TypeError("Invalid imprisoned even-money bet");
      }
    }
    const results=[], nextPrison=[];
    for(const held of imprisoned) {
      if(number===0) nextPrison.push({...held});
      else if(wins(number,held)) results.push({...held,win:true,payoutPence:held.amountPence,prisonReleased:true});
      else results.push({...held,win:false,payoutPence:0,prisonReleased:true});
    }
    for(const bet of bets) {
      if(!validBet(bet)) throw new TypeError("Invalid roulette bet");
      const evenMoney=["red","black","odd","even","low","high"].includes(bet.type);
      if(number===0 && evenMoney) nextPrison.push({...bet});
      else {
        const won=wins(number,bet);
        const payout=won?bet.amountPence*(MULTIPLIERS[bet.type]+1):0;
        if(!Number.isSafeInteger(payout)) throw new RangeError("Roulette payout exceeds the safe integer limit");
        results.push({...bet,win:won,payoutPence:payout});
      }
    }
    const totalPayoutPence=results.reduce((sum,item)=>sum+item.payoutPence,0);
    if(!Number.isSafeInteger(totalPayoutPence)) throw new RangeError("Combined En Prison payout exceeds the safe integer limit");
    return {results,imprisoned:nextPrison,totalPayoutPence};
  }
  function spin(rng = Math.random) {
    const sample=Number(rng());
    const index = Math.floor((Number.isFinite(sample)?Math.min(0.999999999,Math.max(0,sample)):0) * WHEEL.length);
    return WHEEL[Math.max(0,Math.min(WHEEL.length-1,index))];
  }
  root.LuckyVaultRoulette = {RED,WHEEL,colour,validBet,wins,settle,settleWithPrison,spin};
  if (typeof module !== "undefined" && module.exports) module.exports = root.LuckyVaultRoulette;
})(typeof window !== "undefined" ? window : globalThis);
