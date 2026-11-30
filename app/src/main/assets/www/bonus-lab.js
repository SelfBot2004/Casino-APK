(function(root) {
  "use strict";
  const sample = rng => {
    const value=Number(rng());
    return Number.isFinite(value)?Math.max(0,Math.min(0.999999999,value)):0;
  };
  function run(type, engine, roulette, rng=Math.random) {
    if(!engine) throw new Error("Slot engine unavailable");
    switch(type) {
      case "free-spins": return {title:"Free Spins",detail:engine.advanceFreeSpins({remaining:0},3,{triggerAt:3,award:10}),summary:"Three scatters award ten free spins."};
      case "multiplier": return {title:"Multiplier",detail:{basePence:500,boostedPence:engine.applyMultiplier(500,5),multiplier:"5×"},summary:"£5.00 virtual win becomes £25.00."};
      case "cascade": {
        const grid=[["A","B","A"],["C","A","D"],["E","F","A"]];
        const next=engine.dropSymbols(grid,[[0,1],[1,1],[2,2]],()=>["WILD","K","Q"][Math.floor(sample(rng)*3)]);
        return {title:"Cascade",detail:{before:grid,after:next},summary:"Matched cells clear and symbols fall into place."};
      }
      case "hold-win": {
        const detail=engine.advanceHoldAndWin({lockedValues:[100,250],respins:1},[500,100],{startRespins:3,targetCoins:8});
        return {title:"Hold & Win",detail,summary:"New coins lock and respins reset."};
      }
      case "pick": {
        const detail=engine.pickPrize(["25p","£1","£2.50","£5"],rng);
        return {title:"Pick a Prize",detail,summary:"A deterministic test pick reveals one virtual prize."};
      }
      case "wheel": {
        if(!roulette) throw new Error("Roulette engine unavailable");
        const number=roulette.spin(rng);
        return {title:"Prize Wheel",detail:{number,colour:roulette.colour(number)},summary:"The European wheel selects a test result."};
      }
      case "collection": {
        const detail=engine.advanceCollection({count:8,awards:0,totalCollected:8},5,{threshold:10});
        return {title:"Collection",detail,summary:"Collected tokens cross a reward threshold."};
      }
      default: throw new RangeError("Unknown bonus lab module");
    }
  }
  // Standalone, replayable bonus rounds. Awards are virtual showcase values only;
  // this sandbox deliberately never changes the persistent wallet.
  function play(type, choice, engine, roulette, rng=Math.random) {
    if(!engine) throw new Error("Slot engine unavailable");
    const rand=()=>sample(rng);
    switch(type) {
      case "free-spins": {
        const multipliers=[0,0,1,2,3,5];
        const spins=Array.from({length:5},()=>multipliers[Math.floor(rand()*multipliers.length)]);
        const awardPence=spins.reduce((sum,x)=>sum+x*50,0);
        return {title:"Free Spins",detail:{spins,multipliers:spins},awardPence,summary:"Five free spins returned "+awardPence+" virtual pence."};
      }
      case "multiplier": {
        const options=[2,3,5,10];
        const multiplier=options.includes(Number(choice))?Number(choice):options[Math.floor(rand()*options.length)];
        const basePence=100;
        return {title:"Multiplier Vault",detail:{basePence,multiplier,totalPence:engine.applyMultiplier(basePence,multiplier)},awardPence:engine.applyMultiplier(basePence,multiplier),summary:"The multiplier vault opened at "+multiplier+"×."};
      }
      case "cascade": {
        const result=run("cascade",engine,roulette,rng);
        const awardPence=100*(1+Math.floor(rand()*5));
        return {...result,awardPence,summary:"The cascade cleared. Showcase award: "+awardPence+" virtual pence."};
      }
      case "hold-win": {
        let state={lockedValues:[],respins:3};
        const rounds=[];
        for(let i=0;i<3&&state.respins>0;i++) {
          const landed=rand()>.42?[100,250,500][Math.floor(rand()*3)]:null;
          state=engine.advanceHoldAndWin(state,landed===null?[]:[landed],{startRespins:3,targetCoins:8});
          rounds.push({landedPence:landed,respins:state.respins,locked:state.lockedValues.length});
        }
        return {title:"Hold & Win",detail:{rounds,totalValuePence:state.totalValuePence},awardPence:state.totalValuePence,summary:"The respin round locked "+state.lockedValues.length+" virtual coins."};
      }
      case "pick": {
        const prizes=[25,50,100,250,500,1000];
        const index=Number.isInteger(Number(choice))&&Number(choice)>=0&&Number(choice)<prizes.length?Number(choice):Math.floor(rand()*prizes.length);
        return {title:"Pick a Prize",detail:{picked:index+1,prizePence:prizes[index]},awardPence:prizes[index],summary:"Pick "+(index+1)+" revealed "+prizes[index]+" virtual pence."};
      }
      case "wheel": {
        if(!roulette) throw new Error("Roulette engine unavailable");
        const number=roulette.spin(rng);
        const awardPence=number===0?1000:(number%2===0?250:100);
        return {title:"Prize Wheel",detail:{number,colour:roulette.colour(number)},awardPence,summary:"The wheel landed on "+number+" for a showcase award of "+awardPence+" virtual pence."};
      }
      case "collection": {
        const tokens=Math.max(1,Math.min(5,Number(choice)||1));
        const detail=engine.advanceCollection({count:0,awards:0,totalCollected:0},tokens,{threshold:5});
        const awardPence=detail.awards*250;
        return {title:"Collection Challenge",detail:{...detail,threshold:5},awardPence,summary:"You collected "+tokens+" tokens and completed "+detail.awards+" collection reward(s)."};
      }
      default: throw new RangeError("Unknown bonus lab module");
    }
  }
  root.LuckyVaultBonusLab={run,play};
  if(typeof module!=="undefined" && module.exports) module.exports=root.LuckyVaultBonusLab;
})(typeof window!=="undefined"?window:globalThis);
