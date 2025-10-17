;(function(){
  const STORAGE_KEY = 'vanilla_cookie_clicker_v1';

  const BUILDINGS = {
    cursor: { key: 'cursor', name: 'Cursor', baseCost: 15, cps: 0.1, emoji: '🖱️' },
    grandma: { key: 'grandma', name: 'Grandma', baseCost: 100, cps: 1, emoji: '👵' }
  };

  const UPGRADES = {
    click_1: {
      key: 'click_1',
      name: 'Reinforced Index Finger',
      description: 'Double cookies per tap',
      cost: 100,
      requirement: (state)=> state.totalCookies >= 50,
      apply: (state)=> { state.clickPowerMultiplier *= 2; }
    },
    grandma_1: {
      key: 'grandma_1',
      name: 'Forwards from Grandma',
      description: 'Grandmas are twice as efficient',
      cost: 1000,
      requirement: (state)=> state.buildings.grandma > 0,
      apply: (state)=> { state.buildingMultipliers.grandma *= 2; }
    }
  };

  const DEFAULT_STATE = {
    cookies: 0,
    totalCookies: 0,
    buildings: { cursor: 0, grandma: 0 },
    buildingMultipliers: { cursor: 1, grandma: 1 },
    clickPowerBase: 1,
    clickPowerMultiplier: 1,
    upgradesPurchased: {},
    lastSaveMs: Date.now()
  };

  function formatNumber(value){
    if(value >= 1e12) return (value/1e12).toFixed(2)+'T';
    if(value >= 1e9) return (value/1e9).toFixed(2)+'B';
    if(value >= 1e6) return (value/1e6).toFixed(2)+'M';
    if(value >= 1e3) return (value/1e3).toFixed(2)+'K';
    return Math.floor(value).toString();
  }

  function loadState(){
    try{
      const raw = localStorage.getItem(STORAGE_KEY);
      if(!raw){
        return structuredClone(DEFAULT_STATE);
      }
      const data = JSON.parse(raw);
      const state = Object.assign(structuredClone(DEFAULT_STATE), data);
      // Ensure shape safety if keys were missing
      for(const k in DEFAULT_STATE.buildings){ if(!(k in state.buildings)) state.buildings[k] = 0; }
      for(const k in DEFAULT_STATE.buildingMultipliers){ if(!(k in state.buildingMultipliers)) state.buildingMultipliers[k] = 1; }
      if(!state.upgradesPurchased) state.upgradesPurchased = {};
      if(!state.clickPowerBase) state.clickPowerBase = 1;
      if(!state.clickPowerMultiplier) state.clickPowerMultiplier = 1;
      return state;
    }catch(e){
      console.error('Failed to load state', e);
      return structuredClone(DEFAULT_STATE);
    }
  }

  function saveState(state){
    try{
      state.lastSaveMs = Date.now();
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    }catch(e){ console.warn('Save failed', e); }
  }

  function resetState(){
    const fresh = structuredClone(DEFAULT_STATE);
    saveState(fresh);
    return fresh;
  }

  const SAVE_THROTTLE_MS = 2500;
  let lastSavedAt = 0;
  function maybeSave(state){
    const now = Date.now();
    if(now - lastSavedAt > SAVE_THROTTLE_MS){
      saveState(state);
      lastSavedAt = now;
    }
  }

  function buildingCost(type, countOwned){
    const def = BUILDINGS[type];
    return Math.ceil(def.baseCost * Math.pow(1.15, countOwned));
  }

  function totalCps(state){
    let cps = 0;
    for(const key in BUILDINGS){
      const qty = state.buildings[key] || 0;
      const def = BUILDINGS[key];
      const mult = state.buildingMultipliers[key] || 1;
      cps += qty * def.cps * mult;
    }
    return cps;
  }

  function clickPower(state){
    return state.clickPowerBase * state.clickPowerMultiplier;
  }

  function addCookies(state, amount){
    state.cookies += amount;
    state.totalCookies += amount;
  }

  function canAfford(state, price){
    return state.cookies >= price;
  }

  function buyBuilding(state, type){
    const price = buildingCost(type, state.buildings[type]);
    if(!canAfford(state, price)) return false;
    state.cookies -= price;
    state.buildings[type] += 1;
    return true;
  }

  function availableUpgrades(state){
    const list = [];
    for(const key in UPGRADES){
      if(state.upgradesPurchased[key]) continue;
      const up = UPGRADES[key];
      if(up.requirement(state)) list.push(up);
    }
    return list;
  }

  function buyUpgrade(state, key){
    const up = UPGRADES[key];
    if(!up) return false;
    if(state.upgradesPurchased[key]) return false;
    if(!canAfford(state, up.cost)) return false;
    state.cookies -= up.cost;
    up.apply(state);
    state.upgradesPurchased[key] = true;
    return true;
  }

  function timeTravelWithOfflineEarnings(state){
    const now = Date.now();
    const elapsed = Math.max(0, now - (state.lastSaveMs || now));
    const capped = Math.min(elapsed, 8*60*60*1000); // cap at 8 hours
    const cps = totalCps(state);
    const earned = (cps * capped) / 1000;
    if(earned > 0){ addCookies(state, earned); }
    state.lastSaveMs = now;
  }

  window.SharedGame = {
    BUILDINGS,
    UPGRADES,
    DEFAULT_STATE,
    loadState,
    saveState,
    resetState,
    maybeSave,
    buildingCost,
    totalCps,
    clickPower,
    addCookies,
    canAfford,
    buyBuilding,
    buyUpgrade,
    availableUpgrades,
    timeTravelWithOfflineEarnings,
    formatNumber
  };
})();


