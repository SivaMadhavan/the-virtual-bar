/* Drink Compatibility & Flavor Balance Engine
 * Strictly distinguishes:
 *   1. Classic recipe
 *   2. Commonly recognized combination
 *   3. Experimental combination
 *   4. Insufficient compatibility information
 */

import { getIngredient } from '../data/ingredients.js';
import { recipes } from '../data/recipes.js';
import { toMl } from './abv.js';

const RECOGNIZED_PAIRS = [
  { ids: ['whisky', 'soda-water'], label: 'Whisky Soda Highball' },
  { ids: ['japanese-whisky', 'soda-water'], label: 'Japanese Highball' },
  { ids: ['whisky', 'cola'], label: 'Whisky & Cola' },
  { ids: ['whisky', 'ginger-ale'], label: 'Whisky Ginger' },
  { ids: ['whisky', 'still-water'], label: 'Whisky & Water' },
  { ids: ['peated-whisky', 'still-water'], label: 'Peated Scotch & Water' },
  { ids: ['gin', 'tonic-water'], label: 'Gin & Tonic' },
  { ids: ['gin', 'soda-water'], label: 'Gin Rickey / Soda' },
  { ids: ['vodka', 'tonic-water'], label: 'Vodka Tonic' },
  { ids: ['vodka', 'soda-water'], label: 'Vodka Soda' },
  { ids: ['vodka', 'cranberry-juice'], label: 'Cape Codder' },
  { ids: ['vodka', 'orange-juice'], label: 'Screwdriver' },
  { ids: ['vodka', 'ginger-beer'], label: 'Moscow Mule Style' },
  { ids: ['dark-rum', 'cola'], label: 'Rum & Cola' },
  { ids: ['white-rum', 'cola'], label: 'Cuba Libre Style' },
  { ids: ['dark-rum', 'ginger-beer'], label: 'Dark & Stormy Style' },
  { ids: ['white-rum', 'lime-juice'], label: 'Daiquiri Family' },
  { ids: ['tequila', 'orange-juice'], label: 'Tequila Sunrise Family' },
  { ids: ['tequila', 'lime-juice'], label: 'Margarita / Ranch Water Family' },
  { ids: ['tequila', 'grapefruit-juice'], label: 'Paloma Family' },
  { ids: ['mezcal', 'grapefruit-juice'], label: 'Smoky Paloma' },
  { ids: ['campari', 'soda-water'], label: 'Campari Soda' },
  { ids: ['campari', 'orange-juice'], label: 'Garibaldi Style' },
  { ids: ['prosecco', 'orange-juice'], label: 'Mimosa / Bellini Style' },
  { ids: ['sparkling-wine', 'orange-juice'], label: 'Classic Mimosa' },
  { ids: ['red-wine', 'orange-juice'], label: 'Sangria Base' },
  { ids: ['na-botanical', 'tonic-water'], label: 'Zero-Proof Botanical Tonic' },
  { ids: ['na-aperitivo', 'sparkling-water'], label: 'Zero-Proof Aperitivo Spritz' },
  { ids: ['orange-juice', 'soda-water'], label: 'Citrus Cooler / Sunset Spritz' },
  { ids: ['sake', 'sparkling-water'], label: 'Sparkling Sake Highball' },
  { ids: ['soju', 'lemon-soda'], label: 'Crisp Citrus Soju Highball' },
  { ids: ['cognac', 'ginger-ale'], label: 'Cognac Highball' },
];

export function computeFlavorProfile(items = []) {
  const totals = { sweet: 0, bitter: 0, sour: 0, smoky: 0, herbal: 0, spicy: 0 };
  let totalWeight = 0;

  items.forEach((entry) => {
    const ing = getIngredient(entry.ingredientId);
    if (!ing || !ing.flavor) return;
    const ml = Math.max(toMl(entry.qty, entry.unit), entry.unit === 'dashes' ? 6 : 0);
    if (ml <= 0) return;
    // Bitters punch above their volume
    const weight = ing.id === 'angostura-bitters' ? ml * 2.5 : ml;
    Object.keys(totals).forEach((k) => {
      totals[k] += (ing.flavor[k] || 0) * weight;
    });
    totalWeight += weight;
  });

  if (totalWeight === 0) return totals;
  Object.keys(totals).forEach((k) => {
    totals[k] = Math.min(10, Math.round((totals[k] / totalWeight) * 10) / 10);
  });
  return totals;
}

export function evaluateCompatibility(items = []) {
  const uniqueIds = [...new Set(items.map((i) => i.ingredientId).filter(Boolean))];
  const profile = computeFlavorProfile(items);

  if (uniqueIds.length === 0) {
    return {
      tier: 'insufficient',
      label: 'Insufficient compatibility information',
      badgeClass: 'badge-unknown',
      summary: 'Select at least one base beverage or ingredient to evaluate flavor balance and classic matches.',
      guidance: ['Start with a spirit, wine, beer, or zero-proof base on the left.'],
      matchedRecipe: null,
      profile,
    };
  }

  if (uniqueIds.length === 1) {
    const ing = getIngredient(uniqueIds[0]);
    return {
      tier: 'insufficient',
      label: 'Single-ingredient pour',
      badgeClass: 'badge-unknown',
      summary: `Pure ${ing ? ing.name : 'beverage'} serve — add a mixer, modifier, or citrus to unlock combination analysis.`,
      guidance: ['Try adding soda water, tonic, or citrus juice to explore classic ratios.'],
      matchedRecipe: null,
      profile,
    };
  }

  // 1. Exact or high-overlap match to a verified classic recipe
  for (const r of recipes) {
    const rIds = r.ingredients.map((ri) => ri.ingredientId);
    const sameSet = rIds.length === uniqueIds.length && rIds.every((id) => uniqueIds.includes(id));
    if (sameSet) {
      return {
        tier: r.type.toLowerCase().includes('classic') ? 'classic' : 'recognized',
        label: r.type.toLowerCase().includes('classic') ? 'Classic recipe' : 'Commonly recognized combination',
        badgeClass: r.type.toLowerCase().includes('classic') ? 'badge-classic' : 'badge-recognized',
        summary: `Matches the ingredient signature of "${r.name}" (${r.type}).`,
        guidance: buildBalanceTips(profile, items),
        matchedRecipe: r,
        profile,
      };
    }
  }

  // 2. Recognized core pairing
  for (const pair of RECOGNIZED_PAIRS) {
    if (pair.ids.every((id) => uniqueIds.includes(id))) {
      return {
        tier: 'recognized',
        label: 'Commonly recognized combination',
        badgeClass: 'badge-recognized',
        summary: `Built on a widely recognized bar pairing: ${pair.label}. Adjust ratios to tune sweetness, brightness, or dilution.`,
        guidance: buildBalanceTips(profile, items),
        matchedRecipe: null,
        profile,
      };
    }
  }

  // 3. Unusual clashes vs creative experimental build
  const hasMultipleHeavyBases = items.filter((i) => {
    const ing = getIngredient(i.ingredientId);
    return ing && ing.categoryId === 'base';
  }).length >= 3;

  const hasClashingMilkOrBeer =
    uniqueIds.some((id) => ['dark-beer', 'pale-beer', 'wheat-beer'].includes(id)) &&
    uniqueIds.some((id) => ['peated-whisky', 'espresso', 'campari'].includes(id));

  const guidance = buildBalanceTips(profile, items);
  if (hasMultipleHeavyBases) {
    guidance.unshift('Three or more strong bases can compete aromatically — consider reducing secondary base volumes.');
  }
  if (hasClashingMilkOrBeer) {
    guidance.unshift('Strong roasted/bitter pairings over beer can turn harsh; taste in small ratios first.');
  }

  return {
    tier: 'experimental',
    label: 'Experimental combination',
    badgeClass: 'badge-experimental',
    summary: hasClashingMilkOrBeer
      ? 'An unconventional flavor pairing not listed among standard classics — proceed deliberately and balance bitterness with citrus or sweetness.'
      : 'A creative custom combination with no exact classic record in our library. Check the balance cues below.',
    guidance,
    matchedRecipe: null,
    profile,
  };
}

function buildBalanceTips(profile, items) {
  const tips = [];
  if (profile.sour >= 6 && profile.sweet < 3) {
    tips.push('High acidity — a touch of simple syrup, agave, or honey-ginger will round sharp edges.');
  }
  if (profile.sweet >= 7 && profile.sour < 3 && profile.bitter < 3) {
    tips.push('Leans quite sweet — balance with fresh lime, lemon juice, or aromatic bitters.');
  }
  if (profile.bitter >= 6 && profile.sweet < 4) {
    tips.push('Pronounced bitterness — sweet vermouth, orange juice, or soda water will soften the finish.');
  }
  if (profile.smoky >= 6) {
    tips.push('Smoke-forward profile — bright citrus peel or honey notes make a compelling counterpoint.');
  }
  if (items.some((i) => getIngredient(i.ingredientId)?.carbonated)) {
    tips.push('Contains carbonated mixers — build directly in the glass and stir lightly to keep effervescence.');
  }
  if (tips.length === 0) {
    tips.push('Well-proportioned balance across sweetness, bitterness, and brightness.');
  }
  return tips.slice(0, 3);
}

export function suggestCompatibleMixers(selectedIds = []) {
  const set = new Set(selectedIds);
  const picks = new Set();

  if (set.has('whisky') || set.has('japanese-whisky') || set.has('peated-whisky')) {
    ['soda-water', 'lemon-juice', 'honey-ginger-syrup', 'angostura-bitters', 'sweet-vermouth'].forEach((id) => picks.add(id));
  }
  if (set.has('gin') || set.has('na-botanical')) {
    ['tonic-water', 'lime-juice', 'elderflower-syrup', 'dry-vermouth', 'campari'].forEach((id) => picks.add(id));
  }
  if (set.has('tequila') || set.has('mezcal')) {
    ['lime-juice', 'grapefruit-juice', 'soda-water', 'triple-sec', 'agave-syrup'].forEach((id) => picks.add(id));
  }
  if (set.has('white-rum') || set.has('dark-rum')) {
    ['lime-juice', 'ginger-beer', 'pineapple-juice', 'simple-syrup', 'cola'].forEach((id) => picks.add(id));
  }
  if (set.has('vodka')) {
    ['tonic-water', 'ginger-beer', 'cranberry-juice', 'coffee-liqueur', 'lime-juice'].forEach((id) => picks.add(id));
  }
  if (set.has('orange-juice') || set.has('na-citrus')) {
    ['soda-water', 'grenadine', 'lime-juice', 'sparkling-wine', 'na-aperitivo'].forEach((id) => picks.add(id));
  }
  if (picks.size === 0) {
    ['soda-water', 'tonic-water', 'lime-juice', 'ginger-ale', 'orange-juice'].forEach((id) => picks.add(id));
  }

  return [...picks].filter((id) => !set.has(id)).slice(0, 5).map(getIngredient).filter(Boolean);
}
