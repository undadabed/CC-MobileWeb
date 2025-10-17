;(function(){
  const $ = (sel)=> document.querySelector(sel);
  const cookieCountEl = $('#cookieCount');
  const cpsEl = $('#cps');
  const bigCookieBtn = $('#bigCookie');
  const resetBtn = $('#resetBtn');

  let state = SharedGame.loadState();
  SharedGame.timeTravelWithOfflineEarnings(state);

  function render(){
    cookieCountEl.textContent = SharedGame.formatNumber(state.cookies);
    cpsEl.textContent = (SharedGame.totalCps(state)).toFixed(1);
  }

  function handleTap(){
    const amount = SharedGame.clickPower(state);
    SharedGame.addCookies(state, amount);
    // Tiny visual pulse
    bigCookieBtn.animate([{transform:'scale(1)'},{transform:'scale(0.97)'},{transform:'scale(1)'}], {duration:120});
  }

  // Prefer pointer events; fall back to click for older browsers
  bigCookieBtn.addEventListener('pointerdown', (e)=>{ e.preventDefault(); handleTap(); }, {passive:false});
  bigCookieBtn.addEventListener('click', (e)=>{ e.preventDefault(); handleTap(); });

  resetBtn.addEventListener('click', ()=>{
    if(confirm('Reset all progress?')){
      state = SharedGame.resetState();
      render();
    }
  });

  // Game loop with rAF
  let lastTs = performance.now();
  function loop(ts){
    const dt = Math.max(0, ts - lastTs);
    lastTs = ts;
    const cps = SharedGame.totalCps(state);
    if(cps > 0){
      const add = (cps * dt) / 1000;
      SharedGame.addCookies(state, add);
    }
    render();
    SharedGame.maybeSave(state);
    requestAnimationFrame(loop);
  }
  requestAnimationFrame(loop);

  // Persist on tab hide
  document.addEventListener('visibilitychange', ()=>{ if(document.hidden) SharedGame.saveState(state); });
  window.addEventListener('beforeunload', ()=> SharedGame.saveState(state));

  // Initial render
  render();
})();


