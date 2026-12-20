/* Estimated ABV & Volume Calculation Engine
 * Formula: ABV = (Sum of ingredient volume * ingredient ABV) / Total liquid volume * 100
 * Accounts for estimated dilution from serving method & ice melt when applicable.
 * Always presented as an ESTIMATE — never a medical or safety indicator.
 */

import { getIngredient, getIce, getServing, quantityUnits } from '../data/ingredients.js';

export function toMl(qty, unitId) {
  const numeric = Math.max(0, Number(qty) || 0);
  const unit = quantityUnits.find((u) => u.id === unitId);
  return unit ? numeric * unit.toMl : 0;
}

export function calculateDrinkMetrics(items = [], iceId = 'cubes', servingId = 'mixed') {
  let baseVolumeMl = 0;
  let pureAlcoholMl = 0;
  let hasCarbonation = false;
  let hasLiquid = false;

  const breakdown = items.map((entry) => {
    const ing = getIngredient(entry.ingredientId);
    if (!ing) return null;
    const ml = toMl(entry.qty, entry.unit);
    const alcMl = ml * (ing.abv / 100);
    baseVolumeMl += ml;
    pureAlcoholMl += alcMl;
    if (ml > 0) hasLiquid = true;
    if (ing.carbonated) hasCarbonation = true;
    return {
      ...entry,
      ingredient: ing,
      ml,
      alcMl,
    };
  }).filter(Boolean);

  if (!hasLiquid || baseVolumeMl <= 0) {
    return {
      baseVolumeMl: 0,
      dilutionMl: 0,
      totalVolumeMl: 0,
      pureAlcoholMl: 0,
      rawAbv: 0,
      estimatedAbv: 0,
      hasCarbonation: false,
      isZeroProof: true,
      dilutionPct: 0,
      breakdown,
      note: 'Add liquid ingredients to compute estimated volume and ABV.',
    };
  }

  const ice = getIce(iceId);
  const serving = getServing(servingId);

  // Use maximum sensible dilution rather than stacking blindly so neat/rocks stay realistic
  let dilutionPct = Math.max(ice.dilution || 0, serving.extraDilution || 0);
  if (serving.id === 'shaken' && ice.id === 'none') dilutionPct = 0.24;
  if (serving.id === 'stirred' && ice.id === 'none') dilutionPct = 0.18;
  if (serving.id === 'neat') dilutionPct = 0;

  // Carbonated drinks are typically built gently rather than heavily diluted
  if (hasCarbonation && serving.id !== 'shaken') {
    dilutionPct = Math.min(dilutionPct, 0.12);
  }

  const dilutionMl = Math.round(baseVolumeMl * dilutionPct);
  const totalVolumeMl = baseVolumeMl + dilutionMl;
  const rawAbv = (pureAlcoholMl / baseVolumeMl) * 100;
  const estimatedAbv = (pureAlcoholMl / totalVolumeMl) * 100;

  return {
    baseVolumeMl: Math.round(baseVolumeMl),
    dilutionMl,
    totalVolumeMl: Math.round(totalVolumeMl),
    pureAlcoholMl: Number(pureAlcoholMl.toFixed(1)),
    rawAbv: Number(rawAbv.toFixed(1)),
    estimatedAbv: Number(estimatedAbv.toFixed(1)),
    hasCarbonation,
    isZeroProof: pureAlcoholMl < 0.05,
    dilutionPct: Math.round(dilutionPct * 100),
    breakdown,
    note: dilutionMl > 0
      ? `Estimate includes ~${Math.round(dilutionPct * 100)}% dilution (${dilutionMl} ml) from ${serving.name.toLowerCase()} & ${ice.name.toLowerCase()}.`
      : 'Estimate assumes minimal or no melt dilution.',
  };
}

export function formatAbv(abv) {
  if (!abv || abv <= 0.05) return '0.0%';
  return `${Number(abv).toFixed(1)}%`;
}

export function getStrengthLabel(abv) {
  if (!abv || abv <= 0.1) return 'Zero-Proof';
  if (abv < 8) return 'Light / Low-ABV';
  if (abv < 18) return 'Medium Strength';
  if (abv < 28) return 'Spirit-Forward';
  return 'Strong / Neat Pour';
}
