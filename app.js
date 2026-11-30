(() => {
  "use strict";
  const GAMES = window.LuckyVaultCatalog || [];
  const Engine = window.LuckyVaultEngine;
  const Roulette = window.LuckyVaultRoulette;
  const NativeWallet = window.LuckyVaultWallet;
  const RouletteTables = window.LuckyVaultRouletteTables || [];
  const MysteryEvents = window.LuckyVaultMysteryEvents;
  const BonusLab = window.LuckyVaultBonusLab;
  const DebugTools = window.LuckyVaultDebugTools;
  const Progression = window.LuckyVaultProgression;
  const Settings = window.LuckyVaultSettings;
  const Audio = window.LuckyVaultAudio;
  const preferences = Settings ? Settings.load(localStorage) : {};
  const DEBUG_BUILD = NativeWallet ? NativeWallet.isDebugBuild() : true;
  const DEFAULT_BALANCE = 1000;
  const readNumber = (key, fallback) => {
    const raw = localStorage.getItem(key);
    if (raw === null) return fallback;
    const value = Number(raw);
    return Number.isFinite(value) && value >= 0 && value <= 999999999.99 ? value : fallback;
  };
  const readHistory = () => {
    try { const value = JSON.parse(localStorage.getItem("lv.history") || "[]"); return Array.isArray(value) ? value : []; }
    catch (_) { return []; }
  };
  const readObject = (key, fallback) => { try { const v=JSON.parse(localStorage.getItem(key)||"null"); return v && typeof v==="object" ? v : fallback; } catch (_) { return fallback; } };
  const state = {
    balance: NativeWallet ? NativeWallet.getBalancePence() / 100 : readNumber("lv.balance", DEFAULT_BALANCE),
    bet: 1,
    history: readHistory(),
    activeGame: GAMES[0],
    rouletteTable: RouletteTables[0]?.name || "Grand Table",
    rouletteBet: {type:"straight",value:7},
    rouletteRule: "standard",
    roulettePrison: readObject("lv.roulette-prison", []),
    mystery: readObject("lv.mystery", {active:null,history:[]}),
    debug: readObject("lv.debug", {nextSlot:null,nextRoulette:null,log:[]})
  };
  state.history=Array.isArray(state.history)?state.history.filter(x=>x&&typeof x==="object").slice(0,100):[];
  state.roulettePrison=Array.isArray(state.roulettePrison)?state.roulettePrison.filter(b=>b&&typeof b==="object"&&Roulette.validBet(b)&&["red","black","odd","even","low","high"].includes(b.type)).slice(0,100):[];
  state.mystery=state.mystery&&typeof state.mystery==="object"&&!Array.isArray(state.mystery)?state.mystery:{active:null,history:[]};
  state.mystery.history=Array.isArray(state.mystery.history)?state.mystery.history.slice(0,30):[];
  if(state.mystery.active&&(!MysteryEvents||!MysteryEvents.getEvent(state.mystery.active.eventId)))state.mystery.active=null;
  state.debug=state.debug&&typeof state.debug==="object"&&!Array.isArray(state.debug)?state.debug:{};
  state.debug.log=Array.isArray(state.debug.log)?state.debug.log.slice(0,200):[];
  state.debug.nextSlot=["win","lose"].includes(state.debug.nextSlot)?state.debug.nextSlot:null;
  state.debug.nextRoulette=Number.isInteger(state.debug.nextRoulette)&&state.debug.nextRoulette>=0&&state.debug.nextRoulette<=36?state.debug.nextRoulette:null;
  state.debug.animationSpeed=[0.5,1,2].includes(Number(state.debug.animationSpeed))?Number(state.debug.animationSpeed):1;
  state.debug.reduceMotion=!!state.debug.reduceMotion;
  const $ = id => document.getElementById(id);
  const money = n => "£" + (Number.isFinite(Number(n))?Number(n):0).toFixed(2);
  const escapeHTML = value => String(value??"").split("&").join("&amp;").split("<").join("&lt;").split(">").join("&gt;").split('"').join("&quot;").split("'").join("&#39;");
  function save() {
    try { localStorage.setItem("lv.balance",String(state.balance));localStorage.setItem("lv.history",JSON.stringify(state.history.slice(0,100))); } catch (_) { /* Room wallet remains authoritative on Android. */ }
    renderBalance();
  }
  function renderBalance() { $("balance").textContent = money(state.balance); }
  function renderGames() {
    $("game-grid").innerHTML = GAMES.map(g => `<button class="game-card" data-game="${g.id}"><span class="game-tag">${g.tag}</span><span class="game-icon">${g.icon}</span><strong>${g.name}</strong><small>${g.desc}</small><small class="game-features">BONUS MODES · ${(g.features||[]).map(feature=>feature.replace(/-/g," ").toUpperCase()).join(" · ")}</small></button>`).join("");
    $("game-grid").querySelectorAll("[data-game]").forEach(b => b.addEventListener("click", () => openGame(GAMES.find(g => g.id === b.dataset.game))));
    const count = document.querySelector(".count");
    if (count) count.textContent = String(GAMES.length).padStart(2,"0") + " / 30 GAMES IN CATALOGUE";
  }
  function openGame(game) {
    if (!game) return;
    if (game.id === "olympus-wheel") { showRoulette(); return; }
    state.activeGame = game;
    $("game-title").textContent = game.name;
    const theme=slotTheme(game.id);
    $("reels").dataset.slotTheme=theme;
    $("reels").className="reels slot-theme-"+theme;
    $("reels").innerHTML=Array.from({length:3},()=>"<div class='reel-window'><div class='reel-strip'>"+Array.from({length:6},(_,i)=>"<span class='reel-cell'>"+symbolGlyph(symbols[i%symbols.length])+"</span>").join("")+"</div></div>").join("");
    $("game-message").textContent = "Set your virtual bet, then spin. Every slot has its own animated theme.";
    $("game-dialog").showModal();
  }

  function updateBet() { $("bet-value").textContent = money(state.bet); }
  const symbols = ["A","K","Q","J","10","WILD"];
  const symbolArt = {A:"💎",K:"👑",Q:"🏆",J:"⭐","10":"🍀",WILD:"🌟"};
  const paytable = {A:{2:2,3:8},K:{2:2,3:7},Q:{2:1.5,3:6},J:{2:1.5,3:5},"10":{2:1,3:4}};
  const SLOT_THEMES={"golden-goal":"jungle","bassline-bounty":"ocean","olympus-storm":"mythic","sugar-rush":"candy","cosmic-reels":"cosmic","pharaohs-fortune":"ancient","jungle-relics":"jungle","the-doghouse":"playful","treasure-tides":"ocean","pirates-plunder":"pirate","dragons-hoard":"fire","neon-vault":"neon","jewel-heist":"neon","mega-mayhem":"arcade","rainbow-riches":"rainbow","fortunes-wheel":"arcade","mystery-mansion":"haunted","gold-rush-express":"western","jackpot-kingdom":"royal","wild-west-wanted":"western","cosmic-collision":"cosmic","monster-mayhem":"arcade","temple-of-tides":"ocean","frozen-fortune":"ice","candy-factory":"candy","space-invaders":"arcade","wild-safari":"jungle","enchanted-forest":"enchanted","vault-breakers":"royal"};
  function slotTheme(id){return SLOT_THEMES[id]||"royal";}
  // Original inline vector symbol artwork: no emoji or platform-dependent glyphs on reels.
  const SYMBOL_PALETTES={
    jungle:["#f4d06f","#b56b2a","#173f35"],ocean:["#8ce7ef","#267da5","#102f50"],
    mythic:["#f7d77c","#a66bdb","#38215d"],candy:["#ffb5d5","#d84e9b","#54204d"],
    cosmic:["#a9c7ff","#6958d8","#211d58"],ancient:["#f5cf7a","#b87838","#4d2b19"],
    playful:["#f6d28b","#c8753d","#52331f"],pirate:["#e5bd72","#9e5730","#39251c"],
    fire:["#ffc16b","#d94d2f","#4a171c"],neon:["#7cf6e6","#5b66e8","#171b4b"],
    arcade:["#ffe27c","#ed5c87","#321c50"],rainbow:["#ffd0ee","#8a65d8","#302252"],
    haunted:["#c6b5f4","#7950a5","#211c39"],western:["#f2c57b","#a85e37","#43291e"],
    royal:["#f4d27d","#b77b39","#33213f"],ice:["#d6f6ff","#6ca8d5","#1b355a"],
    enchanted:["#c9ef9d","#5b9b78","#1f3d39"]
  };
  function symbolGlyph(symbol){
    const theme=slotTheme(state.activeGame?.id),colors=SYMBOL_PALETTES[theme]||SYMBOL_PALETTES.royal;
    const [light,deep,shadow]=colors;
    const common='xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100" role="img" aria-label="'+symbol+'"';
    const shell='<defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop stop-color="'+light+'"/><stop offset="1" stop-color="'+deep+'"/></linearGradient><filter id="s"><feGaussianBlur stdDeviation="2"/></filter></defs>';
    let art="";
    switch(symbol){
      case "A": art='<path d="M50 5 91 39 72 91 28 91 9 39Z" fill="url(#g)" stroke="'+light+'" stroke-width="4"/><path d="M50 5 50 91 9 39ZM50 5 91 39 50 91Z" fill="#fff" opacity=".22"/><path d="M28 39h44" stroke="#fff" stroke-width="3" opacity=".7"/>';break;
      case "K": art='<path d="M12 34 30 47 50 18 70 47 88 34 79 83H21Z" fill="url(#g)" stroke="'+light+'" stroke-width="4"/><path d="M20 88h60" stroke="'+light+'" stroke-width="7" stroke-linecap="round"/><circle cx="12" cy="29" r="7" fill="'+light+'"/><circle cx="50" cy="12" r="7" fill="'+light+'"/><circle cx="88" cy="29" r="7" fill="'+light+'"/>';break;
      case "Q": art='<path d="M19 24h62l-6 48H25Z" fill="url(#g)" stroke="'+light+'" stroke-width="4"/><path d="M27 72h46l9 12H18Z" fill="'+deep+'" stroke="'+light+'" stroke-width="3"/><path d="M34 38h32M39 49h22" stroke="#fff" stroke-width="4" stroke-linecap="round" opacity=".75"/>';break;
      case "J": art='<path d="M50 5 61 35 94 36 68 56 78 89 50 69 22 89 32 56 6 36 39 35Z" fill="url(#g)" stroke="'+light+'" stroke-width="4"/><circle cx="50" cy="50" r="8" fill="#fff" opacity=".65"/>';break;
      case "10": art='<path d="M50 12c-15-20-43-2-32 18 7 12 24 26 32 42 8-16 25-30 32-42C93 10 65-8 50 12Z" fill="url(#g)" stroke="'+light+'" stroke-width="4"/><path d="M50 72v17M42 82h16" stroke="'+light+'" stroke-width="5" stroke-linecap="round"/>';break;
      case "WILD": art='<path d="M50 4 60 30 88 14 76 42 99 50 76 60 88 88 60 76 50 99 40 76 12 88 24 60 1 50 24 40 12 12 40 24Z" fill="url(#g)" stroke="'+light+'" stroke-width="3"/><circle cx="50" cy="50" r="19" fill="'+shadow+'" stroke="'+light+'" stroke-width="4"/><path d="m50 32 5 13 13 5-13 5-5 13-5-13-13-5 13-5Z" fill="'+light+'"/>';break;
      default: art='<circle cx="50" cy="50" r="34" fill="url(#g)" stroke="'+light+'" stroke-width="4"/>';
    }
    return '<svg '+common+'>'+shell+'<circle cx="50" cy="50" r="47" fill="'+shadow+'" opacity=".28"/>'+art+'</svg>';
  }
  let spinInProgress=false, autoSpinsRemaining=0, autoSpinTimer=null, autoSpinBatch=10;
  function stopAutoSpin(message) {
    autoSpinsRemaining=0;
    if(autoSpinTimer!==null){clearTimeout(autoSpinTimer);autoSpinTimer=null;}
    const autoButton=$("auto-spin");
    if(autoButton){autoButton.textContent="AUTO SPIN";autoButton.classList.remove("is-active");}
    if(message) $("game-message").textContent=message;
  }
  function scheduleAutoSpin() {
    if(autoSpinsRemaining<=0)return;
    if(!$("game-dialog").open){stopAutoSpin("Auto-spin stopped because the game was closed.");return;}
    if(state.balance<state.bet){stopAutoSpin("Auto-spin stopped: not enough virtual credits.");return;}
    autoSpinTimer=setTimeout(()=>{autoSpinTimer=null;if(autoSpinsRemaining>0)spin();},preferences.turboSpin?240:520);
  }
  function spin() {
    if(spinInProgress)return;
    const betPence=Math.round(state.bet*100);
    if(!Number.isSafeInteger(betPence)||betPence<=0||betPence>10_000_000){$("game-message").textContent="Choose a valid virtual bet.";stopAutoSpin();return;}
    if(state.balance<state.bet){$("game-message").textContent="Not enough virtual credits. Visit The Vault.";stopAutoSpin();return;}
    if(!Engine){$("game-message").textContent="Game engine failed to load.";stopAutoSpin();return;}
    spinInProgress=true;
    const button=$("spin"),reelBox=$("reels");
    let settled=false;
    const unlock=()=>{
      spinInProgress=false;button.disabled=false;button.innerHTML="SPIN <span>↻</span>";
      if(settled&&autoSpinsRemaining>0){autoSpinsRemaining--;const autoButton=$("auto-spin");if(autoButton)autoButton.textContent=autoSpinsRemaining>0?"AUTO · "+autoSpinsRemaining:"AUTO SPIN";scheduleAutoSpin();}
      else if(!settled&&autoSpinsRemaining>0)stopAutoSpin("Auto-spin stopped because this round could not be completed.");
    };
    button.disabled=true;button.textContent="SPINNING…";
    let result,forced=false,eventBoost=1;
    const reduced=preferences.reduceMotion||state.debug.reduceMotion||(window.matchMedia&&window.matchMedia("(prefers-reduced-motion: reduce)").matches);
    const turbo=!!preferences.turboSpin;
    const spinDuration=reduced?0:(turbo?620:1420);
    const stopTimers=[];
    try {
      reelBox.classList.remove("celebrate-win","celebrate-jackpot");
      $("game-message").classList.remove("is-winning");
      reelBox.classList.add("is-spinning");
      reelBox.style.setProperty("--reel-cycle",turbo?".12s":".24s");
      reelBox.innerHTML=Array.from({length:3},(_,i)=>{
        const strip=Array.from({length:12},()=>symbols[Math.floor(Math.random()*symbols.length)]);
        return "<div class='reel-window' style='--reel-index:"+i+"'><div class='reel-strip'>"+strip.map(s=>"<span class='reel-cell'>"+symbolGlyph(s)+"</span>").join("")+"</div></div>";
      }).join("");
      $("game-message").textContent="Reels in motion…";
      if(!reduced){
        const windows=Array.from(reelBox.querySelectorAll(".reel-window"));
        windows.forEach((windowEl,i)=>stopTimers.push(setTimeout(()=>windowEl.classList.add("reel-stopped"),spinDuration*(0.48+i*0.17))));
      }
      result=Engine.spin({rows:1,columns:3,symbols,paylines:[[[0,0],[1,0],[2,0]]],paytable,wildSymbol:"WILD"},betPence);
      if(DEBUG_BUILD&&state.debug.nextSlot){
        const override=state.debug.nextSlot,forcedGrid=DebugTools.slotOverride(override);
        if(forcedGrid){state.debug.nextSlot=null;saveDebug();result.grid=[forcedGrid];result.wins=Engine.evaluateLines(result.grid,[[[0,0],[1,0],[2,0]]],paytable,"WILD");result.payoutPence=override==="win"?Math.round(betPence*8):0;forced=true;logDebug("Forced slot outcome",{result:override});}
      }
      eventBoost=MysteryEvents?MysteryEvents.multiplier(state.mystery.active,"slot"):1;
      if(eventBoost!==1)result.payoutPence=Engine.applyMultiplier(result.payoutPence,eventBoost);
      if(!Number.isSafeInteger(result.payoutPence)||result.payoutPence<0)throw new RangeError("Invalid slot payout");
    } catch(error) {
      stopTimers.forEach(clearTimeout);reelBox.classList.remove("is-spinning");$("game-message").textContent="Spin could not be calculated: "+error.message;unlock();return;
    }
    const win=result.payoutPence/100;
    const finish=()=>{
      stopTimers.forEach(clearTimeout);
      try {
        reelBox.classList.remove("is-spinning");
        reelBox.innerHTML=result.grid[0].map((s,i)=>"<div class='reel-window reel-result' style='--reel-index:"+i+"'><span class='reel-cell'>"+symbolGlyph(s)+"</span></div>").join("");
        if(NativeWallet){
          if(!NativeWallet.commitSpin(betPence,result.payoutPence,state.activeGame.id)){
            state.balance=NativeWallet.getBalancePence()/100;renderBalance();$("game-message").textContent="The wallet could not commit this spin. No credits were changed.";return;
          }
          state.balance=NativeWallet.getBalancePence()/100;
        } else state.balance=Math.round((state.balance-state.bet+win)*100)/100;
        settled=true;
        const winTier=win>=state.bet*10?"JACKPOT-STYLE RETURN":win>=state.bet*3?"BIG WIN":win>0?"WIN":"";
        $("game-message").textContent=(forced?"DEBUG OVERRIDE · ":"")+(eventBoost!==1?"MYSTERY EVENT "+eventBoost+"× · ":"")+(win?winTier+" · You won "+money(win)+" in virtual credits.":"No win this time. Try another spin.");
        $("game-message").classList.toggle("is-winning",win>0);
        state.history.unshift({game:state.activeGame.name,bet:state.bet,win,time:new Date().toISOString(),debugOverride:forced});state.history=state.history.slice(0,100);
        try {if(Progression)Progression.recordRound(state.activeGame.id,state.bet,win,localStorage);save();processMysteryRound("slot",win>0);if(Audio)Audio.play(win>0?"win":"spin");if(win>0&&navigator.vibrate&&preferences.haptics)navigator.vibrate(win>=state.bet*10?[35,45,70]:[22]);}
        catch(error){$("game-message").textContent+=" Round settled, but some records could not be saved.";}
        if(win>0&&!reduced)reelBox.classList.add(win>=state.bet*10?"celebrate-jackpot":"celebrate-win");
      } catch(error) {$("game-message").textContent="The round encountered a display or record error: "+error.message;}
      finally {unlock();}
    };
    if(spinDuration===0)finish();else setTimeout(finish,spinDuration+180);
  }
  function info(title, html) {
    $("info-title").textContent = title;
    $("info-content").innerHTML = html;
    $("info-dialog").showModal();
  }
  function showVault() {
    info("The Vault", `<p>Virtual-credit balance: <strong>${money(state.balance)}</strong></p><p>Credits are simulated and have no cash value. These local test controls do not involve real payments.</p><div class="balance-actions"><button data-add="10">Add £10</button><button data-add="100">Add £100</button><button data-add="1000">Add £1,000</button><button data-reset="1">Reset balance</button></div>`);
    $("info-content").querySelectorAll("[data-add]").forEach(b => b.onclick = () => {
      const delta = Math.round(Number(b.dataset.add) * 100);
      if(!applyCreditDelta(delta)){alert("Wallet limit reached or credit adjustment failed.");return;}
      showVault();
    });
    $("info-content").querySelector("[data-reset]").onclick = () => {
      if(!confirm("Reset the virtual balance to £1,000? Your records will be kept."))return;
      const previousPrison=state.roulettePrison.slice();
      try { localStorage.removeItem("lv.roulette-prison"); }
      catch (_) { alert("Could not clear pending roulette stakes. Wallet reset cancelled.");return; }
      if(NativeWallet&&!NativeWallet.resetDemoCredits()){
        try { localStorage.setItem("lv.roulette-prison",JSON.stringify(previousPrison)); } catch (_) {}
        alert("Wallet reset failed.");return;
      }
      state.balance=NativeWallet?NativeWallet.getBalancePence()/100:DEFAULT_BALANCE;
      state.roulettePrison=[];state.rouletteRule="standard";
      save();showVault();
    };
  }
  function showRecords() {
    const report=Progression.evaluate(state.history,localStorage), s=report.stats;
    const rows=state.history.slice(0,20).map(h=>"<article class='record-row'><strong>"+escapeHTML(h.game||"Unknown game")+"</strong><span>Bet "+money(h.bet)+" · Return "+money(h.win)+"</span><small>"+escapeHTML(new Date(h.time).toLocaleString())+"</small></article>").join("");
    const achievements=report.achievements.map(x=>"<article class='achievement "+(x.claimed?"is-claimed":"")+"'><strong>"+x.name+"</strong><span>"+x.description+"</span><small>"+(x.claimed?"Claimed":"Unlocked · "+money(x.rewardPence/100))+"</small>"+(x.claimed?"":"<button data-achievement='"+x.id+"'>Claim reward</button>")+"</article>").join("");
    info("Game Records","<section class='stats-grid'><div><strong>"+s.rounds+"</strong><small>Rounds</small></div><div><strong>"+s.wins+"</strong><small>Winning rounds</small></div><div><strong>"+money(s.wageredPence/100)+"</strong><small>Total wagered</small></div><div><strong>"+money(s.returnedPence/100)+"</strong><small>Total returned</small></div><div><strong>"+money(s.bestWinPence/100)+"</strong><small>Best return</small></div><div><strong>"+s.uniqueGames+"</strong><small>Games tried</small></div></section><h3>Achievements</h3>"+(achievements||"<p>Play a few rounds to unlock achievements.</p>")+"<h3>Recent rounds</h3>"+(rows||"<p>No rounds recorded yet.</p>"));
    $("info-content").querySelectorAll("[data-achievement]").forEach(b=>b.onclick=()=>{const eligible=Progression.evaluate(state.history,localStorage).achievements.find(x=>x.id===b.dataset.achievement);if(!eligible||Math.round(state.balance*100)+eligible.rewardPence>99999999999){alert("Reward cannot be claimed at the current balance.");return;}const prize=eligible;if(!applyCreditDelta(prize.rewardPence)){alert("Wallet limit reached; spend some credits before claiming.");return;}let claimed=null;try{claimed=Progression.claimAchievement(b.dataset.achievement,localStorage);}catch(_){}if(claimed){Audio&&Audio.play("win");showRecords();}else{applyCreditDelta(-prize.rewardPence);alert("The achievement could not be saved; the credits were returned.");}});
  }
  function showDailyReward() {
    const status=Progression.dailyStatus(localStorage);
    info("Daily Vault","<section class='daily-reward'><strong>"+(status.canClaim?"Your daily virtual-credit bonus is ready":"Today's bonus has already been claimed")+"</strong><p>Rewards start at £10.00 and increase by £2.50 for each consecutive day, up to £25.00.</p><p>Current streak: "+status.streak+" day(s)</p><button class='primary' id='daily-claim' "+(status.canClaim?"":"disabled")+">"+(status.canClaim?"CLAIM DAILY BONUS":"CLAIMED TODAY")+"</button></section><p>Daily bonuses are local simulated credits and have no cash value.</p>");
    const claim=$("daily-claim");
    if(claim)claim.onclick=()=>{
      const current=Progression.dailyStatus(localStorage);
      if(!current.canClaim)return;
      const expected=1000+Math.max(0,Math.min(6,current.streak))*250;
      if(!applyCreditDelta(expected)){alert("Wallet limit reached; spend some credits before claiming.");return;}
      let reward=null;
      try { reward=Progression.claimDaily(localStorage); } catch (_) {}
      if(!reward){applyCreditDelta(-expected);alert("Today's reward could not be saved; the credits were returned.");return;}
      Audio&&Audio.play("win");showDailyReward();
    };
  }
  state.debug.animationSpeed = state.debug.animationSpeed || 1;
  state.debug.reduceMotion = !!state.debug.reduceMotion;
  function applyDebugMotion() { document.documentElement.style.setProperty("--debug-motion-speed",String(state.debug.animationSpeed)); document.body.classList.toggle("debug-reduced-motion",state.debug.reduceMotion); }
  applyDebugMotion();
  function saveMystery() { try { localStorage.setItem("lv.mystery",JSON.stringify(state.mystery));return true; } catch (_) { return false; } }
  function saveDebug() { try { localStorage.setItem("lv.debug",JSON.stringify(state.debug)); } catch (_) {} }
  function logDebug(action,details={}) {
    state.debug.log=DebugTools.appendLog(state.debug.log,{action,details,at:new Date().toISOString()});
    saveDebug();
  }
  function applyCreditDelta(deltaPence) {
    if(!Number.isSafeInteger(deltaPence)) return false;
    if(NativeWallet) {
      if(!NativeWallet.adjustDemoCredits(deltaPence)) return false;
      state.balance=NativeWallet.getBalancePence()/100;
    } else {
      const next=Math.round(state.balance*100)+deltaPence;
      if(!DebugTools.validateBalance(next)) return false;
      state.balance=next/100;
    }
    save(); return true;
  }
  function claimMysteryReward() {
    const active=state.mystery.active;
    if(!active||active.status!=="completed"||active.claimed||!MysteryEvents)return false;
    const claimed=MysteryEvents.claimReward(active);
    if(!claimed||!applyCreditDelta(claimed.rewardPence))return false;
    const previousHistory=state.mystery.history.slice();
    state.mystery.active=claimed;
    state.mystery.history.unshift({eventId:active.eventId,status:"reward-claimed",rewardPence:claimed.rewardPence,at:new Date().toISOString()});
    state.mystery.history=state.mystery.history.slice(0,30);
    if(!saveMystery()){
      state.mystery.active=active;state.mystery.history=previousHistory;
      applyCreditDelta(-claimed.rewardPence);return false;
    }
    return true;
  }
  function processMysteryRound(gameType,won) {
    if(!MysteryEvents)return;
    const active=state.mystery.active;
    if(active&&active.status==="active") {
      const result=MysteryEvents.advance(active,{gameType,won});
      state.mystery.active=result.state;
      const event=MysteryEvents.getEvent(result.state.eventId);
      if(result.completed) {
        state.mystery.history.unshift({eventId:event.id,status:"completed",rewardPence:result.rewardPence,at:new Date().toISOString()});
        claimMysteryReward();
      } else if(result.expired) state.mystery.history.unshift({eventId:event.id,status:"expired",rewardPence:0,at:new Date().toISOString()});
      state.mystery.history=state.mystery.history.slice(0,30);
      saveMystery();
    } else if(!(active&&active.status==="completed"&&!active.claimed)&&Math.random()<0.08) {
      const event=MysteryEvents.choose();
      state.mystery.active=MysteryEvents.start(event.id);
      saveMystery();
    }
  }
  function showMysteryEvents() {
    const active=state.mystery.active && (state.mystery.active.status==="active"||(state.mystery.active.status==="completed"&&!state.mystery.active.claimed)) ? state.mystery.active : null;
    const activeEvent=active?MysteryEvents.getEvent(active.eventId):null;
    const history=state.mystery.history.slice(0,5).map(h=>"<p>"+escapeHTML(MysteryEvents.getEvent(h.eventId)?.name||h.eventId)+" · "+escapeHTML(h.status)+" · "+money(h.rewardPence/100)+"</p>").join("");
    const events=MysteryEvents.EVENTS.map(e=>'<button class="event-preview" data-event-preview="'+e.id+'"><strong>'+e.name+'</strong><small>'+e.description+'</small></button>').join("");
    const pending=active&&active.status==="completed"&&!active.claimed?'<p>Reward waiting: '+money(active.rewardPence/100)+'</p><button class="primary" id="mystery-claim">CLAIM EVENT REWARD</button>':"";
    info("Mystery Events",'<p>Random events may activate after a game round. Progress and rewards are saved locally.</p><section class="event-current"><strong>'+(activeEvent?activeEvent.name:"No active event")+'</strong><p>'+(activeEvent?activeEvent.description:"Play normally and an event may appear.")+'</p><p>'+(active&&active.status==="active"?active.progress+" / "+active.target+" progress · "+active.roundsRemaining+" rounds left":active?"Event completed · reward not yet claimed":"Events are waiting.")+'</p>'+pending+'</section><h3>Event previews</h3><p>Preview starts a local test event immediately.</p><div class="event-list">'+events+'</div><h3>Recent events</h3>'+(history||"<p>No completed events yet.</p>"));
    const claim=$("mystery-claim");
    if(claim)claim.onclick=()=>{if(claimMysteryReward())showMysteryEvents();else alert("The reward could not be added. Spend some credits or try again.");};
    $("info-content").querySelectorAll("[data-event-preview]").forEach(b=>b.onclick=()=>{
      if(state.mystery.active?.status==="active"||(state.mystery.active?.status==="completed"&&!state.mystery.active.claimed)){ $("info-content").querySelector(".event-current").textContent="Finish the current event and claim its reward before previewing another.";return; }
      const event=MysteryEvents.getEvent(b.dataset.eventPreview);
      state.mystery.active=MysteryEvents.start(event.id);saveMystery();showMysteryEvents();
    });
  }
  function showBonusLab() {
    const modules=[["free-spins","Free Spins"],["multiplier","Multipliers"],["cascade","Cascades"],["hold-win","Hold & Win"],["pick","Pick Bonus"],["wheel","Prize Wheel"],["collection","Collections"]];
    info("Bonus Lab",'<p>Run bonus systems independently. These previews do not change your wallet.</p><div class="bonus-buttons">'+modules.map(x=>'<button data-bonus="'+x[0]+'">'+x[1]+'</button>').join("")+'</div><section class="bonus-output" id="bonus-output">Choose a module to preview its result.</section>');
    $("info-content").querySelectorAll("[data-bonus]").forEach(b=>b.onclick=()=>{
      try { const result=BonusLab.run(b.dataset.bonus,Engine,Roulette);$("bonus-output").textContent=result.title+"\\n"+result.summary+"\\n"+JSON.stringify(result.detail,null,2); }
      catch(error){$("bonus-output").textContent="Preview unavailable: "+error.message;}
    });
  }
  function openBackroom() {
    if(!DEBUG_BUILD){info("Backroom unavailable","Developer controls are disabled in release builds.");return;}
    const pin=localStorage.getItem("lv.backroom.pin");
    if(pin && prompt("Enter your optional Backroom PIN")!==pin) return;
    showBackroom();
  }
  function showBackroom() {
    const log=state.debug.log.slice(0,12).map(e=>"<p><strong>"+escapeHTML(e.action)+"</strong><small>"+escapeHTML(new Date(e.at).toLocaleString())+"</small><br>"+escapeHTML(JSON.stringify(e.details))+"</p>").join("");
    info("The Backroom",'<p><strong>DEVELOPER MODE</strong> · Local simulation controls. Forced results are labelled.</p><p>Balance: <strong>'+money(state.balance)+'</strong></p><div class="debug-control"><label for="debug-amount">Credit adjustment (£)</label><input id="debug-amount" type="number" step="0.01" value="100"><button id="debug-adjust">Apply</button></div><div class="debug-control"><label for="debug-exact">Set exact balance (£)</label><input id="debug-exact" type="number" min="0" step="0.01" value="'+state.balance.toFixed(2)+'"><button id="debug-set">Set balance</button></div><h3>Next slot result</h3><div class="bonus-buttons"><button data-force-slot="win">Force next win</button><button data-force-slot="lose">Force next loss</button></div><h3>Next roulette result</h3><div class="debug-control"><label for="debug-number">Number (0–36)</label><input id="debug-number" type="number" min="0" max="36" value="7"><button id="debug-roulette">Force number</button></div><h3>Animation controls</h3><div class="debug-control"><label for="debug-speed">Interface animation speed</label><select id="debug-speed"><option value="0.5">0.5× slow</option><option value="1">1× normal</option><option value="2">2× fast</option></select><button id="debug-speed-apply">Apply</button></div><label class="debug-motion-toggle"><input id="debug-reduce-motion" type="checkbox"> Reduce / disable interface motion</label><h3>Backroom PIN</h3><div class="bonus-buttons"><button id="debug-pin-set">Set / change PIN</button><button id="debug-pin-clear">Remove PIN</button></div><button id="debug-reset" class="debug-reset">Reset queued overrides and motion settings</button><h3>Recent debug actions</h3><div class="debug-log">'+(log||"<p>No debug actions recorded.</p>")+'</div>');
    $("debug-speed").value=String(state.debug.animationSpeed);$("debug-reduce-motion").checked=state.debug.reduceMotion;
    $("debug-adjust").onclick=()=>{const p=Math.round(Number($("debug-amount").value)*100);if(!Number.isSafeInteger(p)||!applyCreditDelta(p)){alert("Invalid adjustment or balance limit reached.");return;}logDebug("Wallet adjustment",{deltaPence:p});showBackroom();};
    $("debug-set").onclick=()=>{const target=Math.round(Number($("debug-exact").value)*100);if(!DebugTools.validateBalance(target)){alert("Enter a valid balance.");return;}if(!applyCreditDelta(target-Math.round(state.balance*100))){alert("Wallet update failed.");return;}logDebug("Exact wallet balance set",{balancePence:target});showBackroom();};
    $("info-content").querySelectorAll("[data-force-slot]").forEach(b=>b.onclick=()=>{state.debug.nextSlot=b.dataset.forceSlot;saveDebug();logDebug("Next slot override queued",{result:b.dataset.forceSlot});showBackroom();});
    $("debug-roulette").onclick=()=>{const n=Number($("debug-number").value);if(!Number.isInteger(n)||n<0||n>36){alert("Choose a number from 0 to 36.");return;}state.debug.nextRoulette=n;saveDebug();logDebug("Next roulette override queued",{number:n});showBackroom();};
    $("debug-speed-apply").onclick=()=>{state.debug.animationSpeed=Number($("debug-speed").value);saveDebug();applyDebugMotion();logDebug("Animation speed changed",{speed:state.debug.animationSpeed});showBackroom();};
    $("debug-reduce-motion").onchange=e=>{state.debug.reduceMotion=e.target.checked;saveDebug();applyDebugMotion();logDebug("Reduced motion changed",{enabled:state.debug.reduceMotion});showBackroom();};
    $("debug-reset").onclick=()=>{state.debug.nextSlot=null;state.debug.nextRoulette=null;state.debug.animationSpeed=1;state.debug.reduceMotion=false;saveDebug();applyDebugMotion();logDebug("Debug overrides reset");showBackroom();};
    $("debug-pin-set").onclick=()=>{const value=prompt("Set a 4–8 digit local PIN");if(value===null)return;if(!/^\d{4,8}$/.test(value)){alert("PIN must contain 4–8 digits.");return;}localStorage.setItem("lv.backroom.pin",value);logDebug("Backroom PIN changed");showBackroom();};
    $("debug-pin-clear").onclick=()=>{localStorage.removeItem("lv.backroom.pin");logDebug("Backroom PIN removed");showBackroom();};
  }
  let logoTapCount=0,logoTapTimer=null;
  document.querySelector(".brand-mark").addEventListener("click",()=>{
    logoTapCount++;clearTimeout(logoTapTimer);
    if(logoTapCount>=7){logoTapCount=0;openBackroom();}
    else logoTapTimer=setTimeout(()=>logoTapCount=0,1800);
  });
  function applyPreferences() {
    if(Settings) Settings.apply(preferences,document);
    if(Audio) Audio.setEnabled(!!preferences.sound);
  }
  function showSettings() {
    const labels={sound:"Sound effects",haptics:"Win haptics",turboSpin:"Turbo spin",reduceMotion:"Reduce motion",highContrast:"High contrast",largeText:"Larger text",compactCards:"Compact game cards"};
    const help={sound:"Short optional interface tones",haptics:"Short vibration on winning rounds (device support required)",turboSpin:"Shorter reel cycle and quicker result",reduceMotion:"Disable non-essential movement",highContrast:"Increase text and control contrast",largeText:"Make labels easier to read",compactCards:"Fit more games on screen"};
    const rows=Object.keys(labels).map(key=>"<label class='setting-row'><span><strong>"+labels[key]+"</strong><small>"+help[key]+"</small></span><input type='checkbox' data-setting='"+key+"' "+(preferences[key]?"checked":"")+"></label>").join("");
    info("Settings","<p>Personalise the offline interface. Changes are saved on this device.</p><div class='settings-list'>"+rows+"</div><button class='secondary' id='settings-reset'>Reset preferences</button>");
    $("info-content").querySelectorAll("[data-setting]").forEach(input=>input.onchange=()=>{preferences[input.dataset.setting]=input.checked;Settings.save(preferences,localStorage);applyPreferences();if(input.dataset.setting==="sound"&&input.checked&&Audio)Audio.play("tap");});
    $("settings-reset").onclick=()=>{Object.assign(preferences,Settings.DEFAULTS);Settings.save(preferences,localStorage);applyPreferences();showSettings();};
  }
  function showRoulette() {
    const tables=RouletteTables.length?RouletteTables:[{name:"Grand Table",dealer:"Victoria",description:"European roulette",greeting:"Place your virtual bets."}];
    const activeTable=tables.find(t=>t.name===state.rouletteTable)||tables[0];
    if(state.roulettePrison.length)state.rouletteRule="en-prison";
    const red=new Set([1,3,5,7,9,12,14,16,18,19,21,23,25,27,30,32,34,36]);
    const wheelPockets=Roulette.WHEEL.map((n,i)=>"<span class='roulette-pocket "+Roulette.colour(n)+"' style='--pocket-angle:"+((i*360)/37)+"deg'>"+n+"</span>").join("");
    const numberButtons=Array.from({length:37},(_,n)=>'<button class="secondary" data-rnumber="'+n+'" style="min-width:32px;background:'+(n===0?"#26764a":red.has(n)?"#922f36":"#25252d")+'">'+n+'</button>').join("");
    const prisonNotice=state.roulettePrison.length?"<p class='notice'>"+state.roulettePrison.length+" En Prison stake(s) pending. Finish their settlement before changing table rules.</p>":"";
    info("Roulette Room",'<p>European single-zero roulette · Virtual credits only.</p><div class="roulette-stage" aria-label="Animated European roulette wheel"><div class="roulette-wheel" id="roulette-wheel">'+wheelPockets+'<span class="roulette-hub">LV</span></div><span class="roulette-ball" id="roulette-ball"></span></div><label for="roulette-table">TABLE</label><select id="roulette-table">'+tables.map(t=>'<option value="'+t.name+'" '+(t.name===state.rouletteTable?"selected":"")+'>'+t.name+'</option>').join("")+'</select><p id="roulette-dealer"><strong>'+activeTable.dealer+'</strong> · '+activeTable.description+'<br>'+activeTable.greeting+'</p><p>Choose a number or an outside bet. Bet size: <strong>'+money(state.bet)+'</strong>.</p><label for="roulette-rule">TABLE RULES</label><select id="roulette-rule" '+(state.roulettePrison.length?"disabled":"")+'><option value="standard">Standard European</option><option value="la-partage">French · La Partage</option><option value="en-prison">French · En Prison</option></select>'+prisonNotice+'<div class="balance-actions"><button data-rtype="red">Red</button><button data-rtype="black">Black</button><button data-rtype="odd">Odd</button><button data-rtype="even">Even</button><button data-rtype="low">1–18</button><button data-rtype="high">19–36</button></div><div class="roulette-number-grid" style="display:flex;flex-wrap:wrap;gap:5px;margin:12px 0">'+numberButtons+'</div><p id="roulette-selection">Selected: '+state.rouletteBet.type+' '+(state.rouletteBet.value??"")+'</p><button class="primary" id="roulette-spin">SPIN WHEEL</button><p id="roulette-result" aria-live="polite"></p>');
    $("roulette-rule").value=state.rouletteRule;
    $("roulette-rule").onchange=e=>{if(state.roulettePrison.length){e.target.value="en-prison";return;}state.rouletteRule=e.target.value;};
    $("roulette-table").onchange=e=>{
      state.rouletteTable=e.target.value;
      const selected=tables.find(t=>t.name===state.rouletteTable);
      $("roulette-dealer").innerHTML="<strong>"+selected.dealer+"</strong> · "+selected.description+"<br>"+selected.greeting;
    };
    $("info-content").querySelectorAll("[data-rtype]").forEach(b=>b.onclick=()=>{state.rouletteBet={type:b.dataset.rtype,value:null};$("roulette-selection").textContent="Selected: "+b.dataset.rtype;});
    $("info-content").querySelectorAll("[data-rnumber]").forEach(b=>b.onclick=()=>{state.rouletteBet={type:"straight",value:Number(b.dataset.rnumber)};$("roulette-selection").textContent="Selected: straight-up "+b.dataset.rnumber;});
    $("roulette-spin").onclick=playRoulette;
  }
  function playRoulette() {
    const rouletteButton=$("roulette-spin");
    if(!rouletteButton||rouletteButton.disabled)return;
    if(!Roulette){$("roulette-result").textContent="Roulette engine failed to load.";return;}
    const betPence=Math.round(state.bet*100);
    if(!Number.isSafeInteger(betPence)||betPence<=0||betPence>10_000_000){$("roulette-result").textContent="Choose a valid virtual bet.";return;}
    if(state.balance<state.bet){$("roulette-result").textContent="Not enough virtual credits.";return;}
    const bet={...state.rouletteBet,amountPence:betPence};
    if(!Roulette.validBet(bet)){$("roulette-result").textContent="Choose a valid bet.";return;}
    rouletteButton.disabled=true;rouletteButton.textContent="WHEEL SPINNING…";
    const unlock=()=>{rouletteButton.disabled=false;rouletteButton.textContent="SPIN WHEEL";};
    try {
      let number,forcedRoulette=false;
      if(DEBUG_BUILD&&Number.isInteger(state.debug.nextRoulette)){
        number=state.debug.nextRoulette;state.debug.nextRoulette=null;saveDebug();
        logDebug("Forced roulette result",{number});forcedRoulette=true;
      } else number=Roulette.spin();
      const rule=state.roulettePrison.length?"en-prison":state.rouletteRule;
      const settlement=rule==="en-prison"
        ?Roulette.settleWithPrison(number,[bet],state.roulettePrison)
        :{results:Roulette.settle(number,[bet],{rule}),imprisoned:[],totalPayoutPence:0};
      const payoutPence=rule==="en-prison"?settlement.totalPayoutPence:settlement.results.reduce((sum,item)=>sum+item.payoutPence,0);
      if(!Number.isSafeInteger(payoutPence)||payoutPence<0)throw new RangeError("Invalid roulette payout");
      const payout=payoutPence/100;
      const balanceBefore=state.balance;
      if(NativeWallet){
        if(!NativeWallet.commitSpin(betPence,payoutPence,"olympus-wheel")){
          state.balance=NativeWallet.getBalancePence()/100;renderBalance();
          $("roulette-result").textContent="The wallet could not commit this round. No credits were changed.";
          unlock();return;
        }
        state.balance=NativeWallet.getBalancePence()/100;
      } else {
        const next=Math.round((state.balance-state.bet+payout)*100);
        if(!DebugTools.validateBalance(next))throw new RangeError("Wallet limit reached");
        state.balance=next/100;
      }
      try { localStorage.setItem("lv.roulette-prison",JSON.stringify(settlement.imprisoned)); }
      catch(error) {
        let rolledBack=false;
        if(NativeWallet)rolledBack=NativeWallet.adjustDemoCredits(betPence-payoutPence);
        else {state.balance=balanceBefore;rolledBack=true;save();}
        if(NativeWallet)state.balance=NativeWallet.getBalancePence()/100;
        $("roulette-result").textContent=rolledBack?"Could not save En Prison state; the wallet adjustment was reversed.":"Could not save En Prison state and wallet rollback failed. Do not spin again until the balance is checked.";
        unlock();return;
      }
      state.roulettePrison=settlement.imprisoned;
      state.history.unshift({game:"Roulette — "+state.rouletteTable,bet:state.bet,win:payout,time:new Date().toISOString()});state.history=state.history.slice(0,100);
      const wheel=$("roulette-wheel"),ball=$("roulette-ball"),pocketIndex=Roulette.WHEEL.indexOf(number);
      const reduced=preferences.reduceMotion||state.debug.reduceMotion||(window.matchMedia&&window.matchMedia("(prefers-reduced-motion: reduce)").matches);
      if(wheel&&!reduced){
        wheel.style.setProperty("--wheel-stop",(1800-pocketIndex*360/37)+"deg");
        wheel.classList.remove("is-spinning");void wheel.offsetWidth;wheel.classList.add("is-spinning");
        if(ball){ball.classList.remove("is-spinning");void ball.offsetWidth;ball.classList.add("is-spinning");}
      }
      const reveal=()=>{
        $("roulette-result").classList.add("roulette-result-reveal");
        $("roulette-result").textContent=(forcedRoulette?"DEBUG OVERRIDE · ":"")+"The ball landed on "+number+" ("+Roulette.colour(number)+"). "+(payout>0?"You returned "+money(payout)+".":"No return this round.")+(state.roulettePrison.length?" An even-money stake is En Prison.":"");
        unlock();
      };
      try {
        if(Progression)Progression.recordRound("olympus-wheel",state.bet,payout,localStorage);
        save();
        processMysteryRound("roulette",payoutPence>0);
        if(Audio)Audio.play(payout>0?"win":"spin");
      } catch(error) {
        $("roulette-result").textContent="Round settled, but some records could not be saved: "+error.message;
      }
      setTimeout(reveal,reduced?0:2300);
    } catch(error) {
      $("roulette-result").textContent="Roulette round could not be settled: "+error.message;
      unlock();
    }
  }
  $("play-featured").onclick = () => openGame(GAMES[0]);
  $("close-game").onclick = () => {stopAutoSpin();$("game-dialog").close();};
  $("close-info").onclick = () => $("info-dialog").close();
  $("spin").onclick = spin;
  $("auto-spin").onclick = () => {if(autoSpinsRemaining>0){stopAutoSpin("Auto-spin stopped.");return;}autoSpinsRemaining=autoSpinBatch;$("auto-spin").textContent="AUTO · "+autoSpinsRemaining;$("auto-spin").classList.add("is-active");spin();};
  $("auto-count").onchange = e => {autoSpinBatch=Number(e.target.value)||10;};
  $("bet-preset").querySelectorAll("[data-bet]").forEach(b=>b.onclick=()=>{state.bet=Number(b.dataset.bet);updateBet();});
  $("bet-down").onclick = () => { state.bet=Math.max(.1,Math.round((state.bet-.5)*100)/100);updateBet(); };
  $("bet-up").onclick = () => { state.bet=Math.min(100,Math.round((state.bet+.5)*100)/100);updateBet(); };
  $("game-dialog").addEventListener("close",()=>stopAutoSpin());
  document.addEventListener("visibilitychange",()=>{if(document.hidden)stopAutoSpin("Auto-spin paused when Lucky Vault is in the background.");});
  document.querySelectorAll("[data-panel]").forEach(b=>b.addEventListener("click",()=>({vault:showVault,records:showRecords,settings:showSettings,mystery:showMysteryEvents,bonus:showBonusLab,daily:showDailyReward}[b.dataset.panel]||showSettings)()));
  document.querySelectorAll("[data-nav]").forEach(b=>b.addEventListener("click",()=>{
    document.querySelectorAll("[data-nav]").forEach(x=>x.classList.toggle("active",x===b));
    if(b.dataset.nav==="vault")showVault();
    else if(b.dataset.nav==="slots")$("game-grid").scrollIntoView({behavior:"smooth"});
    else if(b.dataset.nav==="roulette")showRoulette();
    else window.scrollTo({top:0,behavior:"smooth"});
  }));
  applyPreferences();
  renderBalance();renderGames();updateBet();
})();