(function(root) {
  "use strict";
  function run(type, engine, roulette, rng=Math.random) {
    if(!engine) throw new Error("Slot engine unavailable");
    switch(type) {
      case "free-spins": return {title:"Free Spins",detail:engine.advanceFreeSpins({remaining:0},3,{triggerAt:3,award:10}),summary:"Three scatters award ten free spins."};
      case "multiplier": return {title:"Multiplier",detail:{basePence:500,boostedPence:engine.applyMultiplier(500,5),multiplier:"5×"},summary:"£5.00 virtual win becomes £25.00."};
      case "cascade": {
        const grid=[["A","B","A"],["C","A","D"],["E","F","A"]];
        const next=engine.dropSymbols(grid,[[0,1],[1,1],[2,2]],()=>["WILD","K","Q"][Math.floor(rng()*3)]);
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
  root.LuckyVaultBonusLab={run};
  if(typeof module!=="undefined" && module.exports) module.exports=root.LuckyVaultBonusLab;
})(typeof window!=="undefined"?window:globalThis);
