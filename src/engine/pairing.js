/* Culinary Food Pairing Engine
 * Works bidirectionally: beverage/custom drink → foods, and food → beverages.
 * Combines curated pairing records with flavor-profile complementarity scoring.
 */

import { foodItems, curatedPairings } from '../data/food.js';
import { beverageProducts } from '../data/catalog.js';

function scorePairing(drinkProfile, food) {
  const f = food.flavorProfile;
  let score = 55;
  const reasons = [];

  // Bright citrus/acidity slices through richness & crisp fried foods
  if (drinkProfile.sour >= 4 && f.richness >= 6) {
    score += 18;
    reasons.push('crisp acidity cuts cleanly through rich, savory textures');
  }
  // Sweetness or gentle malt softens spicy heat
  if (drinkProfile.sweet >= 4 && f.spicy >= 5) {
    score += 16;
    reasons.push('subtle sweetness cools warming chili spice');
  }
  // Bitterness refreshes palate after creamy/fatty cheese or fried bites
  if (drinkProfile.bitter >= 4 && f.richness >= 7) {
    score += 17;
    reasons.push('refined bitterness resets the palate after rich bites');
  }
  // Smoky drinks echo charred/grilled dishes
  if (drinkProfile.smoky >= 4 && f.smoky >= 5) {
    score += 19;
    reasons.push('shared smoky notes mirror char-grilled aromatics');
  }
  // Herbal botanicals amplify herb-marinated dishes
  if (drinkProfile.herbal >= 5 && f.herbal >= 4) {
    score += 15;
    reasons.push('botanical herbal character lifts fresh aromatics in the dish');
  }
  // Spice echoes spice lightly
  if (drinkProfile.spicy >= 4 && f.spicy >= 4) {
    score += 10;
    reasons.push('gentle spice brings out warm seasoning layers');
  }
  // Chocolate / coffee harmony
  if (drinkProfile.bitter >= 5 && f.bitter >= 5 && f.sweet >= 5) {
    score += 14;
    reasons.push('roasted cacao notes echo bitter-sweet depth');
  }
  // Gentle balance fallback for delicate drinks
  if (drinkProfile.smoky <= 2 && drinkProfile.bitter <= 2 && f.spicy <= 3 && f.richness <= 6) {
    score += 12;
    reasons.push('delicate drink notes avoid overpowering lighter flavors');
  }

  // Slight penalty if fiery spice clashes with delicate high-tannin/very bitter build
  if (drinkProfile.bitter >= 8 && f.spicy >= 8) {
    score -= 12;
  }

  return {
    score: Math.max(40, Math.min(98, score)),
    reason: reasons.length > 0
      ? `Recommended because ${reasons.slice(0, 2).join(' and ')}.`
      : 'Versatile textural contrast suitable for relaxed lounge tasting.',
  };
}

export function getFoodPairingsForDrink(profile, beverageId = null, limit = 4) {
  const curated = beverageId ? curatedPairings.find((p) => p.beverageId === beverageId) : null;

  return foodItems
    .map((food) => {
      const scored = scorePairing(profile || {}, food);
      const isCurated = curated && curated.foodIds.includes(food.id);
      return {
        food,
        score: isCurated ? Math.min(99, scored.score + 18) : scored.score,
        verified: Boolean(isCurated),
        reason: isCurated ? curated.reason : scored.reason,
      };
    })
    .sort((a, b) => b.score - a.score)
    .slice(0, limit);
}

export function getDrinkPairingsForFood(food, limit = 4) {
  return beverageProducts
    .map((bev) => {
      const curated = curatedPairings.find((p) => p.beverageId === bev.id && p.foodIds.includes(food.id));
      const scored = scorePairing(bev.flavorProfile, food);
      return {
        beverage: bev,
        score: curated ? Math.min(99, scored.score + 18) : scored.score,
        verified: Boolean(curated),
        reason: curated ? curated.reason : scored.reason,
      };
    })
    .sort((a, b) => b.score - a.score)
    .slice(0, limit);
}
