(function(root) {
  "use strict";
  const KEY="lv.progression";
  const ACHIEVEMENTS=[
    {id:"first-spin",name:"First Spin",description:"Play your first round.",test:s=>s.rounds>=1,rewardPence:250},
    {id:"ten-rounds",name:"Getting Started",description:"Complete 10 rounds.",test:s=>s.rounds>=10,rewardPence:500},
    {id:"first-win",name:"First Return",description:"Record your first winning round.",test:s=>s.wins>=1,rewardPence:250},
    {id:"big-return",name:"Vault Shaker",description:"Record a return of £50 or more.",test:s=>s.bestWinPence>=5000,rewardPence:1000},
    {id:"five-games",name:"Game Hopper",description:"Try five different catalogue games.",test:s=>s.uniqueGames>=5,rewardPence:750},
    {id:"hundred-rounds",name:"Regular",description:"Complete 100 rounds.",test:s=>s.rounds>=100,rewardPence:2500}
  ];
  function read(store) {
    try { const v=JSON.parse(store.getItem(KEY)||"{}"); return v&&typeof v==="object"&&!Array.isArray(v)?v:{}; }
    catch (_) { return {}; }
  }
  function stats(history) {
    const rows=Array.isArray(history)?history:[];
    return {
      rounds:rows.length,
      wins:rows.filter(x=>Number(x.win)>0).length,
      wageredPence:rows.reduce((n,x)=>n+Math.max(0,Math.round(Number(x.bet||0)*100)),0),
      returnedPence:rows.reduce((n,x)=>n+Math.max(0,Math.round(Number(x.win||0)*100)),0),
      bestWinPence:rows.reduce((n,x)=>Math.max(n,Math.round(Number(x.win||0)*100)),0),
      uniqueGames:new Set(rows.map(x=>String(x.game||""))).size
    };
  }
  function recordRound(game, bet, win, store) {
    const state=read(store), games=Array.isArray(state.games)?state.games:[];
    const betValue=Number(bet), winValue=Number(win);\n    if(!game || typeof game!=="string" || !Number.isFinite(betValue) || betValue<=0 || !Number.isFinite(winValue) || winValue<0) throw new RangeError("Invalid progression round");\n    const betPence=Math.round(betValue*100), winPence=Math.round(winValue*100);\n    if(!Number.isSafeInteger(betPence)||!Number.isSafeInteger(winPence)) throw new RangeError("Progression values exceed the safe integer limit");
    const totals={rounds:Math.max(0,Number(state.rounds)||0)+1,wins:Math.max(0,Number(state.wins)||0)+(winPence>0?1:0),wageredPence:Math.max(0,Number(state.wageredPence)||0)+betPence,returnedPence:Math.max(0,Number(state.returnedPence)||0)+winPence,bestWinPence:Math.max(Number(state.bestWinPence)||0,winPence)};
    if(game&&!games.includes(String(game)))games.push(String(game)); totals.uniqueGames=games.length;
    store.setItem(KEY,JSON.stringify({...state,...totals,games})); return totals;
  }
  function evaluate(history, store) {
    const state=read(store), recent=stats(history), totals=Number.isFinite(state.rounds)?{rounds:state.rounds,wins:state.wins||0,wageredPence:state.wageredPence||0,returnedPence:state.returnedPence||0,bestWinPence:state.bestWinPence||0,uniqueGames:Array.isArray(state.games)?state.games.length:recent.uniqueGames}:recent, claimed=Array.isArray(state.achievements)?state.achievements:[];
    const unlocked=ACHIEVEMENTS.filter(a=>a.test(totals));
    const newly=unlocked.filter(a=>!claimed.includes(a.id));
    return {stats:totals,achievements:unlocked.map(a=>({...a,claimed:claimed.includes(a.id)})),newlyUnlocked:newly};
  }
  function claimAchievement(id, store) {
    const state=read(store), ids=Array.isArray(state.achievements)?state.achievements:[];
    const eligible=ACHIEVEMENTS.find(a=>a.id===id);
    if(!eligible||ids.includes(id)||!eligible.test({rounds:Number(state.rounds)||0,wins:Number(state.wins)||0,bestWinPence:Number(state.bestWinPence)||0,uniqueGames:Array.isArray(state.games)?state.games.length:0})) return null;
    const next={...state,achievements:[...ids,id]};
    store.setItem(KEY,JSON.stringify(next));
    return ACHIEVEMENTS.find(a=>a.id===id);
  }
  function localDay(date) { return new Date(date.getTime()-date.getTimezoneOffset()*60000).toISOString().slice(0,10); }
  function dailyStatus(store, now=new Date()) {
    const state=read(store), day=localDay(now);
    return {canClaim:state.lastDaily!==day,lastClaim:state.lastDaily||null,streak:Number.isInteger(state.streak)?Math.max(0,Math.min(7,state.streak)):0,day};
  }
  function claimDaily(store, now=new Date()) {
    const status=dailyStatus(store,now);
    if(!status.canClaim) return null;
    const state=read(store), previousDate=new Date(now); previousDate.setDate(previousDate.getDate()-1); const previous=localDay(previousDate);
    const streak=state.lastDaily===previous?Math.min(7,(Number(state.streak)||0)+1):1;
    const rewardPence=1000+(streak-1)*250;
    store.setItem(KEY,JSON.stringify({...state,lastDaily:status.day,streak}));
    return {rewardPence,streak,day:status.day};
  }
  root.LuckyVaultProgression={ACHIEVEMENTS,stats,recordRound,evaluate,claimAchievement,dailyStatus,claimDaily};
  if(typeof module!=="undefined"&&module.exports) module.exports=root.LuckyVaultProgression;
})(typeof window!=="undefined"?window:globalThis);
