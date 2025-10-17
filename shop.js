;(function(){
  const $ = (sel)=> document.querySelector(sel);
  const buildingsEl = $('#buildings');
  const upgradesEl = $('#upgrades');
  const cookieCountEl = $('#cookieCount');
  const cpsEl = $('#cps');
  const resetBtn = $('#resetBtn');

  let state = SharedGame.loadState();
  SharedGame.timeTravelWithOfflineEarnings(state);

  function renderStats(){
    cookieCountEl.textContent = SharedGame.formatNumber(state.cookies);
    cpsEl.textContent = SharedGame.totalCps(state).toFixed(1);
  }

  function renderBuildings(){
    const fr = document.createDocumentFragment();
    buildingsEl.innerHTML = '';
    for(const key in SharedGame.BUILDINGS){
      const def = SharedGame.BUILDINGS[key];
      const owned = state.buildings[key] || 0;
      const price = SharedGame.buildingCost(key, owned);

      const item = document.createElement('div');
      item.className = 'item';
      const left = document.createElement('div');
      const h3 = document.createElement('h3');
      h3.textContent = `${def.emoji} ${def.name}`;
      const meta = document.createElement('div');
      meta.className = 'meta';
      meta.textContent = `Owned: ${owned} • +${def.cps} cps each`;
      left.appendChild(h3); left.appendChild(meta);

      const right = document.createElement('div');
      right.className = 'right';
      const priceEl = document.createElement('div');
      priceEl.className = 'meta';
      priceEl.textContent = SharedGame.formatNumber(price);
      const btn = document.createElement('button');
      btn.className = 'btn primary';
      btn.textContent = 'Buy';
      btn.dataset.key = key;
      btn.disabled = !SharedGame.canAfford(state, price);
      btn.addEventListener('click', ()=>{
        if(SharedGame.buyBuilding(state, key)){
          SharedGame.saveState(state);
          renderAll();
        }
      });
      right.appendChild(priceEl); right.appendChild(btn);

      item.appendChild(left); item.appendChild(right);
      fr.appendChild(item);
    }
    buildingsEl.appendChild(fr);
  }

  function renderUpgrades(){
    const fr = document.createDocumentFragment();
    upgradesEl.innerHTML = '';
    const list = SharedGame.availableUpgrades(state);
    if(list.length === 0){
      const empty = document.createElement('div');
      empty.className = 'meta';
      empty.textContent = 'No upgrades available yet';
      upgradesEl.appendChild(empty);
      return;
    }
    for(const up of list){
      const item = document.createElement('div');
      item.className = 'item';
      const left = document.createElement('div');
      const h3 = document.createElement('h3'); h3.textContent = up.name;
      const meta = document.createElement('div'); meta.className = 'meta'; meta.textContent = up.description;
      left.appendChild(h3); left.appendChild(meta);
      const right = document.createElement('div'); right.className = 'right';
      const priceEl = document.createElement('div'); priceEl.className = 'meta'; priceEl.textContent = SharedGame.formatNumber(up.cost);
      const btn = document.createElement('button'); btn.className = 'btn primary'; btn.textContent = 'Buy';
      btn.disabled = !SharedGame.canAfford(state, up.cost);
      btn.addEventListener('click', ()=>{
        if(SharedGame.buyUpgrade(state, up.key)){
          SharedGame.saveState(state);
          renderAll();
        }
      });
      right.appendChild(priceEl); right.appendChild(btn);
      item.appendChild(left); item.appendChild(right);
      fr.appendChild(item);
    }
    upgradesEl.appendChild(fr);
  }

  function renderAll(){
    renderStats();
    renderBuildings();
    renderUpgrades();
  }

  resetBtn.addEventListener('click', ()=>{
    if(confirm('Reset all progress?')){
      state = SharedGame.resetState();
      renderAll();
    }
  });

  // Refresh UI every animation frame for affordability state, but minimal work
  function loop(){
    renderStats();
    requestAnimationFrame(loop);
  }

  renderAll();
  requestAnimationFrame(loop);
})();


