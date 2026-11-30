const test = require("node:test");
const assert = require("node:assert/strict");
const engine = require("../app/src/main/assets/www/game-engine.js");
const roulette = require("../app/src/main/assets/www/roulette-engine.js");

test("slot line evaluator recognises leading wilds", () => {
  const grid = [["WILD","A","A"]];
  const line = [[0,0],[1,0],[2,0]];
  assert.equal(engine.evaluateLine(grid,line,{A:{3:5}}).multiplier,5);
});
test("slot spin rejects zero and negative bets", () => {
  assert.throws(()=>engine.spin({rows:1,columns:1,symbols:["A"]},0,()=>0),RangeError);
  assert.throws(()=>engine.spin({rows:1,columns:1,symbols:["A"]},-1,()=>0),RangeError);
});
test("seeded slot spin returns a grid and pence values", () => {
  const result=engine.spin({rows:2,columns:3,symbols:["A"],paylines:[[[0,0],[1,0],[2,0]]],paytable:{A:{3:4}}},100,()=>0);
  assert.equal(result.payoutPence,400);
  assert.equal(result.grid.length,2);
});
test("free spins trigger and retrigger using explicit rules", () => {
  const first=engine.advanceFreeSpins({remaining:0},3,{triggerAt:3,award:12});
  assert.equal(first.remaining,12);
  const next=engine.advanceFreeSpins(first,3,{triggerAt:3,retriggerAt:3,retriggerAward:4});
  assert.equal(next.remaining,16);
});
test("European roulette wheel contains 0 through 36 exactly once", () => {
  assert.equal(roulette.WHEEL.length,37);
  assert.equal(new Set(roulette.WHEEL).size,37);
  assert.deepEqual([...roulette.WHEEL].sort((a,b)=>a-b),Array.from({length:37},(_,i)=>i));
});
test("roulette colour mapping treats zero as green", () => {
  assert.equal(roulette.colour(0),"green");
  assert.equal(roulette.colour(1),"red");
  assert.equal(roulette.colour(2),"black");
});
test("roulette straight-up and even-money bets settle correctly", () => {
  const bets=[{type:"straight",value:7,amountPence:100},{type:"red",value:null,amountPence:200}];
  const results=roulette.settle(7,bets);
  assert.equal(results[0].payoutPence,3600);
  assert.equal(results[1].payoutPence,400);
});
test("roulette rejects invalid numbers and malformed bets", () => {
  assert.throws(()=>roulette.settle(37,[]),RangeError);
  assert.throws(()=>roulette.settle(0,[{type:"straight",value:99,amountPence:100}]),TypeError);
  assert.equal(roulette.validBet({type:"split",value:[1,20],amountPence:100}),false);
  assert.equal(roulette.validBet({type:"split",value:[1,2],amountPence:100}),true);
  assert.equal(roulette.validBet({type:"street",value:[1,2,4],amountPence:100}),false);
  assert.equal(roulette.validBet({type:"corner",value:[1,2,4,5],amountPence:100}),true);
});

test("multiplier calculation uses integer pence", () => {
  assert.equal(engine.applyMultiplier(125, 2.5), 313);
  assert.throws(()=>engine.applyMultiplier(-1,2),RangeError);
});
test("cascade removes marked cells and refills from the top", () => {
  const grid=[["A","B"],["C","D"],["E","F"]];
  const next=engine.dropSymbols(grid,[[0,1]],(x,y)=>"X"+y);
  assert.deepEqual(next.map(row=>row[0]),["X0","A","E"]);
  assert.deepEqual(next.map(row=>row[1]),["B","D","F"]);
});
test("hold-and-win resets respins when a coin lands", () => {
  const next=engine.advanceHoldAndWin({lockedValues:[100],respins:1},[250],{startRespins:3,targetCoins:5});
  assert.equal(next.respins,3);
  assert.equal(next.totalValuePence,350);
  assert.equal(next.complete,false);
});
test("collection system awards every completed threshold", () => {
  const next=engine.advanceCollection({count:8,awards:1,totalCollected:18},13,{threshold:10});
  assert.equal(next.count,1);
  assert.equal(next.awards,3);
  assert.equal(next.totalCollected,31);
});
test("pick bonus supports deterministic test selection", () => {
  assert.deepEqual(engine.pickPrize(["small","medium","large"],()=>0.99),{index:2,prize:"large"});
});

const events = require("../app/src/main/assets/www/mystery-events.js");
const bonusLab = require("../app/src/main/assets/www/bonus-lab.js");
const debugTools = require("../app/src/main/assets/www/debug-tools.js");

test("mystery events start, progress, complete and award virtual pence", () => {
  const started=events.start("vault-break-in",1000);
  assert.equal(started.status,"active");
  let result=events.advance(started,{gameType:"slot",won:false});
  result=events.advance(result.state,{gameType:"roulette",won:false});
  result=events.advance(result.state,{gameType:"slot",won:true});
  assert.equal(result.completed,true);
  assert.equal(result.rewardPence,6000);
  assert.equal(result.state.status,"completed");
});
test("mystery event multipliers only apply to active slot events", () => {
  const active=events.start("golden-hour");
  assert.equal(events.multiplier(active,"slot"),1.5);
  assert.equal(events.multiplier(active,"roulette"),1);
});
test("mystery event selection can be seeded", () => {
  assert.equal(events.choose(()=>0).id,"golden-hour");
  assert.equal(events.choose(()=>0.99).id,"vault-break-in");
});
test("bonus lab exposes all independent preview systems", () => {
  for(const type of ["free-spins","multiplier","cascade","hold-win","pick","wheel","collection"]) {
    const result=bonusLab.run(type,engine,roulette,()=>0);
    assert.ok(result.title);
    assert.ok(result.summary);
  }
});
test("Backroom validates balance limits and caps debug history", () => {
  assert.equal(debugTools.validateBalance(100000),true);
  assert.equal(debugTools.validateBalance(-1),false);
  assert.equal(debugTools.validateBalance(Number.MAX_SAFE_INTEGER),false);
  const log=debugTools.appendLog([], {action:"test"});
  assert.equal(log.length,1);
});
test("debug slot overrides are explicitly deterministic", () => {
  assert.deepEqual(debugTools.slotOverride("win"),["A","A","A"]);
  assert.deepEqual(debugTools.slotOverride("lose"),["A","K","Q"]);
  assert.equal(debugTools.slotOverride("other"),null);
});
