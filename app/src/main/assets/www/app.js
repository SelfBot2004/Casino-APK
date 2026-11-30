(() => {
  "use strict";
  const GAMES = window.LuckyVaultCatalog || [];
  const Engine = window.LuckyVaultEngine;
  const Roulette = window.LuckyVaultRoulette;
  const NativeWallet = window.LuckyVaultWallet;
  const RouletteTables = window.LuckyVaultRouletteTables || [];
  const DEFAULT_BALANCE = 1000;
  const readNumber = (key, fallback) => {
    const raw = localStorage.getItem(key);
    if (raw === null) return fallback;
    const value = Number(raw);
    return Number.isFinite(value) && value >= 0 ? value : fallback;
  };
  const readHistory = () => {
    try { const value = JSON.parse(localStorage.getItem("lv.history") || "[]"); return Array.isArray(value) ? value : []; }
    catch (_) { return []; }
  };
  const state = {
    balance: NativeWallet ? NativeWallet.getBalancePence() / 100 : readNumber("lv.balance", DEFAULT_BALANCE),
    bet: 1,
    history: readHistory(),
    activeGame: GAMES[0],
    rouletteTable: RouletteTables[0]?.name || "Grand Table",
    rouletteBet: {type:"straight",value:7}
  };
  const $ = id => document.getElementById(id);
  const money = n => "£" + Number(n).toFixed(2);
  function save() {
    localStorage.setItem("lv.balance", String(state.balance));
    localStorage.setItem("lv.history", JSON.stringify(state.history.slice(0,100)));
    renderBalance();
  }
  function renderBalance() { $("balance").textContent = money(state.balance); }
  function renderGames() {
    $("game-grid").innerHTML = GAMES.map(g => `<button class="game-card" data-game="${g.id}"><span class="game-tag">${g.tag}</span><span class="game-icon">${g.icon}</span><strong>${g.name}</strong><small>${g.desc}</small></button>`).join("");
    $("game-grid").querySelectorAll("[data-game]").forEach(b => b.addEventListener("click", () => openGame(GAMES.find(g => g.id === b.dataset.game))));
    const count = document.querySelector(".count");
    if (count) count.textContent = String(GAMES.length).padStart(2,"0") + " / 30 GAMES IN CATALOGUE";
  }
  function openGame(game) {
    if (!game) return;
    if (game.id === "olympus-wheel") { showRoulette(); return; }
    state.activeGame = game;
    $("game-title").textContent = game.name;
    $("game-message").textContent = "Set your virtual bet, then spin. Game features are being added in development.";
    $("game-dialog").showModal();
  }
  function updateBet() { $("bet-value").textContent = money(state.bet); }
  const symbols = ["A","K","Q","J","10","WILD"];
  const symbolArt = {A:"💎",K:"👑",Q:"🏆",J:"⭐","10":"🍀",WILD:"🌟"};
  const paytable = {A:{2:2,3:8},K:{2:2,3:7},Q:{2:1.5,3:6},J:{2:1.5,3:5},"10":{2:1,3:4}};
  function spin() {
    if (state.balance < state.bet) { $("game-message").textContent = "Not enough virtual credits. Visit The Vault."; return; }
    if (!Engine) { $("game-message").textContent = "Game engine failed to load."; return; }
    const result = Engine.spin({
      rows:1, columns:3, symbols,
      paylines:[[[0,0],[1,0],[2,0]]],
      paytable, wildSymbol:"WILD"
    }, Math.round(state.bet * 100));
    const win = result.payoutPence / 100;
    if (NativeWallet) {
      if (!NativeWallet.commitSpin(Math.round(state.bet * 100), result.payoutPence, state.activeGame.id)) {
        state.balance = NativeWallet.getBalancePence() / 100;
        renderBalance();
        $("game-message").textContent = "The wallet could not commit this spin. No credits were changed.";
        return;
      }
      state.balance = NativeWallet.getBalancePence() / 100;
    } else {
      state.balance = Math.round((state.balance - state.bet + win) * 100) / 100;
    }
    $("reels").innerHTML = result.grid[0].map(s => `<div>${symbolArt[s] || "★"}</div>`).join("");
    $("game-message").textContent = win ? `You won ${money(win)} in virtual credits.` : "No win this time. Try another spin.";
    state.history.unshift({game:state.activeGame.name,bet:state.bet,win,time:new Date().toISOString()});
    save();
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
      if (NativeWallet) { if (!NativeWallet.adjustDemoCredits(delta)) return; state.balance = NativeWallet.getBalancePence() / 100; }
      else state.balance = Math.round((state.balance + delta / 100) * 100) / 100;
      save(); showVault();
    });
    $("info-content").querySelector("[data-reset]").onclick = () => {
      if (NativeWallet) { NativeWallet.resetDemoCredits(); state.balance = NativeWallet.getBalancePence() / 100; }
      else state.balance = DEFAULT_BALANCE;
      save(); showVault();
    };
  }
  function showRecords() {
    const rows = state.history.slice(0,20).map(h => `<p><strong>${h.game}</strong><br>Bet ${money(h.bet)} · Return ${money(h.win)}</p>`).join("");
    info("Game Records", rows || "No spins recorded yet. Your recent results will appear here.");
  }
  function showSettings() {
    info("Settings", "Lucky Vault is designed to run offline. Sound, graphics, accessibility and performance controls will be added in later development phases.");
  }
  function showRoulette() {
    const tables = RouletteTables.length ? RouletteTables : [{name:"Grand Table",dealer:"Victoria",description:"European roulette",greeting:"Place your virtual bets."}];
    const activeTable = tables.find(t=>t.name===state.rouletteTable) || tables[0];
    const red = new Set([1,3,5,7,9,12,14,16,18,19,21,23,25,27,30,32,34,36]);
    const numberButtons = Array.from({length:37},(_,n)=>`<button class="secondary" data-rnumber="${n}" style="min-width:32px;background:${n===0?"#26764a":red.has(n)?"#922f36":"#25252d"}">${n}</button>`).join("");
    info("Roulette Room", `<p>European single-zero roulette · Virtual credits only.</p><label for="roulette-table">TABLE</label><select id="roulette-table">${tables.map(t=>`<option value="${t.name}" ${t.name===state.rouletteTable?"selected":""}>${t.name}</option>`).join("")}</select><p id="roulette-dealer"><strong>${activeTable.dealer}</strong> · ${activeTable.description}<br>${activeTable.greeting}</p><p>Choose a number or an outside bet. Bet size: <strong>${money(state.bet)}</strong>.</p><div class="balance-actions"><button data-rtype="red">Red</button><button data-rtype="black">Black</button><button data-rtype="odd">Odd</button><button data-rtype="even">Even</button><button data-rtype="low">1–18</button><button data-rtype="high">19–36</button></div><div class="roulette-number-grid" style="display:flex;flex-wrap:wrap;gap:5px;margin:12px 0">${numberButtons}</div><p id="roulette-selection">Selected: ${state.rouletteBet.type} ${state.rouletteBet.value ?? ""}</p><button class="primary" id="roulette-spin">SPIN WHEEL</button><p id="roulette-result" aria-live="polite"></p>`);
    $("roulette-table").onchange = e => {
      state.rouletteTable = e.target.value;
      const selected = tables.find(t=>t.name===state.rouletteTable);
      $("roulette-dealer").innerHTML = `<strong>${selected.dealer}</strong> · ${selected.description}<br>${selected.greeting}`;
    };
    $("info-content").querySelectorAll("[data-rtype]").forEach(b=>b.onclick=()=>{state.rouletteBet={type:b.dataset.rtype,value:null};$("roulette-selection").textContent="Selected: "+b.dataset.rtype;});
    $("info-content").querySelectorAll("[data-rnumber]").forEach(b=>b.onclick=()=>{state.rouletteBet={type:"straight",value:Number(b.dataset.rnumber)};$("roulette-selection").textContent="Selected: straight-up "+b.dataset.rnumber;});
    $("roulette-spin").onclick = playRoulette;
  }
  function playRoulette() {
    if (!Roulette) { $("roulette-result").textContent="Roulette engine failed to load."; return; }
    if (state.balance < state.bet) { $("roulette-result").textContent="Not enough virtual credits."; return; }
    const bet = { ...state.rouletteBet, amountPence:Math.round(state.bet*100) };
    if (!Roulette.validBet(bet)) { $("roulette-result").textContent="Choose a valid bet."; return; }
    const number = Roulette.spin();
    const result = Roulette.settle(number,[bet])[0];
    const payout = result.payoutPence/100;
    if (NativeWallet) {
      if (!NativeWallet.commitSpin(Math.round(state.bet*100), result.payoutPence, "olympus-wheel")) {
        state.balance = NativeWallet.getBalancePence()/100;
        renderBalance();
        $("roulette-result").textContent = "The wallet could not commit this round. No credits were changed.";
        return;
      }
      state.balance = NativeWallet.getBalancePence()/100;
    } else {
      state.balance = Math.round((state.balance-state.bet+payout)*100)/100;
    }
    state.history.unshift({game:"Roulette — "+state.rouletteTable,bet:state.bet,win:payout,time:new Date().toISOString()});
    save();
    $("roulette-result").textContent = `The ball landed on ${number} (${Roulette.colour(number)}). ${result.win?"You returned "+money(payout)+".":"No return this round."}`;
  }
  $("play-featured").onclick = () => openGame(GAMES[0]);
  $("close-game").onclick = () => $("game-dialog").close();
  $("close-info").onclick = () => $("info-dialog").close();
  $("spin").onclick = spin;
  $("bet-down").onclick = () => { state.bet=Math.max(.1,Math.round((state.bet-.5)*100)/100);updateBet(); };
  $("bet-up").onclick = () => { state.bet=Math.min(100,Math.round((state.bet+.5)*100)/100);updateBet(); };
  document.querySelectorAll("[data-panel]").forEach(b=>b.addEventListener("click",()=>({vault:showVault,records:showRecords,settings:showSettings}[b.dataset.panel]||showSettings)()));
  document.querySelectorAll("[data-nav]").forEach(b=>b.addEventListener("click",()=>{
    document.querySelectorAll("[data-nav]").forEach(x=>x.classList.toggle("active",x===b));
    if(b.dataset.nav==="vault")showVault();
    else if(b.dataset.nav==="slots")$("game-grid").scrollIntoView({behavior:"smooth"});
    else if(b.dataset.nav==="roulette")showRoulette();
    else window.scrollTo({top:0,behavior:"smooth"});
  }));
  renderBalance();renderGames();updateBet();
})();