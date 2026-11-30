(function(root) {
  "use strict";
  const MAX_BALANCE_PENCE=99_999_999_999;
  function validateBalance(value) {
    return Number.isSafeInteger(value) && value>=0 && value<=MAX_BALANCE_PENCE;
  }
  function appendLog(log,entry) {
    const next=Array.isArray(log)?log.slice():[];
    next.unshift({...entry,at:entry.at||new Date().toISOString()});
    return next.slice(0,200);
  }
  function consume(queue) {
    return Array.isArray(queue)&&queue.length?{value:queue[0],remaining:queue.slice(1)}:{value:null,remaining:[]};
  }
  function slotOverride(type) {
    if(type==="win") return ["A","A","A"];
    if(type==="lose") return ["A","K","Q"];
    return null;
  }
  root.LuckyVaultDebugTools={MAX_BALANCE_PENCE,validateBalance,appendLog,consume,slotOverride};
  if(typeof module!=="undefined" && module.exports) module.exports=root.LuckyVaultDebugTools;
})(typeof window!=="undefined"?window:globalThis);
