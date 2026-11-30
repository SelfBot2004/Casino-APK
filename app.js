(() => {
  "use strict";
  const GAMES = [
    {id:"golden-goal",name:"Golden Goal Jungle",tag:"JUNGLE FOOTBALL",icon:"⚽",desc:"Golden boots, trophy wilds and jungle goal bonuses."},
    {id:"bassline-bounty",name:"Bassline Bounty",tag:"DEEP-SEA ADVENTURE",icon:"🐟",desc:"Fishing wilds collect virtual prizes and trigger free spins."},
    {id:"olympus-storm",name:"Olympus Storm",tag:"TUMBLING MULTIPLIERS",icon:"⚡",desc:"A mythic 6×5 grid with cascading wins and storm multipliers."},
    {id:"olympus-wheel",name:"Olympus Wheel Show",tag:"ROULETTE HYBRID",icon:"◎",desc:"European roulette meets a mythology-themed bonus board."}
  ];
  const DEFAULT_BALANCE = 1000;
  const state = {
    balance: Number(localStorage.getItem("lv.balance")) || DEFAULT_BALANCE,
    bet: 1,
    history: JSON.parse(localStorage.getItem("lv.history") || "[]"),
    activeGame: GAMES[0]
  };
  const $ = id => document.getElementById(id);
  const money = n => "£" + n.toFixed(2);
  function save(){localStorage.setItem("lv.balance",String(state.balance));localStorage.setItem("lv.history",JSON.stringify(state.history.slice(0,30)));renderBalance();}
  function renderBalance(){$("balance").textContent=money(state.balance);}
  function renderGames(){
    $("game-grid").innerHTML=GAMES.map(g=>`<button class="game-card" data-game="${g.id}"><span class="game-tag">${g.tag}</span><span class="game-icon">${g.icon}</span><strong>${g.name}</strong><small>${g.desc}</small></button>`).join("");
    $("game-grid").querySelectorAll("[data-game]").forEach(b=>b.addEventListener("click",()=>openGame(GAMES.find(g=>g.id===b.dataset.game))));
  }
  function openGame(game){state.activeGame=game;$("game-title").textContent=game.name;$("game-message").textContent="Set your virtual bet, then spin.";$("game-dialog").showModal();}
  function updateBet(){$("bet-value").textContent=money(state.bet);}
  const symbols=["⚽","👑","🐒","💎","🏆","🍀","⭐"];
  function spin(){
    if(state.balance<state.bet){$("game-message").textContent="Not enough virtual credits. Add credits in The Vault.";return;}
    state.balance=Math.round((state.balance-state.bet)*100)/100;
    const reels=Array.from({length:3},()=>symbols[Math.floor(Math.random()*symbols.length)]);
    $("reels").innerHTML=reels.map(s=>`<div>${s}</div>`).join("");
    const counts=reels.reduce((m,s)=>(m[s]=(m[s]||0)+1,m),{});
    const match=Object.values(counts).some(n=>n>=2);
    const win=match?Math.round(state.bet*(Object.values(counts).some(n=>n===3)?8:2)*100)/100:0;
    state.balance=Math.round((state.balance+win)*100)/100;
    const result=win? `You won ${money(win)} in virtual credits.` : "No win this time. Try another spin.";
    $("game-message").textContent=result;
    state.history.unshift({game:state.activeGame.name,bet:state.bet,win,time:new Date().toISOString()});
    save();
  }
  function info(title,html){$("info-title").textContent=title;$("info-content").innerHTML=html;$("info-dialog").showModal();}
  function showVault(){info("The Vault",`<p>Virtual-credit balance: <strong>${money(state.balance)}</strong></p><p>Credits are simulated and have no cash value.</p><div class="balance-actions"><button data-add="10">Add £10</button><button data-add="100">Add £100</button><button data-add="1000">Add £1,000</button><button data-reset="1">Reset balance</button></div>`);$("info-content").querySelectorAll("[data-add]").forEach(b=>b.onclick=()=>{state.balance=Math.round((state.balance+Number(b.dataset.add))*100)/100;save();showVault();});$("info-content").querySelector("[data-reset]").onclick=()=>{state.balance=DEFAULT_BALANCE;save();showVault();};}
  function showRecords(){const rows=state.history.slice(0,12).map(h=>`<p><strong>${h.game}</strong><br>Bet ${money(h.bet)} · Return ${money(h.win)}</p>`).join("");info("Game Records",rows||"No spins recorded yet. Your recent results will appear here.");}
  function showSettings(){info("Settings","This prototype stores its balance and recent results on this device only. Sound and graphics controls will be added with the Android shell.");}
  $("play-featured").onclick=()=>openGame(GAMES[0]);
  $("close-game").onclick=()=>$("game-dialog").close();
  $("close-info").onclick=()=>$("info-dialog").close();
  $("spin").onclick=spin;
  $("bet-down").onclick=()=>{state.bet=Math.max(.1,Math.round((state.bet-.5)*100)/100);updateBet();};
  $("bet-up").onclick=()=>{state.bet=Math.min(100,Math.round((state.bet+.5)*100)/100);updateBet();};
  document.querySelectorAll("[data-panel]").forEach(b=>b.addEventListener("click",()=>({vault:showVault,records:showRecords,settings:showSettings}[b.dataset.panel]||showSettings)()));
  document.querySelectorAll("[data-nav]").forEach(b=>b.addEventListener("click",()=>{document.querySelectorAll("[data-nav]").forEach(x=>x.classList.toggle("active",x===b));if(b.dataset.nav==="vault")showVault();else if(b.dataset.nav==="slots")$("game-grid").scrollIntoView({behavior:"smooth"});else if(b.dataset.nav==="roulette")info("Roulette Room","The European single-zero roulette table is planned for the next development phase.");else window.scrollTo({top:0,behavior:"smooth"});}));
  renderBalance();renderGames();updateBet();
})();