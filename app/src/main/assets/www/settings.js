(function(root) {
  "use strict";
  const KEY="lv.settings";
  const DEFAULTS=Object.freeze({sound:false,haptics:false,turboSpin:false,reduceMotion:false,highContrast:false,largeText:false,compactCards:false});
  function load(store) {
    try {
      const saved=JSON.parse(store.getItem(KEY)||"{}");
      const source=saved&&typeof saved==="object"&&!Array.isArray(saved)?saved:{};
      return Object.fromEntries(Object.keys(DEFAULTS).map(key=>[key,typeof source[key]==="boolean"?source[key]:DEFAULTS[key]]));
    } catch (_) { return {...DEFAULTS}; }
  }
  function save(settings,store) {
    const clean={};
    for(const key of Object.keys(DEFAULTS)) clean[key]=!!settings[key];
    store.setItem(KEY,JSON.stringify(clean));
    return clean;
  }
  function apply(settings,documentRef) {
    const rootEl=documentRef.documentElement, body=documentRef.body;
    body.classList.toggle("lv-high-contrast",!!settings.highContrast);
    body.classList.toggle("lv-large-text",!!settings.largeText);
    body.classList.toggle("lv-compact-cards",!!settings.compactCards);
    body.classList.toggle("lv-reduced-motion",!!settings.reduceMotion);
    return settings;
  }
  root.LuckyVaultSettings={DEFAULTS,load,save,apply};
  if(typeof module!=="undefined"&&module.exports) module.exports=root.LuckyVaultSettings;
})(typeof window!=="undefined"?window:globalThis);
