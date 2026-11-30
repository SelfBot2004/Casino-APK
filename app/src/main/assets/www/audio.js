(function(root) {
  "use strict";
  let enabled=false, context=null;
  function setEnabled(value){enabled=!!value;return enabled;}
  function play(kind="tap") {
    if(!enabled) return false;
    try {
      const Audio= root.AudioContext||root.webkitAudioContext;
      if(!Audio) return false;
      context=context||new Audio();
      if(context.state==="suspended") context.resume();
      const oscillator=context.createOscillator(), gain=context.createGain();
      const tones={tap:520,win:740,spin:390};
      oscillator.type="sine";oscillator.frequency.value=tones[kind]||520;
      gain.gain.setValueAtTime(0.035,context.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001,context.currentTime+0.09);
      oscillator.connect(gain);gain.connect(context.destination);
      oscillator.start();oscillator.stop(context.currentTime+0.1);
      return true;
    } catch (_) { return false; }
  }
  root.LuckyVaultAudio={setEnabled,play};
  if(typeof module!=="undefined"&&module.exports) module.exports=root.LuckyVaultAudio;
})(typeof window!=="undefined"?window:globalThis);
