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
  function evaluate(history, store) {
    const state=read(store), totals=stats(history), claimed=Array.isArray(state.achievements)?state.achievements:[];
    const unlocked=ACHIEVEMENTS.filter(a=>a.test(totals));
    const newly=unlocked.filter(a=>!claimed.includes(a.id));
    return {stats:totals,achievements:unlocked.map(a=>({...a,claimed:claimed.includes(a.id)})),newlyUnlocked:newly};
  }
  function claimAchievement(id, store) {
    const state=read(store), ids=Array.isArray(state.achievements)?state.achievements:[];
    if(!ACHIEVEMENTS.some(a=>a.id===id)||ids.includes(id)) return null;
    const next={...state,achievements:[...ids,id]};
    store.setItem(KEY,JSON.stringify(next));
    return ACHIEVEMENTS.find(a=>a.id===id);
  }
  function dailyStatus(store, now=new Date()) {
    const state=read(store), day=now.toISOString().slice(0,10);
    return {canClaim:state.lastDaily!==day,lastClaim:state.lastDaily||null,streak:Number.isInteger(state.streak)?state.streak:0,day};
  }
  function claimDaily(store, now=new Date()) {
    const status=dailyStatus(store,now);
    if(!status.canClaim) return null;
    const state=read(store), previous=new Date(now.getTime()-86400000).toISOString().slice(0,10);
    const streak=state.lastDaily===previous?Math.min(7,(Number(state.streak)||0)+1):1;
    const rewardPence=1000+(streak-1)*250;
    store.setItem(KEY,JSON.stringify({...state,lastDaily:status.day,streak}));
    return {rewardPence,streak,day:status.day};
  }
  root.LuckyVaultProgression={ACHIEVEMENTS,stats,evaluate,claimAchievement,dailyStatus,claimDaily};
  if(typeof module!=="undefined"&&module.exports) module.exports=root.LuckyVaultProgression;
})(typeof window!=="undefined"?window:globalThis);
