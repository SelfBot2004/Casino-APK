const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
require("../app/src/main/assets/www/catalog.js");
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

const progressionModule = require("../app/src/main/assets/www/progression.js");
const settingsModule = require("../app/src/main/assets/www/settings.js");
const audioModule = require("../app/src/main/assets/www/audio.js");
function createMemoryStore() {
  const values=new Map();
  return {getItem:key=>values.has(key)?values.get(key):null,setItem:(key,value)=>values.set(key,String(value)),removeItem:key=>values.delete(key)};
}
test("all-wild lines use the highest available paying symbol",()=>{
  assert.equal(engine.evaluateLine([["WILD","WILD","WILD"]],[[0,0],[1,0],[2,0]],{A:{3:5},K:{3:8}}).multiplier,8);
});
test("slot engine rejects unsafe bets and invalid grid dimensions",()=>{
  assert.throws(()=>engine.spin({rows:1,columns:1,symbols:["A"]},Number.MAX_SAFE_INTEGER+1),RangeError);
  assert.throws(()=>engine.makeGrid({rows:99,columns:1,symbols:["A"]}),RangeError);
});
test("roulette enforces wallet bet bounds and supports La Partage on zero",()=>{
  assert.equal(roulette.validBet({type:"red",value:null,amountPence:10000001}),false);
  assert.equal(roulette.settle(0,[{type:"red",value:null,amountPence:101}],{rule:"la-partage"})[0].payoutPence,50);
  assert.equal(roulette.settle(0,[{type:"red",value:null,amountPence:101}],{rule:"la-partage"})[0].win,true);
  assert.equal(roulette.settle(0,[{type:"red",value:null,amountPence:100}])[0].payoutPence,0);
});
test("lifetime progression survives the recent-history cap",()=>{
  const store=createMemoryStore();
  for(let i=0;i<105;i++)progressionModule.recordRound("game-"+(i%5),1,i===0?60:0,store);
  const result=progressionModule.evaluate([],store);
  assert.equal(result.stats.rounds,105);
  assert.equal(result.stats.uniqueGames,5);
  assert.ok(result.achievements.some(x=>x.id==="hundred-rounds"));
  assert.ok(result.achievements.some(x=>x.id==="big-return"));
});
test("achievement rewards can only be claimed once",()=>{
  const store=createMemoryStore();progressionModule.recordRound("x",1,0,store);
  assert.equal(progressionModule.claimAchievement("first-spin",store).rewardPence,250);
  assert.equal(progressionModule.claimAchievement("first-spin",store),null);
});
test("daily rewards are once per local day and streak increments",()=>{
  const store=createMemoryStore(), day=new Date(2026,10,29,12), next=new Date(2026,10,30,12);
  assert.equal(progressionModule.claimDaily(store,day).rewardPence,1000);
  assert.equal(progressionModule.claimDaily(store,day),null);
  assert.equal(progressionModule.claimDaily(store,next).streak,2);
});
test("settings persist only known boolean preferences",()=>{
  const store=createMemoryStore(), value=settingsModule.save({sound:true,highContrast:1,unknown:true},store);
  assert.equal(value.sound,true);assert.equal(value.highContrast,true);assert.equal("unknown" in value,false);
  assert.equal(settingsModule.load(store).sound,true);
});
test("audio cues are safely disabled by default",()=>{
  assert.equal(audioModule.play("tap"),false);
  audioModule.setEnabled(false);
  assert.equal(audioModule.play("win"),false);
});

test("En Prison holds an even-money stake on zero and releases it on a later win",()=>{
  const bet={type:"red",value:null,amountPence:100};
  const first=roulette.settleWithPrison(0,[bet],[]);
  assert.equal(first.totalPayoutPence,0);
  assert.equal(first.imprisoned.length,1);
  const second=roulette.settleWithPrison(3,[],first.imprisoned);
  assert.equal(second.totalPayoutPence,100);
  assert.equal(second.imprisoned.length,0);
  const third=roulette.settleWithPrison(0,[bet],[]);
  const fourth=roulette.settleWithPrison(2,[],third.imprisoned);
  assert.equal(fourth.totalPayoutPence,0);
  assert.equal(fourth.imprisoned.length,0);
});
test("achievement cannot be claimed before its milestone is met",()=>{
  const store=createMemoryStore();
  assert.equal(progressionModule.claimAchievement("hundred-rounds",store),null);
});

test("every slot in the catalogue has a theme and Android mirrors stay identical",()=>{
  const app=fs.readFileSync("app.js","utf8");
  const bundledApp=fs.readFileSync("app/src/main/assets/www/app.js","utf8");
  const styles=fs.readFileSync("styles.css","utf8");
  const bundledStyles=fs.readFileSync("app/src/main/assets/www/styles.css","utf8");
  assert.equal(app,bundledApp);
  assert.equal(styles,bundledStyles);
  const map=app.match(/const SLOT_THEMES=\{([^}]+)\}/);
  assert.ok(map,"slot theme map exists");
  for(const game of globalThis.LuckyVaultCatalog.filter(item=>item.id!=="olympus-wheel"))
    assert.match(map[1],new RegExp('"'+game.id+'"\\s*:'));
  assert.match(styles,/@keyframes slotReelTravel/);
});

test("En Prison rejects malformed held stakes and unsafe aggregate payouts",()=>{
  assert.throws(()=>roulette.settleWithPrison(3,[],[{type:"straight",value:3,amountPence:100}]),TypeError);
  assert.throws(()=>roulette.settleWithPrison(3,[],null),TypeError);
  assert.throws(()=>roulette.settleWithPrison(3,Array(101).fill({type:"red",value:null,amountPence:100}),[]),RangeError);
});
test("completed Mystery Event rewards remain pending until explicitly claimed",()=>{
  const started=events.start("vault-break-in",1000);
  let current=started;
  for(let i=0;i<3;i++)current=events.advance(current,{gameType:"slot",won:false}).state;
  assert.equal(current.status,"completed");
  assert.equal(current.claimed,false);
  const claimed=events.claimReward(current);
  assert.equal(claimed.claimed,true);
  assert.equal(events.claimReward(claimed),null);
  assert.equal(events.claimReward(started),null);
});
test("progression rejects invalid round amounts rather than storing corrupt totals",()=>{
  const store=createMemoryStore();
  assert.throws(()=>progressionModule.recordRound("x",-1,0,store),RangeError);
  assert.throws(()=>progressionModule.recordRound("x",1,-2,store),RangeError);
  assert.throws(()=>progressionModule.recordRound("",1,0,store),RangeError);
  assert.equal(progressionModule.evaluate([],store).stats.rounds,0);
});
test("all runtime modules and offline mirrors are byte-for-byte identical",()=>{
  for(const file of ["app.js","styles.css","index.html","catalog.js","game-engine.js","roulette-engine.js","roulette-tables.js","mystery-events.js","bonus-lab.js","debug-tools.js","progression.js","settings.js","audio.js"])
    assert.equal(fs.readFileSync(file,"utf8"),fs.readFileSync("app/src/main/assets/www/"+file,"utf8"),file+" mirror mismatch");
});
test("app guards En Prison rule changes and always unlocks failed spins",()=>{
  const app=fs.readFileSync("app.js","utf8");
  assert.match(app,/state\.roulettePrison\.length\?"en-prison":state\.rouletteRule/);
  assert.match(app,/if\(state\.roulettePrison\.length\)\{e\.target\.value="en-prison";return;\}/);
  assert.match(app,/The wallet could not commit this round[\s\S]*?unlock\(\);return;/);
  assert.match(app,/finally/);
  assert.ok(app.includes("finally {unlock();}"));
});

test("daily reward streak data is clamped before calculating a reward",()=>{
  const store=createMemoryStore();
  const day=new Date(2026,10,29,12),next=new Date(2026,10,30,12);
  progressionModule.claimDaily(store,day);
  const state=JSON.parse(store.getItem("lv.progression"));state.streak=-20;store.setItem("lv.progression",JSON.stringify(state));
  const reward=progressionModule.claimDaily(store,next);
  assert.equal(reward.streak,1);
  assert.equal(reward.rewardPence,1000);
});
test("settings loader ignores malformed non-boolean stored preferences",()=>{
  const store=createMemoryStore();
  store.setItem("lv.settings",JSON.stringify({sound:"false",reduceMotion:1,highContrast:true}));
  const result=settingsModule.load(store);
  assert.equal(result.sound,false);
  assert.equal(result.reduceMotion,false);
  assert.equal(result.highContrast,true);
});

test("roulette room includes a real numbered wheel and result-aligned spin animation",()=>{
  const app=fs.readFileSync("app.js","utf8"),styles=fs.readFileSync("styles.css","utf8");
  assert.match(app,/Roulette\.WHEEL\.map\(\(n,i\)=>/);
  assert.match(app,/wheel\.style\.setProperty\("--wheel-stop"/);
  assert.match(styles,/@keyframes rouletteWheelSpin/);
  assert.match(styles,/@keyframes rouletteBallSpin/);
});

test("Mystery Event reward claims validate the actual event reward and target",()=>{
  const complete={...events.start("vault-break-in"),status:"completed",progress:3,rewardPence:6000,claimed:false};
  assert.equal(events.claimReward({...complete,rewardPence:999999}),null);
  assert.equal(events.claimReward({...complete,progress:1}),null);
  assert.equal(events.claimReward(complete).claimed,true);
});
test("Mystery Event chooser clamps invalid random samples safely",()=>{
  assert.equal(events.choose(()=>NaN).id,"golden-hour");
  assert.equal(events.choose(()=>2).id,"vault-break-in");
});

test("Backroom animation speed scales motion in the expected direction",()=>{
  const styles=fs.readFileSync("styles.css","utf8");
  assert.match(styles,/slotReelTravel calc\(\.24s \/ var\(--debug-motion-speed,1\)\)/);
  assert.match(styles,/rouletteWheelSpin calc\(2\.3s \/ var\(--debug-motion-speed,1\)\)/);
  assert.match(styles,/transition-duration:calc\(120ms \/ var\(--debug-motion-speed,1\)\)/);
});
test("Android hardware back closes an open dialog before finishing the activity",()=>{
  const activity=fs.readFileSync("app/src/main/java/com/luckyvault/app/MainActivity.kt","utf8");
  assert.match(activity,/document\.querySelector\('dialog\[open\]'\)/);
  assert.match(activity,/if \(result != "true"\) navigateBackOrFinish\(\)/);
});

test("Android Phase 2 application identity and offline launch contract are present",()=>{
  const manifest=fs.readFileSync("app/src/main/AndroidManifest.xml","utf8");
  const gradle=fs.readFileSync("app/build.gradle.kts","utf8");
  const activity=fs.readFileSync("app/src/main/java/com/luckyvault/app/MainActivity.kt","utf8");
  assert.match(manifest,/android:label="Lucky Vault"/);
  assert.match(manifest,/android:screenOrientation="portrait"/);
  assert.match(manifest,/android:exported="true"/);
  assert.match(manifest,/android:usesCleartextTraffic="false"/);
  assert.doesNotMatch(manifest,/<uses-permission[^>]*INTERNET/);
  assert.match(gradle,/applicationId = "com\.luckyvault\.app"/);
  assert.match(gradle,/versionName = "[^"]+"/);
  assert.match(activity,/WebViewAssetLoader/);
  assert.match(activity,/appassets\.androidplatform\.net\/assets\/www\/index\.html/);
  assert.match(activity,/settings\.allowFileAccess = false/);
  assert.match(activity,/settings\.allowContentAccess = false/);
  assert.match(activity,/MIXED_CONTENT_NEVER_ALLOW/);
});
test("Android Phase 2 branded launcher icon, splash and system bar themes exist",()=>{
  const manifest=fs.readFileSync("app/src/main/AndroidManifest.xml","utf8");
  const theme=fs.readFileSync("app/src/main/res/values/themes.xml","utf8");
  const theme31=fs.readFileSync("app/src/main/res/values-v31/themes.xml","utf8");
  const icon=fs.readFileSync("app/src/main/res/drawable/ic_lucky_vault.xml","utf8");
  const splash=fs.readFileSync("app/src/main/res/drawable/lucky_vault_splash.xml","utf8");
  assert.match(manifest,/android:icon="@drawable\/ic_lucky_vault"/);
  assert.match(manifest,/Theme\.LuckyVault\.Splash/);
  assert.match(theme,/android:statusBarColor/);
  assert.match(theme,/android:navigationBarColor/);
  assert.match(theme31,/windowSplashScreenAnimatedIcon/);
  assert.match(splash,/ic_lucky_vault/);
  assert.match(icon,/<vector/);
});

test("Phase 2 slot controls include capped auto-spin, stop-on-background and bet presets",()=>{
  const app=fs.readFileSync("app.js","utf8"),html=fs.readFileSync("index.html","utf8");
  assert.match(html,/id="auto-spin"/);
  assert.match(html,/id="auto-count"/);
  assert.match(html,/data-bet="0\.1"/);
  assert.match(app,/autoSpinsRemaining=autoSpinBatch/);
  assert.match(app,/autoSpinBatch=Number\(e\.target\.value\)/);
  assert.match(app,/document\.hidden\)stopAutoSpin/);
  assert.match(app,/if\(state\.balance<state\.bet\)\{stopAutoSpin/);
});
test("Phase 2 refined reels stagger stop, support turbo and respect reduced motion",()=>{
  const app=fs.readFileSync("app.js","utf8"),styles=fs.readFileSync("styles.css","utf8");
  assert.match(app,/reel-stopped/);
  assert.match(app,/turbo\?620:1420/);
  assert.match(app,/preferences\.reduceMotion\|\|state\.debug\.reduceMotion/);
  assert.match(styles,/@keyframes reelStopSettle/);
  assert.match(styles,/@keyframes jackpotFlash/);
});
test("Phase 2 settings persist turbo spin and optional win haptics",()=>{
  const settings=fs.readFileSync("settings.js","utf8"),app=fs.readFileSync("app.js","utf8");
  assert.match(settings,/haptics:false,turboSpin:false/);
  assert.match(app,/haptics:"Win haptics"/);
  assert.match(app,/turboSpin:"Turbo spin"/);
  assert.match(app,/navigator\.vibrate/);
});

test("Phase 2 reel animation avoids nested competing transforms",()=>{
  const styles=fs.readFileSync("styles.css","utf8");
  assert.match(styles,/contain:layout paint/);
  assert.match(styles,/reel-strip \.reel-cell\{animation:none!important;transform:none!important;filter:none!important/);
});

\ntest("slot reel symbol renderer uses original SVG artwork rather than emoji glyphs",()=>{\n  const app=fs.readFileSync("app.js","utf8");\n  const bundled=fs.readFileSync("app/src/main/assets/www/app.js","utf8");\n  assert.equal(app,bundled);\n  assert.match(app,/function symbolGlyph\\(symbol\\)/);\n  assert.match(app,/<svg /);\n  assert.match(app,/SYMBOL_PALETTES/);\n  assert.doesNotMatch(app,/const THEME_SYMBOLS=/);\n  assert.match(fs.readFileSync("styles.css","utf8"),/reel-cell svg/);\n});\n