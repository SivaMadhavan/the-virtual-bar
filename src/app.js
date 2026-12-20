/* THE VIRTUAL BAR — Clean 3-Step Static Experience with Automatic Pour Animation
 * Step 1: Select Drink (all 43 India-available drinks)
 * Step 2: Select Mixture (automatically pours every selected drink & mixer into the glass!)
 * Step 3: Select Side Dish (auto-ranked food pairings + complete bar table summary)
 */

import { beverageCategories, beverageProducts, countries, getBrand, getCountry } from './data/catalog.js';
import {
  ingredientCategories,
  ingredients,
  iceOptions,
  servingStyles,
  garnishOptions,
  glasswareOptions,
  quantityUnits,
  getIngredient,
  getIce,
  getServing,
  getGlass,
  getGarnish,
} from './data/ingredients.js';
import { foodCategories, foodItems, getFoodCategory, getFoodItem } from './data/food.js';
import { calculateDrinkMetrics, formatAbv, getStrengthLabel } from './engine/abv.js';
import { evaluateCompatibility, suggestCompatibleMixers } from './engine/compatibility.js';
import { getFoodPairingsForDrink } from './engine/pairing.js';
import { renderDrinkPreview, OVERPOUR_LIMIT_ML } from './components/glassPreview.js';
import { icon } from './components/icons.js';

const STORAGE_KEY = 'tvb_3step_autopour_v1';

// Ephemeral automatic pour animation state (no extra user step needed)
let pouringIngId = null;
let pourTimer = null;

function clearPourTimer() {
  if (pourTimer) {
    clearTimeout(pourTimer);
    pourTimer = null;
  }
}

function triggerAutoPour(ingredientId, durationMs = 820) {
  clearPourTimer();
  pouringIngId = ingredientId;
  paintPourOverlay();
  pourTimer = setTimeout(() => {
    pouringIngId = null;
    paintPourOverlay();
  }, durationMs);
}

function paintPourOverlay() {
  const layer = document.getElementById('auto-pour-layer');
  if (!layer) return;
  layer.innerHTML = renderAutoPourOverlay(pouringIngId);
  const pill = document.getElementById('stage-live-label');
  if (pill) {
    const ing = pouringIngId ? getIngredient(pouringIngId) : null;
    pill.textContent = ing ? `Pouring ${ing.name}…` : 'Live Preview';
    pill.style.color = ing ? 'var(--neon-core)' : 'var(--text-muted)';
  }
}

function renderAutoPourOverlay(ingId) {
  const ing = ingId ? getIngredient(ingId) : null;
  const show = Boolean(ing);
  if (!show) return '';

  const color = ing.color || '#38BDF8';
  const glass = getGlass(state.glassId);
  const metrics = calculateDrinkMetrics(state.items, state.iceId, state.servingId);
  const ratio = Math.max(0.18, Math.min(0.8, metrics.baseVolumeMl / (glass.capacityMl * 0.85)));
  const surfaceY = 276 - ratio * 145;

  return `
    <svg class="pour-stream-svg" viewBox="0 0 360 320" aria-hidden="true">
      <defs>
        <filter id="auto-pour-glow" x="-40%" y="-40%" width="180%" height="180%">
          <feGaussianBlur stdDeviation="3.2" result="blur"/>
          <feMerge>
            <feMergeNode in="blur"/>
            <feMergeNode in="SourceGraphic"/>
          </feMerge>
        </filter>
      </defs>
      <g class="pour-bottle-svg" style="opacity:1;transform:translate(166px, 22px) rotate(-118deg);">
        <rect x="44" y="34" width="60" height="90" rx="13" fill="rgba(16, 26, 43, 0.92)" stroke="#7DD3FC" stroke-width="2" filter="url(#auto-pour-glow)"/>
        <rect x="52" y="62" width="44" height="54" rx="8" fill="${escapeHtml(color)}" opacity="0.85"/>
        <rect x="65" y="8" width="18" height="28" rx="5" fill="rgba(16, 26, 43, 0.92)" stroke="#7DD3FC" stroke-width="1.8"/>
        <line x1="64" y1="8" x2="84" y2="8" stroke="#38BDF8" stroke-width="3" stroke-linecap="round"/>
      </g>
      <path d="M180 56 Q178 122 180 ${surfaceY.toFixed(0)}" fill="none" stroke="${escapeHtml(color)}" stroke-width="7" stroke-linecap="round" opacity="0.92" filter="url(#auto-pour-glow)"/>
      <path class="pour-stream-line" d="M180 56 Q178 122 180 ${surfaceY.toFixed(0)}" fill="none" stroke="rgba(255,255,255,0.68)" stroke-width="2.2" stroke-linecap="round"/>
      <ellipse class="pour-ripple" cx="180" cy="${surfaceY.toFixed(0)}" rx="24" ry="4.5" fill="none" stroke="${escapeHtml(color)}" stroke-width="2"/>
      <ellipse class="pour-ripple" style="animation-delay:0.22s;" cx="180" cy="${surfaceY.toFixed(0)}" rx="16" ry="3" fill="none" stroke="#7DD3FC" stroke-width="1.4"/>
    </svg>
  `;
}

function makeUid() {
  return `m-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`;
}

function escapeHtml(str) {
  return String(str ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function defaultState() {
  const firstDrink = beverageProducts[0];
  return {
    step: 1,
    drinkQuery: '',
    drinkCat: 'all',
    drinkCountry: 'all',
    selectedDrinkId: null,
    mixTab: 'mixers',
    mixQuery: '',
    mixCat: 'all',
    items: [],
    glassId: firstDrink.defaultGlass || 'whisky',
    iceId: 'large-cube',
    servingId: 'rocks',
    garnishes: [],
    foodQuery: '',
    foodCat: 'all',
    selectedFoodIds: [],
  };
}

function loadState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return defaultState();
    const parsed = JSON.parse(raw);
    const step = Math.max(1, Math.min(3, Number(parsed.step) || 1));
    return { ...defaultState(), ...parsed, step };
  } catch {
    return defaultState();
  }
}

let state = loadState();

function persist() {
  try { localStorage.setItem(STORAGE_KEY, JSON.stringify(state)); } catch { /* ignore */ }
}

function showToast(msg) {
  const host = document.getElementById('toast-container');
  if (!host) return;
  const el = document.createElement('div');
  el.className = 'toast';
  el.innerHTML = `<span style="color:var(--accent);display:grid;">${icon('check')}</span><span>${escapeHtml(msg)}</span>`;
  host.appendChild(el);
  setTimeout(() => {
    el.style.opacity = '0';
    el.style.transition = 'opacity 0.25s';
    setTimeout(() => el.remove(), 260);
  }, 2200);
}

function getSelectedDrink() {
  return beverageProducts.find((b) => b.id === state.selectedDrinkId) || null;
}

function getCurrentDrinkName() {
  const drink = getSelectedDrink();
  if (!drink) return 'No Drink Selected';
  const extras = state.items.filter((x) => !x.isBase);
  if (extras.length === 0) return drink.name;
  const firstExtra = getIngredient(extras[0].ingredientId);
  return firstExtra ? `${drink.name.split(' ').slice(0, 2).join(' ')} & ${firstExtra.name.split(' ')[0]}` : drink.name;
}

function renderFlavorBars(profile = {}) {
  const rows = [
    ['Sweet', profile.sweet || 0],
    ['Bitter', profile.bitter || 0],
    ['Sour', profile.sour || 0],
    ['Smoky', profile.smoky || 0],
    ['Herbal', profile.herbal || 0],
    ['Spicy', profile.spicy || 0],
  ];
  return `<div class="flavor-bars">
    ${rows.map(([label, val]) => `
      <div class="flavor-bar-row">
        <span>${label}</span>
        <div class="flavor-bar-track"><div class="flavor-bar-fill" style="width:${Math.min(100, val * 10)}%"></div></div>
        <span style="text-align:right;color:var(--text-primary);">${Number(val).toFixed(1)}</span>
      </div>
    `).join('')}
  </div>`;
}

function renderSpiceMeter(level = 0) {
  return `<span class="spice-meter" title="Spiciness ${level}/5">
    ${[1, 2, 3, 4, 5].map((i) => `<span class="spice-dot ${i <= level ? 'lit' : ''}"></span>`).join('')}
  </span>`;
}

const FINAL_POUR_ML = OVERPOUR_LIMIT_ML; // 180 ml strict lock: x (alcohol/base) + y (mixture) = 180 ml

function getLiquidItems() {
  return state.items.filter((i) => i.unit === 'ml');
}

function getBaseLiquidTotal() {
  return getLiquidItems().filter((i) => i.isBase).reduce((s, i) => s + Math.max(0, Number(i.qty) || 0), 0);
}

function getMixerLiquidTotal() {
  return getLiquidItems().filter((i) => !i.isBase).reduce((s, i) => s + Math.max(0, Number(i.qty) || 0), 0);
}

/* Rebalance ml quantities so x (base/alcohol) + y (mixers) ALWAYS equals exactly 180 ml */
function rebalanceMixersTo(targetY) {
  const safeY = Math.max(0, Math.min(FINAL_POUR_ML, Math.round(targetY)));
  const mixers = state.items.filter((i) => !i.isBase && i.unit === 'ml');
  if (mixers.length === 0) return;

  const currentSum = mixers.reduce((s, i) => s + Math.max(0, Number(i.qty) || 0), 0);
  if (currentSum <= 0) {
    const share = Math.floor(safeY / mixers.length);
    mixers.forEach((m, idx) => {
      m.qty = idx === mixers.length - 1 ? safeY - share * (mixers.length - 1) : share;
    });
    return;
  }

  let assigned = 0;
  mixers.forEach((m, idx) => {
    if (idx === mixers.length - 1) {
      m.qty = Math.max(0, safeY - assigned);
    } else {
      const part = Math.round((Math.max(0, Number(m.qty) || 0) / currentSum) * safeY);
      m.qty = part;
      assigned += part;
    }
  });
}

function setBaseAlcoholMl(newX) {
  const mixers = state.items.filter((i) => !i.isBase && i.unit === 'ml');
  const clampedX = Math.max(0, Math.min(FINAL_POUR_ML, Math.round(newX)));
  const bases = state.items.filter((i) => i.isBase && i.unit === 'ml');
  if (bases.length === 0) return;

  // If no liquid mixer yet and user sets x < 180, auto-add soda water so x + y = 180 ml always holds
  if (mixers.length === 0 && clampedX < FINAL_POUR_ML) {
    const drink = getSelectedDrink();
    const defaultMixerId = (drink?.suggestedMixers || []).find((id) => getIngredient(id)) || 'soda-water';
    state.items.push({ uid: makeUid(), ingredientId: defaultMixerId, qty: FINAL_POUR_ML - clampedX, unit: 'ml', isBase: false });
  }

  const baseSum = bases.reduce((s, b) => s + Math.max(0, Number(b.qty) || 0), 0);
  if (baseSum <= 0) {
    bases[0].qty = clampedX;
  } else {
    let assigned = 0;
    bases.forEach((b, idx) => {
      if (idx === bases.length - 1) b.qty = Math.max(0, clampedX - assigned);
      else {
        const part = Math.round((Math.max(0, Number(b.qty) || 0) / baseSum) * clampedX);
        b.qty = part;
        assigned += part;
      }
    });
  }

  if (state.items.some((i) => !i.isBase && i.unit === 'ml')) {
    rebalanceMixersTo(FINAL_POUR_ML - clampedX);
  }
}

function enforceExact180(changedIdx = -1) {
  const liquidItems = state.items.filter((i) => i.unit === 'ml');
  if (liquidItems.length === 0) return;

  const changed = changedIdx >= 0 ? state.items[changedIdx] : null;
  if (changed && changed.unit === 'ml') {
    const val = Math.max(0, Math.min(FINAL_POUR_ML, Math.round(Number(changed.qty) || 0)));
    changed.qty = val;

    if (changed.isBase) {
      setBaseAlcoholMl(val);
      return;
    }

    // Edited a mixer: adjust other mixers first, otherwise adjust base alcohol so x + y = 180
    const otherMixers = state.items.filter((i) => i !== changed && !i.isBase && i.unit === 'ml');
    const bases = state.items.filter((i) => i.isBase && i.unit === 'ml');
    if (otherMixers.length > 0) {
      const curX = Math.min(FINAL_POUR_ML - val, getBaseLiquidTotal());
      const remForOthers = Math.max(0, FINAL_POUR_ML - curX - val);
      const otherSum = otherMixers.reduce((s, m) => s + Math.max(0, Number(m.qty) || 0), 0);
      let assigned = 0;
      otherMixers.forEach((m, idx) => {
        if (idx === otherMixers.length - 1) m.qty = Math.max(0, remForOthers - assigned);
        else {
          const part = otherSum > 0
            ? Math.round((Math.max(0, Number(m.qty) || 0) / otherSum) * remForOthers)
            : Math.floor(remForOthers / otherMixers.length);
          m.qty = part;
          assigned += part;
        }
      });
      if (getBaseLiquidTotal() + val + otherMixers.reduce((s, m) => s + m.qty, 0) !== FINAL_POUR_ML && bases.length > 0) {
        bases[0].qty = Math.max(0, FINAL_POUR_ML - val - otherMixers.reduce((s, m) => s + m.qty, 0));
      }
    } else if (bases.length > 0) {
      const newX = Math.max(0, FINAL_POUR_ML - val);
      setBaseAlcoholMl(newX);
    }
    return;
  }

  // General rebalance preserving x while locking total = 180
  const mixers = state.items.filter((i) => !i.isBase && i.unit === 'ml');
  const bases = state.items.filter((i) => i.isBase && i.unit === 'ml');
  if (mixers.length === 0 && bases.length > 0) {
    setBaseAlcoholMl(FINAL_POUR_ML);
  } else {
    const curX = Math.min(FINAL_POUR_ML, getBaseLiquidTotal());
    rebalanceMixersTo(FINAL_POUR_ML - curX);
  }
}

function selectDrink(drinkId, advance = true) {
  const drink = beverageProducts.find((b) => b.id === drinkId);
  if (!drink) return;
  const baseIng = getIngredient(drink.defaultIngredientId || 'whisky');
  state.selectedDrinkId = drink.id;
  state.glassId = drink.defaultGlass || 'whisky';
  state.iceId = drink.abv === 0 ? 'cubes' : (drink.defaultGlass === 'whisky' ? 'large-cube' : 'cubes');
  state.servingId = drink.abv === 0 ? 'mixed' : (drink.defaultGlass === 'flute' || drink.defaultGlass === 'wine' ? 'neat' : 'rocks');
  state.garnishes = drink.abv === 0 ? ['orange'] : (drink.categoryId === 'spirits' ? ['lemon'] : []);

  // Always start with EXACTLY x + y = 180 ml!
  const isSpirit = drink.categoryId === 'spirits';
  const defaultMixerId = (drink.suggestedMixers || []).find((id) => getIngredient(id)?.unit !== 'dashes' && getIngredient(id)) || (isSpirit ? 'soda-water' : null);

  if (baseIng && isSpirit && defaultMixerId) {
    const x = 60;
    const y = FINAL_POUR_ML - x; // 120 ml
    state.items = [
      { uid: makeUid(), ingredientId: baseIng.id, qty: x, unit: 'ml', isBase: true },
      { uid: makeUid(), ingredientId: defaultMixerId, qty: y, unit: 'ml', isBase: false },
    ];
  } else if (baseIng) {
    // Wine, beer, sake, mocktail default straight to 180 ml pour
    state.items = [
      { uid: makeUid(), ingredientId: baseIng.id, qty: FINAL_POUR_ML, unit: 'ml', isBase: true },
    ];
  } else {
    state.items = [];
  }

  if (advance) {
    state.step = 2;
    showToast(`Pouring ${drink.name}`);
  }
  persist();
  renderAll(advance);
  if (baseIng && state.step === 2) {
    triggerAutoPour(baseIng.id, 900);
  }
}

function goToStep(stepNum) {
  const n = Number(stepNum);
  if ((n === 2 || n === 3) && !state.selectedDrinkId) {
    showToast('Pick a drink in Step 1 first');
    state.step = 1;
    renderAll(true);
    return;
  }
  clearPourTimer();
  pouringIngId = null;
  state.step = Math.max(1, Math.min(3, n));
  persist();
  renderAll(true);
}

/* ===== STEP 1: SELECT A DRINK ===== */
function renderStep1() {
  const q = state.drinkQuery.trim().toLowerCase();
  const filtered = beverageProducts.filter((b) => {
    if (state.drinkCat === 'india' && b.countryId !== 'india') return false;
    if (state.drinkCat === 'zero' && b.abv !== 0) return false;
    if (state.drinkCat !== 'all' && state.drinkCat !== 'zero' && state.drinkCat !== 'india' && b.categoryId !== state.drinkCat) return false;
    if (state.drinkCountry !== 'all' && b.countryId !== state.drinkCountry) return false;
    if (q) {
      const hay = `${b.name} ${b.subcategory} ${b.region} ${b.description} ${getBrand(b.brandId).name} ${getCountry(b.countryId).name} ${(b.flavorTags || []).join(' ')}`.toLowerCase();
      if (!hay.includes(q)) return false;
    }
    return true;
  });

  const catChips = [
    { id: 'all', label: `All Available in India (${beverageProducts.length})` },
    { id: 'india', label: `Indian Made (${beverageProducts.filter((b) => b.countryId === 'india').length})` },
    ...beverageCategories.map((c) => ({
      id: c.id,
      label: `${c.name} (${beverageProducts.filter((b) => b.categoryId === c.id).length})`,
    })),
    { id: 'zero', label: `Zero-Proof 0% (${beverageProducts.filter((b) => b.abv === 0).length})` },
  ];

  return `
    <section class="step-section">
      <div class="step-heading-row">
        <div>
          <span class="eyebrow">Step 1 of 3 · Available Across India</span>
          <h2>Select Your Drink</h2>
          <p>All ${beverageProducts.length} drinks listed here are curated for availability in India — combining iconic Indian-made bottles and widely stocked global imports. Tap any card to pour it into your glass.</p>
        </div>
        ${state.selectedDrinkId ? `<button class="btn btn-primary" data-goto-step="2">Continue to Mixture ${icon('arrowRight')}</button>` : ''}
      </div>

      <div class="filter-bar">
        <div class="filter-row">
          <input type="search" id="drink-search" class="input" placeholder="Search drink, brand, country, or note (e.g., vodka, whisky, gin, zero)…" value="${escapeHtml(state.drinkQuery)}" />
          <select id="drink-country" class="select" aria-label="Filter by country">
            <option value="all" ${state.drinkCountry === 'all' ? 'selected' : ''}>All Countries (${countries.length})</option>
            ${countries.map((c) => `<option value="${c.id}" ${state.drinkCountry === c.id ? 'selected' : ''}>${escapeHtml(c.name)}</option>`).join('')}
          </select>
          <button class="btn btn-secondary" id="clear-drink-filters">Clear Filters</button>
        </div>
        <div class="chip-wrap">
          ${catChips.map((c) => `<button class="chip ${state.drinkCat === c.id ? 'active' : ''}" data-drink-cat="${c.id}">${escapeHtml(c.label)}</button>`).join('')}
        </div>
      </div>

      <div style="font-size:var(--text-xs);color:var(--text-muted);margin-bottom:14px;">
        Showing ${filtered.length} of ${beverageProducts.length} available drinks
      </div>

      <div class="grid-4">
        ${filtered.map((bev) => {
          const isSel = bev.id === state.selectedDrinkId;
          const isNA = bev.abv === 0;
          const preview = renderDrinkPreview({
            items: [{ ingredientId: bev.defaultIngredientId || 'whisky', qty: 60, unit: 'ml' }],
            glassId: bev.defaultGlass || 'whisky',
            iceId: isNA ? 'cubes' : (bev.defaultGlass === 'whisky' ? 'large-cube' : 'none'),
            servingId: 'mixed',
            garnishes: [],
          }, { size: 'md', uid: `s1-${bev.id}` });

          return `
            <button type="button" class="select-card ${isSel ? 'selected' : ''}" data-pick-drink="${bev.id}">
              <div class="card-visual">
                <span class="swatch-halo" style="background:${escapeHtml(bev.color)};"></span>
                <div class="card-top-row">
                  <span class="badge ${isNA ? 'badge-na' : 'badge-gold'}">${isNA ? '0.0% NA' : `${bev.abv}% ABV`}</span>
                  ${isSel ? `<span class="selected-check">${icon('check')}</span>` : ''}
                </div>
                <div style="position:relative;z-index:1;height:122px;display:flex;align-items:center;">${preview}</div>
              </div>
              <div class="card-body">
                <div class="card-meta">
                  <span>${escapeHtml(bev.subcategory)}</span>
                  <span style="color:var(--text-muted);">${escapeHtml(getCountry(bev.countryId).name)}</span>
                </div>
                <div class="card-title">${escapeHtml(bev.name)}</div>
                <div class="card-sub">${escapeHtml(getBrand(bev.brandId).name)} · ${escapeHtml(bev.region)}</div>
                <p class="card-desc">${escapeHtml(bev.description)}</p>
                <div class="mini-tags">
                  ${(bev.flavorTags || []).slice(0, 3).map((t) => `<span class="mini-tag">${escapeHtml(t)}</span>`).join('')}
                </div>
              </div>
            </button>
          `;
        }).join('') || `
          <div class="empty-state" style="grid-column:1/-1;">
            <h3>No drinks match those filters</h3>
            <p>Clear your search or category filter to browse all available drinks.</p>
            <button class="btn btn-secondary" id="empty-clear-drinks">Show All Drinks</button>
          </div>
        `}
      </div>
    </section>
  `;
}

/* ===== STEP 2: SELECT MIXTURE (AUTO-POURS BY DEFAULT) ===== */
function renderStep2() {
  const drink = getSelectedDrink();
  if (!drink) { state.step = 1; return renderStep1(); }

  const metrics = calculateDrinkMetrics(state.items, state.iceId, state.servingId);
  const compat = evaluateCompatibility(state.items);
  const suggested = suggestCompatibleMixers(state.items.map((x) => x.ingredientId));
  const activeServing = getServing(state.servingId);
  const activePourIng = pouringIngId ? getIngredient(pouringIngId) : null;

  const q = state.mixQuery.trim().toLowerCase();
  const mixList = ingredients.filter((i) => {
    if (state.mixCat !== 'all' && i.categoryId !== state.mixCat) return false;
    if (q && !`${i.name} ${(i.tags || []).join(' ')}`.toLowerCase().includes(q)) return false;
    return true;
  });

  let leftBody = '';
  if (state.mixTab === 'mixers') {
    leftBody = `
      <input type="search" id="mix-search" class="input" placeholder="Search soda, tonic, juice, syrup, bitters…" value="${escapeHtml(state.mixQuery)}" style="margin-bottom:10px;" />
      <div class="chip-wrap" style="margin-bottom:12px;">
        <button class="chip ${state.mixCat === 'all' ? 'active' : ''}" data-mix-cat="all" style="padding:4px 10px;font-size:0.72rem;">All</button>
        ${ingredientCategories.map((c) => `
          <button class="chip ${state.mixCat === c.id ? 'active' : ''}" data-mix-cat="${c.id}" style="padding:4px 10px;font-size:0.72rem;">${escapeHtml(c.label.split(/[ ,]/)[0])}</button>
        `).join('')}
      </div>
      ${mixList.map((ing) => {
        const added = state.items.some((x) => x.ingredientId === ing.id);
        return `
          <button type="button" class="picker-item ${added ? 'selected' : ''}" data-add-mix="${ing.id}">
            <span class="color-swatch" style="background:${escapeHtml(ing.color)};"></span>
            <span class="picker-info">
              <div class="picker-name">${escapeHtml(ing.name)}</div>
              <div class="picker-sub">${ing.abv > 0 ? `${ing.abv}% ABV` : '0.0% NA'} · Default ${ing.defaultQty} ${ing.defaultUnit}</div>
            </span>
            <span class="badge ${added ? 'badge-gold' : ''}">${added ? '+ More' : '+ Add'}</span>
          </button>
        `;
      }).join('') || `<p style="font-size:var(--text-xs);color:var(--text-muted);padding:12px 0;">No ingredients match.</p>`}
    `;
  } else if (state.mixTab === 'ice') {
    leftBody = `
      <div class="field-label" style="margin-bottom:8px;">Serving Style</div>
      <div class="option-grid" style="margin-bottom:16px;">
        ${servingStyles.map((s) => `
          <button type="button" class="option-tile ${state.servingId === s.id ? 'active' : ''}" data-set-serving="${s.id}">
            <span class="option-title">${escapeHtml(s.name)}</span>
            <span class="option-sub">${escapeHtml(s.desc)}</span>
          </button>
        `).join('')}
      </div>
      <div class="field-label" style="margin-bottom:8px;">Ice Selection</div>
      <div class="option-grid">
        ${iceOptions.map((ice) => {
          const ok = activeServing.allowedIce.includes(ice.id);
          return `
            <button type="button" class="option-tile ${state.iceId === ice.id ? 'active' : ''}" data-set-ice="${ice.id}" style="${ok ? '' : 'opacity:0.62;'}">
              <span class="option-title">${escapeHtml(ice.name)}</span>
              <span class="option-sub">${escapeHtml(ice.subtitle)}</span>
            </button>
          `;
        }).join('')}
      </div>
    `;
  } else if (state.mixTab === 'garnish') {
    leftBody = `
      <div class="field-label" style="margin-bottom:8px;">Choose Garnishes (Up to 3)</div>
      <div class="option-grid">
        ${garnishOptions.map((g) => {
          const active = state.garnishes.includes(g.id);
          return `
            <button type="button" class="option-tile ${active ? 'active' : ''}" data-toggle-garnish="${g.id}">
              <span style="display:flex;align-items:center;gap:8px;">
                <span class="color-swatch" style="background:${g.color};width:12px;height:12px;"></span>
                <span class="option-title">${escapeHtml(g.name)}</span>
              </span>
              <span class="option-sub">${active ? 'Selected' : 'Tap to add'}</span>
            </button>
          `;
        }).join('')}
      </div>
    `;
  } else {
    leftBody = `
      <div class="field-label" style="margin-bottom:8px;">Select Glassware</div>
      <div class="option-grid">
        ${glasswareOptions.map((g) => `
          <button type="button" class="option-tile ${state.glassId === g.id ? 'active' : ''}" data-set-glass="${g.id}">
            <span class="option-title">${escapeHtml(g.name)}</span>
            <span class="option-sub">${g.capacityMl} ml · ${escapeHtml(g.note)}</span>
          </button>
        `).join('')}
      </div>
    `;
  }

  return `
    <section class="step-section">
      <div class="step-heading-row">
        <div>
          <span class="eyebrow">Step 2 of 3 · Base: ${escapeHtml(drink.name)}</span>
          <h2>Select Your Mixture</h2>
          <p>Tap any mixer, juice, syrup, or spirit — it pours straight into your glass automatically with live ABV and compatibility updates.</p>
        </div>
        <div style="display:flex;gap:10px;flex-wrap:wrap;">
          <button class="btn btn-secondary" data-goto-step="1">← Change Drink</button>
          <button class="btn btn-primary" data-goto-step="3">Pick Side Dish ${icon('arrowRight')}</button>
        </div>
      </div>

      <div class="mixture-layout">
        <div class="panel">
          <div class="subtab-bar">
            <button type="button" class="subtab-btn ${state.mixTab === 'mixers' ? 'active' : ''}" data-mix-tab="mixers">Mixers</button>
            <button type="button" class="subtab-btn ${state.mixTab === 'ice' ? 'active' : ''}" data-mix-tab="ice">Ice &amp; Serve</button>
            <button type="button" class="subtab-btn ${state.mixTab === 'garnish' ? 'active' : ''}" data-mix-tab="garnish">Garnish</button>
            <button type="button" class="subtab-btn ${state.mixTab === 'glass' ? 'active' : ''}" data-mix-tab="glass">Glass</button>
          </div>
          <div class="panel-body">${leftBody}</div>
        </div>

        <div class="stage-col">
          <div class="preview-stage">
            <div style="width:100%;display:flex;justify-content:space-between;align-items:center;margin-bottom:4px;">
              <span class="badge ${metrics.isZeroProof ? 'badge-na' : 'badge-gold'}">${escapeHtml(getStrengthLabel(metrics.estimatedAbv))}</span>
              <span id="stage-live-label" style="font-size:0.66rem;letter-spacing:0.1em;text-transform:uppercase;color:${activePourIng ? 'var(--neon-core)' : 'var(--text-muted)'};">${activePourIng ? `Pouring ${escapeHtml(activePourIng.name)}…` : 'Live Preview'}</span>
            </div>
            <h3 style="font-size:1.55rem;text-align:center;margin-top:4px;">${escapeHtml(getCurrentDrinkName())}</h3>
            <div style="font-size:0.74rem;color:var(--text-muted);margin-top:2px;">
              ${escapeHtml(getGlass(state.glassId).name)} · ${escapeHtml(activeServing.name)} · ${escapeHtml(getIce(state.iceId).name)}
            </div>

            <div class="pour-stage-canvas" style="height:310px;">
              <div id="auto-pour-layer">${renderAutoPourOverlay(pouringIngId)}</div>
              <div class="pour-glass-holder">
                ${renderDrinkPreview({
                  items: state.items,
                  glassId: state.glassId,
                  iceId: state.iceId,
                  servingId: state.servingId,
                  garnishes: state.garnishes,
                }, { size: 'lg', uid: 'stage-3step' })}
              </div>
            </div>

            <div class="stats-strip">
              <div class="stat-cell">
                <div class="stat-val" id="stat-strength">${formatAbv(metrics.estimatedAbv)}</div>
                <div class="stat-label">Strength</div>
              </div>
              <div class="stat-cell">
                <div class="stat-val" id="stat-split">${Math.round(getBaseLiquidTotal())} / ${Math.round(getMixerLiquidTotal())}</div>
                <div class="stat-label">Spirit / Mixer</div>
              </div>
              <div class="stat-cell">
                <div class="stat-val" id="stat-total" style="color:${metrics.baseVolumeMl > FINAL_POUR_ML + 0.5 ? '#FCD34D' : 'var(--neon-core)'};">${metrics.baseVolumeMl} ml</div>
                <div class="stat-label">In Glass</div>
              </div>
            </div>

            <div class="ratio-lock-card">
              <div class="ratio-lock-head">
                <span><strong>Spirit:</strong> <span id="ratio-spirit-ml">${Math.round(getBaseLiquidTotal())} ml</span></span>
                <span class="badge badge-gold" style="padding:2px 8px;">${FINAL_POUR_ML} ml Glass</span>
                <span><strong>Mixer:</strong> <span id="ratio-mixer-ml">${Math.round(getMixerLiquidTotal())} ml</span></span>
              </div>
              <div class="liquid-split-bar" aria-hidden="true">
                <div class="liquid-split-spirit" id="liquid-split-spirit" style="width:${Math.round((getBaseLiquidTotal() / FINAL_POUR_ML) * 100)}%;background:${escapeHtml(getIngredient(state.items.find((i) => i.isBase)?.ingredientId)?.color || '#D59C43')};"></div>
                <div class="liquid-split-mixer" id="liquid-split-mixer" style="background:${escapeHtml(getIngredient(state.items.find((i) => !i.isBase)?.ingredientId)?.color || '#38BDF8')};"></div>
              </div>
              <div class="ratio-slider-row">
                <button type="button" class="nudge-btn" id="ratio-minus-btn" aria-label="Make lighter (-15 ml spirit)">−</button>
                <input type="range" id="xy-ratio-slider" class="ratio-slider" min="0" max="${FINAL_POUR_ML}" step="5" value="${Math.round(getBaseLiquidTotal())}" style="--split-pct:${Math.round((getBaseLiquidTotal() / FINAL_POUR_ML) * 100)}%;" aria-label="Adjust drink strength" />
                <button type="button" class="nudge-btn" id="ratio-plus-btn" aria-label="Make stronger (+15 ml spirit)">+</button>
              </div>
              <div class="ratio-presets">
                ${[[30, 'Light'], [45, 'Smooth'], [60, 'Balanced'], [90, 'Strong'], [120, 'Bold'], [180, 'Neat']].map(([x, label]) => `
                  <button type="button" class="ratio-preset-btn ${Math.round(getBaseLiquidTotal()) === x ? 'active' : ''}" data-xy-preset="${x}">${label}</button>
                `).join('')}
              </div>
            </div>

            ${metrics.baseVolumeMl > FINAL_POUR_ML + 0.5 ? `
              <div class="overpour-banner" role="alert">
                <span><strong>Glass is overflowing!</strong> Trim a pour to keep it within ${FINAL_POUR_ML} ml.</span>
                <span class="badge badge-experimental">Full</span>
              </div>
            ` : ''}

            <div class="compat-card">
              <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;margin-bottom:6px;">
                <span class="badge ${compat.badgeClass}">${escapeHtml(compat.label)}</span>
              </div>
              <p>${escapeHtml(compat.summary)}</p>
              ${suggested.length ? `
                <div style="margin-top:10px;padding-top:8px;border-top:1px solid var(--border-subtle);display:flex;flex-wrap:wrap;gap:6px;align-items:center;">
                  <span style="font-size:0.65rem;text-transform:uppercase;letter-spacing:0.1em;color:var(--text-muted);">Recommended:</span>
                  ${suggested.map((s) => `<button type="button" class="badge" style="cursor:pointer;" data-add-mix="${s.id}">+ ${escapeHtml(s.name)}</button>`).join('')}
                </div>
              ` : ''}
            </div>
          </div>
        </div>

        <div class="panel">
          <div class="panel-head">
            <h3>Your Pour</h3>
            <span class="badge">${state.items.length} item${state.items.length === 1 ? '' : 's'}</span>
          </div>
          <div class="panel-body">
            ${state.items.map((item, idx) => {
              const ing = getIngredient(item.ingredientId);
              return `
                <div class="mix-row">
                  <div class="mix-row-top">
                    <div style="display:flex;align-items:center;gap:8px;min-width:0;">
                      <span class="color-swatch" style="background:${escapeHtml(ing?.color || '#38BDF8')};width:12px;height:12px;"></span>
                      <strong style="font-size:0.84rem;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">${escapeHtml(ing?.name || item.ingredientId)}</strong>
                      ${item.isBase ? '<span class="badge badge-gold" style="padding:1px 6px;font-size:0.62rem;">Base</span>' : ''}
                    </div>
                    <button type="button" class="mini-btn" title="Remove" data-del-mix="${idx}">${icon('trash')}</button>
                  </div>
                  <div class="mix-row-controls">
                    <input type="number" min="0" step="1" class="input" value="${item.qty}" data-qty-idx="${idx}" aria-label="Quantity" />
                    <select class="select" data-unit-idx="${idx}" aria-label="Unit">
                      ${quantityUnits.map((u) => `<option value="${u.id}" ${item.unit === u.id ? 'selected' : ''}>${u.label}</option>`).join('')}
                    </select>
                    <span style="font-size:0.7rem;color:var(--text-muted);">${ing?.abv > 0 ? `${ing.abv}%` : '0%'}</span>
                  </div>
                </div>
              `;
            }).join('')}

            <div style="margin-top:16px;padding-top:14px;border-top:1px solid var(--border-subtle);">
              <div class="field-label" style="margin-bottom:8px;">Flavor Balance</div>
              ${renderFlavorBars(compat.profile)}
            </div>

            <div style="margin-top:14px;font-size:0.72rem;color:var(--text-muted);">
              Serving ${escapeHtml(getServing(state.servingId).name.toLowerCase())} with ${escapeHtml(getIce(state.iceId).name.toLowerCase())}.
            </div>

            <button type="button" class="btn btn-primary" style="width:100%;margin-top:16px;" data-goto-step="3">
              Next: Select Side Dish ${icon('arrowRight')}
            </button>
          </div>
        </div>
      </div>
    </section>
  `;
}

/* ===== STEP 3: SELECT SIDE DISH + FINAL SUMMARY ===== */
function renderStep3() {
  const drink = getSelectedDrink();
  if (!drink) { state.step = 1; return renderStep1(); }

  const metrics = calculateDrinkMetrics(state.items, state.iceId, state.servingId);
  const compat = evaluateCompatibility(state.items);
  const ranked = getFoodPairingsForDrink(compat.profile, drink.id, foodItems.length);
  const q = state.foodQuery.trim().toLowerCase();

  const filtered = ranked.filter(({ food }) => {
    if (state.foodCat !== 'all' && food.categoryId !== state.foodCat) return false;
    if (q) {
      const hay = `${food.name} ${food.description} ${food.ingredients.join(' ')} ${food.flavorTags.join(' ')}`.toLowerCase();
      if (!hay.includes(q)) return false;
    }
    return true;
  });

  const chosenFoods = state.selectedFoodIds.map(getFoodItem).filter(Boolean);

  return `
    <section class="step-section">
      <div class="step-heading-row">
        <div>
          <span class="eyebrow">Step 3 of 3 · Ranked for ${escapeHtml(getCurrentDrinkName())}</span>
          <h2>Select Your Side Dish</h2>
          <p>Every dish below is ranked against the exact flavor profile of your drink &amp; mixture. Pick one or more side dishes to complete your table.</p>
        </div>
        <div style="display:flex;gap:10px;flex-wrap:wrap;">
          <button class="btn btn-secondary" data-goto-step="2">← Edit Mixture</button>
          <button class="btn btn-primary" id="step3-open-summary">View Complete Summary</button>
        </div>
      </div>

      <div class="filter-bar">
        <div class="filter-row" style="grid-template-columns:2fr 1fr;">
          <input type="search" id="food-search" class="input" placeholder="Search dishes (e.g., paneer, wings, prawns, cheese, chocolate)…" value="${escapeHtml(state.foodQuery)}" />
          <button class="btn btn-secondary" id="clear-food-filters">Show All Dishes</button>
        </div>
        <div class="chip-wrap">
          <button class="chip ${state.foodCat === 'all' ? 'active' : ''}" data-food-cat="all">All Plates (${foodItems.length})</button>
          ${foodCategories.map((c) => `<button class="chip ${state.foodCat === c.id ? 'active' : ''}" data-food-cat="${c.id}">${escapeHtml(c.name)}</button>`).join('')}
        </div>
      </div>

      <div class="grid-4">
        ${filtered.map(({ food, score, verified, reason }) => {
          const isSel = state.selectedFoodIds.includes(food.id);
          return `
            <button type="button" class="select-card ${isSel ? 'selected' : ''}" data-pick-food="${food.id}">
              <div class="card-visual" style="height:132px;padding:0;">
                <img class="card-photo" src="${escapeHtml(food.image)}" alt="${escapeHtml(food.name)}" loading="lazy" />
                <div style="position:absolute;inset:0;background:linear-gradient(180deg,rgba(11,18,32,0.34),rgba(11,18,32,0.84));"></div>
                <div class="card-top-row">
                  <span class="badge ${verified ? 'badge-gold' : 'badge-recognized'}">${score}% Match${verified ? ' · Top' : ''}</span>
                  ${isSel ? `<span class="selected-check">${icon('check')}</span>` : ''}
                </div>
              </div>
              <div class="card-body">
                <div class="card-meta">
                  <span>${escapeHtml(getFoodCategory(food.categoryId).name)}</span>
                  ${renderSpiceMeter(food.spiciness)}
                </div>
                <div class="card-title">${escapeHtml(food.name)}</div>
                <p class="card-desc">${escapeHtml(food.description)}</p>
                <div class="match-reason">${escapeHtml(reason)}</div>
                <div class="mini-tags">
                  ${(food.flavorTags || []).slice(0, 3).map((t) => `<span class="mini-tag">${escapeHtml(t)}</span>`).join('')}
                </div>
              </div>
            </button>
          `;
        }).join('') || `
          <div class="empty-state" style="grid-column:1/-1;">
            <h3>No side dishes match</h3>
            <p>Clear your filter to view all paired dishes.</p>
          </div>
        `}
      </div>

      <div class="table-summary-banner">
        <div class="summary-glass-slot">
          ${renderDrinkPreview({
            items: state.items,
            glassId: state.glassId,
            iceId: state.iceId,
            servingId: state.servingId,
            garnishes: state.garnishes,
          }, { size: 'md', uid: 'final-table' })}
          <span class="badge ${metrics.isZeroProof ? 'badge-na' : 'badge-gold'}" style="margin-top:10px;">
            ${metrics.isZeroProof ? '0.0% Zero-Proof' : `Est. ${formatAbv(metrics.estimatedAbv)} ABV`}
          </span>
        </div>

        <div>
          <span class="eyebrow">Your Bar Table</span>
          <h3 style="font-size:1.7rem;margin:6px 0 8px;">${escapeHtml(getCurrentDrinkName())}</h3>
          <div style="font-size:var(--text-xs);color:var(--text-muted);margin-bottom:12px;">
            ${escapeHtml(getGlass(state.glassId).name)} · ${escapeHtml(getServing(state.servingId).name)} · ${escapeHtml(getIce(state.iceId).name)}
          </div>
          ${state.items.map((i) => `
            <div class="ing-row">
              <span>${escapeHtml(getIngredient(i.ingredientId)?.name || i.ingredientId)}</span>
              <strong style="color:var(--neon-core);">${i.qty} ${escapeHtml(i.unit)}</strong>
            </div>
          `).join('')}
          ${state.garnishes.length ? `<div style="margin-top:8px;font-size:var(--text-xs);color:var(--text-secondary);"><strong>Garnish:</strong> ${state.garnishes.map((g) => getGarnish(g)?.name || g).join(', ')}</div>` : ''}
        </div>

        <div>
          <div class="field-label">Selected Side Dishes (${chosenFoods.length})</div>
          ${chosenFoods.length ? chosenFoods.map((f) => `
            <div class="summary-dish-row">
              <img class="summary-dish-thumb" src="${escapeHtml(f.image)}" alt="${escapeHtml(f.name)}" loading="lazy" />
              <div class="summary-dish-info">
                <div class="summary-dish-name">${escapeHtml(f.name)}</div>
                <div class="summary-dish-meta">
                  <span>${escapeHtml(getFoodCategory(f.categoryId).name)}</span>
                  ${renderSpiceMeter(f.spiciness)}
                </div>
              </div>
            </div>
          `).join('') : `<p style="font-size:var(--text-sm);color:var(--text-muted);margin:10px 0;">Tap any side dish card above to add it to your table.</p>`}
          <div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:18px;">
            <button type="button" class="btn btn-primary btn-sm" id="copy-table-btn">${icon('copy')} Copy Order Card</button>
            <button type="button" class="btn btn-secondary btn-sm" onclick="window.print()">Print Card</button>
            <button type="button" class="btn btn-ghost btn-sm" id="summary-reset-btn">Start Over</button>
          </div>
        </div>
      </div>
    </section>
  `;
}

function copySummaryText() {
  const drink = getSelectedDrink();
  if (!drink) { showToast('Pick a drink first'); return; }
  const metrics = calculateDrinkMetrics(state.items, state.iceId, state.servingId);
  const foods = state.selectedFoodIds.map(getFoodItem).filter(Boolean);
  const text = [
    `THE VIRTUAL BAR — ${getCurrentDrinkName()}`,
    `Base: ${drink.name} (${getCountry(drink.countryId).name})`,
    `Serve: ${getServing(state.servingId).name} | Ice: ${getIce(state.iceId).name} | Glass: ${getGlass(state.glassId).name}`,
    `Strength: ${formatAbv(metrics.estimatedAbv)} (${metrics.baseVolumeMl} ml glass)`,
    '',
    'Drink & Mixture:',
    ...state.items.map((i) => `- ${i.qty} ${i.unit} ${getIngredient(i.ingredientId)?.name || i.ingredientId}`),
    state.garnishes.length ? `Garnish: ${state.garnishes.map((g) => getGarnish(g)?.name || g).join(', ')}` : '',
    '',
    'Side Dishes:',
    ...(foods.length ? foods.map((f) => `- ${f.name}`) : ['- None selected']),
  ].filter((l) => l !== '').join('\n');

  navigator.clipboard?.writeText(text).then(
    () => showToast('Table summary copied to clipboard'),
    () => showToast('Copy unavailable — use Print Card')
  );
}

function openSummaryModal() {
  const drink = getSelectedDrink();
  const body = document.getElementById('summary-modal-body');
  const modal = document.getElementById('summary-modal');
  if (!body || !modal) return;

  if (!drink) {
    body.innerHTML = `<div class="empty-state"><h3>Your bar table is empty</h3><p>Start with Step 1 to select a drink available in India.</p><button class="btn btn-primary" id="modal-go-step1">Select a Drink</button></div>`;
    modal.classList.add('open');
    document.getElementById('modal-go-step1')?.addEventListener('click', () => { modal.classList.remove('open'); goToStep(1); });
    return;
  }

  const metrics = calculateDrinkMetrics(state.items, state.iceId, state.servingId);
  const compat = evaluateCompatibility(state.items);
  const foods = state.selectedFoodIds.map(getFoodItem).filter(Boolean);

  body.innerHTML = `
    <div class="summary-modal-grid">
      <div class="summary-glass-slot">
        ${renderDrinkPreview({
          items: state.items,
          glassId: state.glassId,
          iceId: state.iceId,
          servingId: state.servingId,
          garnishes: state.garnishes,
        }, { size: 'md', uid: 'modal-final' })}
        <span class="badge ${metrics.isZeroProof ? 'badge-na' : 'badge-gold'}" style="margin-top:12px;">${metrics.isZeroProof ? '0.0% Zero-Proof' : `Est. ${formatAbv(metrics.estimatedAbv)} ABV`}</span>
      </div>
      <div>
        <span class="eyebrow">Complete Bar Table</span>
        <h2 style="font-size:1.95rem;margin:6px 0;">${escapeHtml(getCurrentDrinkName())}</h2>
        <div style="display:flex;gap:6px;flex-wrap:wrap;margin-bottom:14px;">
          <span class="badge ${compat.badgeClass}">${escapeHtml(compat.label)}</span>
          <span class="badge">${escapeHtml(getGlass(state.glassId).name)}</span>
          <span class="badge">${escapeHtml(getServing(state.servingId).name)}</span>
          <span class="badge">${escapeHtml(getIce(state.iceId).name)}</span>
        </div>
        <div class="field-label">1 &amp; 2 · Drink &amp; Mixture</div>
        ${state.items.map((i) => `<div class="ing-row"><span>${escapeHtml(getIngredient(i.ingredientId)?.name || i.ingredientId)}</span><strong style="color:var(--neon-core);">${i.qty} ${escapeHtml(i.unit)}</strong></div>`).join('')}
        ${state.garnishes.length ? `<div style="font-size:var(--text-xs);color:var(--text-secondary);margin-top:8px;"><strong>Garnish:</strong> ${state.garnishes.map((g) => getGarnish(g)?.name || g).join(', ')}</div>` : ''}

        <div class="field-label" style="margin-top:18px;">3 · Side Dishes (${foods.length})</div>
        ${foods.length ? foods.map((f) => `
          <div class="summary-dish-row">
            <img class="summary-dish-thumb" src="${escapeHtml(f.image)}" alt="${escapeHtml(f.name)}" loading="lazy" />
            <div class="summary-dish-info">
              <div class="summary-dish-name">${escapeHtml(f.name)}</div>
              <div class="summary-dish-meta">
                <span>${escapeHtml(getFoodCategory(f.categoryId).name)}</span>
                ${renderSpiceMeter(f.spiciness)}
              </div>
            </div>
          </div>
        `).join('') : `<p style="font-size:var(--text-xs);color:var(--text-muted);">No side dish selected yet — visit Step 3 to pick pairings.</p>`}

        <p style="font-size:0.7rem;color:var(--text-muted);margin-top:14px;">Approximate alcohol strength shown for reference only. Please enjoy responsibly.</p>
        <div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:18px;">
          <button type="button" class="btn btn-primary btn-sm" id="modal-copy-btn">${icon('copy')} Copy Card</button>
          <button type="button" class="btn btn-secondary btn-sm" onclick="window.print()">Print</button>
          <button type="button" class="btn btn-ghost btn-sm" id="modal-go-food">Edit Side Dishes</button>
        </div>
      </div>
    </div>
  `;
  modal.classList.add('open');
  document.getElementById('modal-copy-btn')?.addEventListener('click', copySummaryText);
  document.getElementById('modal-go-food')?.addEventListener('click', () => { modal.classList.remove('open'); goToStep(3); });
}

function updateChrome() {
  document.querySelectorAll('[data-goto-step]').forEach((el) => {
    const n = Number(el.dataset.gotoStep);
    if (!el.classList.contains('step-pill')) return;
    el.classList.toggle('active', state.step === n);
    el.classList.toggle('done',
      (n === 1 && state.selectedDrinkId && state.step > 1) ||
      (n === 2 && state.selectedDrinkId && state.step > 2) ||
      (n === 3 && state.selectedFoodIds.length > 0 && state.step !== 3)
    );
  });

  const drink = getSelectedDrink();
  const metrics = calculateDrinkMetrics(state.items, state.iceId, state.servingId);
  const extrasCount = state.items.filter((i) => !i.isBase).length;
  const foods = state.selectedFoodIds.map(getFoodItem).filter(Boolean);

  const dEl = document.getElementById('tray-drink');
  const mEl = document.getElementById('tray-mixture');
  const fEl = document.getElementById('tray-food');
  const aEl = document.getElementById('tray-abv');
  const actEl = document.getElementById('tray-actions');

  if (dEl) { dEl.textContent = drink ? drink.name : 'Not selected'; dEl.classList.toggle('muted', !drink); }
  if (mEl) { mEl.textContent = drink ? (extrasCount ? `${extrasCount} mixer${extrasCount > 1 ? 's' : ''} · ${getIce(state.iceId).name}` : `Straight · ${getIce(state.iceId).name}`) : '—'; mEl.classList.toggle('muted', !drink); }
  if (fEl) { fEl.textContent = foods.length ? (foods.length === 1 ? foods[0].name : `${foods[0].name} +${foods.length - 1}`) : 'None picked'; fEl.classList.toggle('muted', foods.length === 0); }
  if (aEl) { aEl.textContent = drink ? formatAbv(metrics.estimatedAbv) : '—'; }

  if (actEl) {
    if (state.step === 1) {
      actEl.innerHTML = `<button type="button" class="btn btn-primary btn-sm" data-goto-step="2" ${!drink ? 'disabled' : ''}>Next: Mixture ${icon('arrowRight')}</button>`;
    } else if (state.step === 2) {
      actEl.innerHTML = `
        <button type="button" class="btn btn-secondary btn-sm" data-goto-step="1">Back</button>
        <button type="button" class="btn btn-primary btn-sm" data-goto-step="3">Next: Side Dish ${icon('arrowRight')}</button>
      `;
    } else {
      actEl.innerHTML = `
        <button type="button" class="btn btn-secondary btn-sm" data-goto-step="2">Mixture</button>
        <button type="button" class="btn btn-primary btn-sm" id="tray-summary-btn">Complete Summary</button>
      `;
      document.getElementById('tray-summary-btn')?.addEventListener('click', openSummaryModal);
    }
  }
}

function renderAll(scrollToWorkspace = false) {
  const ws = document.getElementById('step-workspace');
  if (!ws) return;
  if (state.step === 1) ws.innerHTML = renderStep1();
  else if (state.step === 2) ws.innerHTML = renderStep2();
  else ws.innerHTML = renderStep3();

  updateChrome();
  bindDynamicInputs();

  if (scrollToWorkspace) {
    ws.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }
}

function syncRatioUI() {
  const metrics = calculateDrinkMetrics(state.items, state.iceId, state.servingId);
  const compat = evaluateCompatibility(state.items);
  const x = Math.round(getBaseLiquidTotal());
  const y = Math.round(getMixerLiquidTotal());
  const pct = Math.round((x / FINAL_POUR_ML) * 100);

  const sEl = document.getElementById('stat-strength');
  const spEl = document.getElementById('stat-split');
  const tEl = document.getElementById('stat-total');
  const rSEl = document.getElementById('ratio-spirit-ml');
  const rMEl = document.getElementById('ratio-mixer-ml');
  const barS = document.getElementById('liquid-split-spirit');
  const slider = document.getElementById('xy-ratio-slider');
  const glassHolder = document.querySelector('.pour-glass-holder');
  const strengthBadge = document.querySelector('.preview-stage .badge');
  const flavorBars = document.querySelector('.panel .flavor-bars');

  if (sEl) sEl.textContent = formatAbv(metrics.estimatedAbv);
  if (spEl) spEl.textContent = `${x} / ${y}`;
  if (tEl) tEl.textContent = `${metrics.baseVolumeMl} ml`;
  if (rSEl) rSEl.textContent = `${x} ml`;
  if (rMEl) rMEl.textContent = `${y} ml`;
  if (barS) barS.style.width = `${pct}%`;
  if (slider) {
    slider.value = String(x);
    slider.style.setProperty('--split-pct', `${pct}%`);
  }
  if (strengthBadge) {
    strengthBadge.textContent = getStrengthLabel(metrics.estimatedAbv);
    strengthBadge.className = `badge ${metrics.isZeroProof ? 'badge-na' : 'badge-gold'}`;
  }
  if (glassHolder) {
    glassHolder.innerHTML = renderDrinkPreview({
      items: state.items,
      glassId: state.glassId,
      iceId: state.iceId,
      servingId: state.servingId,
      garnishes: state.garnishes,
    }, { size: 'lg', uid: 'stage-3step' });
  }
  if (flavorBars) {
    flavorBars.outerHTML = renderFlavorBars(compat.profile);
  }
  document.querySelectorAll('[data-xy-preset]').forEach((b) => {
    b.classList.toggle('active', Number(b.dataset.xyPreset) === x);
  });
  // Sync right-panel qty inputs live
  state.items.forEach((item, idx) => {
    const inp = document.querySelector(`[data-qty-idx="${idx}"]`);
    if (inp && document.activeElement !== inp) inp.value = String(item.qty);
  });
  updateChrome();
}

function bindDynamicInputs() {
  const dSearch = document.getElementById('drink-search');
  dSearch?.addEventListener('input', (e) => {
    const pos = e.target.selectionStart;
    state.drinkQuery = e.target.value;
    persist();
    renderAll(false);
    const f = document.getElementById('drink-search');
    if (f) { f.focus(); f.setSelectionRange(pos, pos); }
  });
  document.getElementById('drink-country')?.addEventListener('change', (e) => {
    state.drinkCountry = e.target.value;
    persist();
    renderAll(false);
  });
  document.getElementById('clear-drink-filters')?.addEventListener('click', () => {
    state.drinkQuery = ''; state.drinkCat = 'all'; state.drinkCountry = 'all';
    persist(); renderAll(false);
  });
  document.getElementById('empty-clear-drinks')?.addEventListener('click', () => {
    state.drinkQuery = ''; state.drinkCat = 'all'; state.drinkCountry = 'all';
    persist(); renderAll(false);
  });

  const mSearch = document.getElementById('mix-search');
  mSearch?.addEventListener('input', (e) => {
    const pos = e.target.selectionStart;
    state.mixQuery = e.target.value;
    persist();
    renderAll(false);
    const f = document.getElementById('mix-search');
    if (f) { f.focus(); f.setSelectionRange(pos, pos); }
  });

  const fSearch = document.getElementById('food-search');
  fSearch?.addEventListener('input', (e) => {
    const pos = e.target.selectionStart;
    state.foodQuery = e.target.value;
    persist();
    renderAll(false);
    const f = document.getElementById('food-search');
    if (f) { f.focus(); f.setSelectionRange(pos, pos); }
  });
  document.getElementById('clear-food-filters')?.addEventListener('click', () => {
    state.foodQuery = ''; state.foodCat = 'all';
    persist(); renderAll(false);
  });
  document.getElementById('step3-open-summary')?.addEventListener('click', openSummaryModal);
  document.getElementById('copy-table-btn')?.addEventListener('click', copySummaryText);
  document.getElementById('summary-reset-btn')?.addEventListener('click', resetAll);

  // Buttery 60fps surgical slider dragging (no DOM teardown / lost thumb!)
  const xySlider = document.getElementById('xy-ratio-slider');
  xySlider?.addEventListener('input', (e) => {
    const newX = Number(e.target.value) || 0;
    setBaseAlcoholMl(newX);
    persist();
    syncRatioUI();
  });
  xySlider?.addEventListener('change', () => {
    const base = state.items.find((i) => i.isBase);
    if (base) triggerAutoPour(base.ingredientId, 480);
  });

  document.getElementById('ratio-minus-btn')?.addEventListener('click', () => {
    const newX = Math.max(0, getBaseLiquidTotal() - 15);
    setBaseAlcoholMl(newX);
    persist();
    renderAll(false);
    const mixer = state.items.find((i) => !i.isBase);
    if (mixer) triggerAutoPour(mixer.ingredientId, 520);
  });

  document.getElementById('ratio-plus-btn')?.addEventListener('click', () => {
    const newX = Math.min(FINAL_POUR_ML, getBaseLiquidTotal() + 15);
    setBaseAlcoholMl(newX);
    persist();
    renderAll(false);
    const base = state.items.find((i) => i.isBase);
    if (base) triggerAutoPour(base.ingredientId, 520);
  });
}

function resetAll() {
  clearPourTimer();
  pouringIngId = null;
  state = defaultState();
  persist();
  renderAll(true);
  showToast('Bar table cleared — choose a fresh drink');
}

function boot() {
  document.getElementById('brand-emblem-icon')?.insertAdjacentHTML('beforeend', icon('glass'));
  document.getElementById('modal-close-btn')?.insertAdjacentHTML('beforeend', icon('close'));

  document.getElementById('header-summary-btn')?.addEventListener('click', openSummaryModal);
  document.getElementById('header-reset-btn')?.addEventListener('click', resetAll);
  document.getElementById('modal-close-btn')?.addEventListener('click', () => {
    document.getElementById('summary-modal')?.classList.remove('open');
  });
  document.getElementById('summary-modal')?.addEventListener('click', (e) => {
    if (e.target.id === 'summary-modal') e.target.classList.remove('open');
  });
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') document.getElementById('summary-modal')?.classList.remove('open');
  });

  document.body.addEventListener('click', (e) => {
    const stepBtn = e.target.closest('[data-goto-step]');
    if (stepBtn && !stepBtn.disabled) {
      goToStep(stepBtn.dataset.gotoStep);
      return;
    }

    const dCat = e.target.closest('[data-drink-cat]');
    if (dCat) { state.drinkCat = dCat.dataset.drinkCat; persist(); renderAll(false); return; }

    const pickDrink = e.target.closest('[data-pick-drink]');
    if (pickDrink) { selectDrink(pickDrink.dataset.pickDrink, true); return; }

    const mTab = e.target.closest('[data-mix-tab]');
    if (mTab) { state.mixTab = mTab.dataset.mixTab; persist(); renderAll(false); return; }

    const mCat = e.target.closest('[data-mix-cat]');
    if (mCat) { state.mixCat = mCat.dataset.mixCat; persist(); renderAll(false); return; }

    const xyPreset = e.target.closest('[data-xy-preset]');
    if (xyPreset) {
      const newX = Number(xyPreset.dataset.xyPreset) || 0;
      setBaseAlcoholMl(newX);
      persist();
      renderAll(false);
      const base = state.items.find((i) => i.isBase);
      if (base) triggerAutoPour(base.ingredientId, 600);
      return;
    }

    const addMix = e.target.closest('[data-add-mix]');
    if (addMix) {
      const ing = getIngredient(addMix.dataset.addMix);
      if (ing) {
        if (ing.defaultUnit === 'ml') {
          // Keep x (base) untouched if < 180 ml; otherwise pull x to 60 ml so y = 120 ml
          if (getBaseLiquidTotal() >= FINAL_POUR_ML) {
            setBaseAlcoholMl(60);
          }
          state.items.push({ uid: makeUid(), ingredientId: ing.id, qty: 60, unit: 'ml', isBase: false });
          rebalanceMixersTo(FINAL_POUR_ML - getBaseLiquidTotal());
        } else {
          state.items.push({ uid: makeUid(), ingredientId: ing.id, qty: ing.defaultQty, unit: ing.defaultUnit, isBase: false });
        }
        showToast(`Added ${ing.name}`);
        persist();
        renderAll(false);
        triggerAutoPour(ing.id, 780);
      }
      return;
    }

    const delMix = e.target.closest('[data-del-mix]');
    if (delMix) {
      const idx = Number(delMix.dataset.delMix);
      if (state.items[idx]?.isBase && state.items.filter((i) => i.isBase).length === 1) {
        showToast('Keep at least your base drink — or change it in Step 1');
        return;
      }
      state.items.splice(idx, 1);
      enforceExact180(-1);
      persist();
      renderAll(false);
      return;
    }

    const iceBtn = e.target.closest('[data-set-ice]');
    if (iceBtn) { state.iceId = iceBtn.dataset.setIce; persist(); renderAll(false); return; }

    const srvBtn = e.target.closest('[data-set-serving]');
    if (srvBtn) { state.servingId = srvBtn.dataset.setServing; persist(); renderAll(false); return; }

    const glassBtn = e.target.closest('[data-set-glass]');
    if (glassBtn) { state.glassId = glassBtn.dataset.setGlass; persist(); renderAll(false); return; }

    const gBtn = e.target.closest('[data-toggle-garnish]');
    if (gBtn) {
      const gid = gBtn.dataset.toggleGarnish;
      const idx = state.garnishes.indexOf(gid);
      if (idx >= 0) state.garnishes.splice(idx, 1);
      else if (state.garnishes.length < 3) state.garnishes.push(gid);
      else showToast('Up to 3 garnishes per glass');
      persist();
      renderAll(false);
      return;
    }

    const fCat = e.target.closest('[data-food-cat]');
    if (fCat) { state.foodCat = fCat.dataset.foodCat; persist(); renderAll(false); return; }

    const pickFood = e.target.closest('[data-pick-food]');
    if (pickFood) {
      const id = pickFood.dataset.pickFood;
      const idx = state.selectedFoodIds.indexOf(id);
      if (idx >= 0) {
        state.selectedFoodIds.splice(idx, 1);
        showToast(`Removed ${getFoodItem(id)?.name || 'dish'}`);
      } else {
        state.selectedFoodIds.push(id);
        showToast(`Added ${getFoodItem(id)?.name || 'dish'} to your table`);
      }
      persist();
      renderAll(false);
    }
  });

  document.body.addEventListener('change', (e) => {
    if (e.target.dataset.qtyIdx !== undefined) {
      const idx = Number(e.target.dataset.qtyIdx);
      if (state.items[idx]) {
        state.items[idx].qty = Math.max(0, Number(e.target.value) || 0);
        enforceExact180(idx);
        persist();
        renderAll(false);
        triggerAutoPour(state.items[idx].ingredientId, 520);
      }
    }
    if (e.target.dataset.unitIdx !== undefined) {
      const idx = Number(e.target.dataset.unitIdx);
      if (state.items[idx]) {
        state.items[idx].unit = e.target.value;
        enforceExact180(-1);
        persist();
        renderAll(false);
      }
    }
  });

  renderAll(false);
}

document.addEventListener('DOMContentLoaded', boot);
