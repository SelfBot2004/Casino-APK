(function(root) {
  "use strict";
  const EVENTS = Object.freeze([
    {id:"golden-hour",name:"Golden Hour",theme:"gold",description:"A short golden run boosts eligible slot returns.",duration:8,target:3,rewardPence:2500,multiplier:1.5,objective:"slot-wins"},
    {id:"lucky-streak",name:"Lucky Streak",theme:"streak",description:"Build a streak of winning rounds to claim a vault bonus.",duration:10,target:3,rewardPence:5000,multiplier:1,objective:"wins"},
    {id:"treasure-hunt",name:"Treasure Hunt",theme:"treasure",description:"Find treasure across several games before the trail closes.",duration:12,target:4,rewardPence:4000,multiplier:1,objective:"rounds"},
    {id:"jackpot-fever",name:"Jackpot Fever",theme:"jackpot",description:"A temporary multiplier boost for slot wins.",duration:6,target:2,rewardPence:3000,multiplier:2,objective:"slot-wins"},
    {id:"zeus-arrival",name:"Zeus’s Arrival",theme:"olympus",description:"Olympus-themed rounds build charge towards Zeus’s reward.",duration:8,target:3,rewardPence:3500,multiplier:1,objective:"rounds"},
    {id:"bassline-frenzy",name:"Bassline Frenzy",theme:"bass",description:"Collect catches by landing winning slot rounds.",duration:8,target:3,rewardPence:3000,multiplier:1.25,objective:"slot-wins"},
    {id:"dealers-surprise",name:"Dealer’s Surprise",theme:"roulette",description:"Play roulette rounds to unlock the dealer’s virtual tip.",duration:8,target:3,rewardPence:3000,multiplier:1,objective:"roulette"},
    {id:"vault-break-in",name:"Vault Break-in",theme:"vault",description:"Complete three rounds before the vault timer runs out.",duration:7,target:3,rewardPence:6000,multiplier:1,objective:"rounds"}
  ]);
  function getEvent(id) { return EVENTS.find(event=>event.id===id) || null; }
  function start(id, now = Date.now()) {
    const event=getEvent(id);
    if(!event) throw new RangeError("Unknown mystery event");
    return {eventId:id,status:"active",startedAt:now,roundsRemaining:event.duration,progress:0,target:event.target,rewardPence:0,claimed:false};
  }
  function matches(event, round) {
    if(event.objective==="rounds") return true;
    if(event.objective==="wins") return !!round.won;
    if(event.objective==="slot-wins") return round.gameType==="slot" && !!round.won;
    if(event.objective==="roulette") return round.gameType==="roulette";
    return false;
  }
  function advance(state, round) {
    if(!state || state.status!=="active") return {state, rewardPence:0, completed:false};
    const event=getEvent(state.eventId);
    if(!event) throw new RangeError("Unknown active mystery event");
    const currentProgress=Number.isSafeInteger(state.progress)?Math.max(0,Math.min(event.target,state.progress)):0;
    const currentRemaining=Number.isSafeInteger(state.roundsRemaining)?Math.max(0,Math.min(event.duration,state.roundsRemaining)):event.duration;
    const progress=currentProgress+(matches(event,round)?1:0);
    const roundsRemaining=Math.max(0,currentRemaining-1);
    const completed=progress>=state.target;
    const expired=roundsRemaining===0 && !completed;
    const next={...state,progress,roundsRemaining,status:completed?"completed":expired?"expired":"active",
      rewardPence:completed?event.rewardPence:0,claimed:false};
    return {state:next,rewardPence:next.rewardPence,completed,expired};
  }
  function claimReward(state) {
    const event=state&&getEvent(state.eventId);
    if(!event || state.status!=="completed" || state.claimed || state.progress<event.target || state.rewardPence!==event.rewardPence) return null;
    return {...state,claimed:true};
  }
  function choose(rng=Math.random) {
    const sample=Number(rng());
    const index=Math.floor((Number.isFinite(sample)?Math.min(.999999999,Math.max(0,sample)):0)*EVENTS.length);
    return EVENTS[index];
  }
  function multiplier(state, gameType) {
    if(!state || state.status!=="active" || gameType!=="slot") return 1;
    const event=getEvent(state.eventId);
    return event ? event.multiplier : 1;
  }
  root.LuckyVaultMysteryEvents={EVENTS,getEvent,start,advance,claimReward,choose,multiplier};
  if(typeof module!=="undefined" && module.exports) module.exports=root.LuckyVaultMysteryEvents;
})(typeof window!=="undefined"?window:globalThis);
