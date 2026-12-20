/* Separate Ingredient, Ice, Garnish, Glassware & Serving Entities */

export const ingredientCategories = [
  { id: 'base', label: 'Base Spirits & Brews' },
  { id: 'na-base', label: 'Zero-Proof Bases' },
  { id: 'liqueur', label: 'Liqueurs & Modifiers' },
  { id: 'mixer', label: 'Mixers & Waters' },
  { id: 'juice', label: 'Juices & Citrus' },
  { id: 'syrup', label: 'Syrups, Bitters & Sweeteners' },
];

export const ingredients = [
  // Base Spirits & Brews
  { id: 'whisky', name: 'Whisky / Bourbon', categoryId: 'base', abv: 40, color: '#C6822F', opacity: 0.78, density: 0.94, flavor: { sweet: 5, bitter: 2, sour: 1, smoky: 2, herbal: 1, spicy: 4 }, defaultQty: 60, defaultUnit: 'ml', tags: ['oak', 'vanilla', 'warm'] },
  { id: 'peated-whisky', name: 'Peated Islay Whisky', categoryId: 'base', abv: 43, color: '#B8762A', opacity: 0.8, density: 0.94, flavor: { sweet: 3, bitter: 4, sour: 1, smoky: 10, herbal: 3, spicy: 5 }, defaultQty: 45, defaultUnit: 'ml', tags: ['smoky', 'peaty'] },
  { id: 'japanese-whisky', name: 'Japanese Whisky', categoryId: 'base', abv: 43, color: '#DDA94B', opacity: 0.72, density: 0.94, flavor: { sweet: 5, bitter: 2, sour: 2, smoky: 2, herbal: 4, spicy: 3 }, defaultQty: 45, defaultUnit: 'ml', tags: ['floral', 'balanced'] },
  { id: 'vodka', name: 'Vodka', categoryId: 'base', abv: 40, color: '#EEF2F3', opacity: 0.25, density: 0.94, flavor: { sweet: 1, bitter: 0, sour: 0, smoky: 0, herbal: 0, spicy: 1 }, defaultQty: 45, defaultUnit: 'ml', tags: ['clean', 'neutral'] },
  { id: 'gin', name: 'London Dry Gin', categoryId: 'base', abv: 42, color: '#E8EFEF', opacity: 0.28, density: 0.94, flavor: { sweet: 1, bitter: 3, sour: 2, smoky: 0, herbal: 9, spicy: 3 }, defaultQty: 45, defaultUnit: 'ml', tags: ['juniper', 'herbal'] },
  { id: 'white-rum', name: 'White Rum', categoryId: 'base', abv: 40, color: '#F0EFE6', opacity: 0.28, density: 0.94, flavor: { sweet: 5, bitter: 0, sour: 0, smoky: 0, herbal: 1, spicy: 1 }, defaultQty: 60, defaultUnit: 'ml', tags: ['clean', 'sugarcane'] },
  { id: 'dark-rum', name: 'Aged Dark Rum', categoryId: 'base', abv: 40, color: '#A55724', opacity: 0.85, density: 0.96, flavor: { sweet: 7, bitter: 2, sour: 0, smoky: 3, herbal: 1, spicy: 5 }, defaultQty: 60, defaultUnit: 'ml', tags: ['molasses', 'spiced'] },
  { id: 'tequila', name: 'Blanco Tequila', categoryId: 'base', abv: 40, color: '#F0F1E6', opacity: 0.3, density: 0.94, flavor: { sweet: 3, bitter: 2, sour: 2, smoky: 1, herbal: 5, spicy: 4 }, defaultQty: 60, defaultUnit: 'ml', tags: ['agave', 'pepper'] },
  { id: 'mezcal', name: 'Artisanal Mezcal', categoryId: 'base', abv: 42, color: '#EAE9DF', opacity: 0.32, density: 0.94, flavor: { sweet: 3, bitter: 3, sour: 2, smoky: 9, herbal: 5, spicy: 4 }, defaultQty: 45, defaultUnit: 'ml', tags: ['smoky', 'agave'] },
  { id: 'cognac', name: 'Cognac / Brandy', categoryId: 'base', abv: 40, color: '#AA5924', opacity: 0.82, density: 0.95, flavor: { sweet: 6, bitter: 2, sour: 2, smoky: 2, herbal: 1, spicy: 5 }, defaultQty: 45, defaultUnit: 'ml', tags: ['oak', 'fruit'] },
  { id: 'sparkling-wine', name: 'Champagne / Cava', categoryId: 'base', abv: 12, color: '#E8DA9F', opacity: 0.55, density: 0.99, carbonated: true, flavor: { sweet: 2, bitter: 1, sour: 6, smoky: 0, herbal: 1, spicy: 1 }, defaultQty: 90, defaultUnit: 'ml', tags: ['bubbly', 'dry'] },
  { id: 'prosecco', name: 'Prosecco', categoryId: 'base', abv: 11, color: '#ECE3B4', opacity: 0.52, density: 0.99, carbonated: true, flavor: { sweet: 4, bitter: 1, sour: 5, smoky: 0, herbal: 1, spicy: 0 }, defaultQty: 90, defaultUnit: 'ml', tags: ['bubbly', 'floral'] },
  { id: 'red-wine', name: 'Red Wine', categoryId: 'base', abv: 13.5, color: '#6E1E28', opacity: 0.92, density: 0.99, flavor: { sweet: 2, bitter: 4, sour: 5, smoky: 1, herbal: 3, spicy: 2 }, defaultQty: 120, defaultUnit: 'ml', tags: ['berry', 'tannin'] },
  { id: 'white-wine', name: 'White Wine', categoryId: 'base', abv: 12.5, color: '#E5DFAD', opacity: 0.48, density: 0.99, flavor: { sweet: 2, bitter: 1, sour: 7, smoky: 0, herbal: 3, spicy: 0 }, defaultQty: 120, defaultUnit: 'ml', tags: ['crisp', 'mineral'] },
  { id: 'pale-beer', name: 'Lager / IPA', categoryId: 'base', abv: 5.2, color: '#DDA742', opacity: 0.72, density: 1.01, carbonated: true, flavor: { sweet: 3, bitter: 5, sour: 1, smoky: 0, herbal: 3, spicy: 1 }, defaultQty: 180, defaultUnit: 'ml', tags: ['malty', 'hoppy'] },
  { id: 'wheat-beer', name: 'Belgian Wheat Beer', categoryId: 'base', abv: 4.9, color: '#E0B964', opacity: 0.78, density: 1.01, carbonated: true, flavor: { sweet: 4, bitter: 2, sour: 3, smoky: 0, herbal: 4, spicy: 3 }, defaultQty: 180, defaultUnit: 'ml', tags: ['hazy', 'citrus'] },
  { id: 'dark-beer', name: 'Dry Stout', categoryId: 'base', abv: 4.2, color: '#241B17', opacity: 0.96, density: 1.01, carbonated: true, flavor: { sweet: 3, bitter: 6, sour: 1, smoky: 4, herbal: 1, spicy: 1 }, defaultQty: 180, defaultUnit: 'ml', tags: ['roasted', 'coffee'] },
  { id: 'sake', name: 'Junmai Daiginjo Sake', categoryId: 'base', abv: 16, color: '#F0F2EA', opacity: 0.3, density: 0.99, flavor: { sweet: 4, bitter: 1, sour: 2, smoky: 0, herbal: 2, spicy: 0 }, defaultQty: 60, defaultUnit: 'ml', tags: ['delicate', 'floral'] },
  { id: 'soju', name: 'Korean Soju', categoryId: 'base', abv: 16.5, color: '#F2F4F4', opacity: 0.25, density: 0.98, flavor: { sweet: 3, bitter: 0, sour: 0, smoky: 0, herbal: 1, spicy: 1 }, defaultQty: 60, defaultUnit: 'ml', tags: ['clean', 'light'] },
  { id: 'apple-cider', name: 'Orchard Cider', categoryId: 'base', abv: 4.8, color: '#E2BA5A', opacity: 0.62, density: 1.01, carbonated: true, flavor: { sweet: 5, bitter: 2, sour: 4, smoky: 0, herbal: 1, spicy: 0 }, defaultQty: 150, defaultUnit: 'ml', tags: ['apple', 'crisp'] },

  // Zero-Proof Bases
  { id: 'na-botanical', name: 'Botanical NA Spirit (0%)', categoryId: 'na-base', abv: 0, color: '#E5EFE8', opacity: 0.3, density: 1.0, flavor: { sweet: 1, bitter: 2, sour: 2, smoky: 0, herbal: 9, spicy: 2 }, defaultQty: 50, defaultUnit: 'ml', tags: ['zero-proof', 'herbal'] },
  { id: 'na-aperitivo', name: 'NA Bitter Aperitivo (0%)', categoryId: 'na-base', abv: 0, color: '#D65A31', opacity: 0.78, density: 1.04, flavor: { sweet: 5, bitter: 7, sour: 3, smoky: 0, herbal: 5, spicy: 1 }, defaultQty: 50, defaultUnit: 'ml', tags: ['zero-proof', 'bitter'] },
  { id: 'na-citrus', name: 'Cold-Pressed Citrus Base (0%)', categoryId: 'na-base', abv: 0, color: '#E6A13B', opacity: 0.72, density: 1.03, flavor: { sweet: 5, bitter: 1, sour: 5, smoky: 0, herbal: 2, spicy: 0 }, defaultQty: 60, defaultUnit: 'ml', tags: ['zero-proof', 'citrus'] },
  { id: 'hibiscus-tea', name: 'Chilled Hibiscus Infusion', categoryId: 'na-base', abv: 0, color: '#9E1F3F', opacity: 0.85, density: 1.0, flavor: { sweet: 2, bitter: 2, sour: 6, smoky: 0, herbal: 5, spicy: 1 }, defaultQty: 90, defaultUnit: 'ml', tags: ['zero-proof', 'floral'] },

  // Liqueurs & Modifiers
  { id: 'campari', name: 'Campari', categoryId: 'liqueur', abv: 25, color: '#C72B2E', opacity: 0.84, density: 1.07, flavor: { sweet: 5, bitter: 10, sour: 2, smoky: 0, herbal: 8, spicy: 3 }, defaultQty: 30, defaultUnit: 'ml', tags: ['bitter', 'aperitivo'] },
  { id: 'sweet-vermouth', name: 'Sweet Vermouth', categoryId: 'liqueur', abv: 16, color: '#6E2421', opacity: 0.85, density: 1.04, flavor: { sweet: 7, bitter: 4, sour: 2, smoky: 0, herbal: 7, spicy: 4 }, defaultQty: 30, defaultUnit: 'ml', tags: ['herbal', 'fortified'] },
  { id: 'dry-vermouth', name: 'Dry Vermouth', categoryId: 'liqueur', abv: 17, color: '#E8E6CE', opacity: 0.35, density: 0.99, flavor: { sweet: 1, bitter: 3, sour: 3, smoky: 0, herbal: 7, spicy: 2 }, defaultQty: 15, defaultUnit: 'ml', tags: ['dry', 'herbal'] },
  { id: 'triple-sec', name: 'Triple Sec / Cointreau', categoryId: 'liqueur', abv: 40, color: '#F2EFE6', opacity: 0.32, density: 1.04, flavor: { sweet: 7, bitter: 2, sour: 3, smoky: 0, herbal: 2, spicy: 1 }, defaultQty: 25, defaultUnit: 'ml', tags: ['orange', 'sweet'] },
  { id: 'coffee-liqueur', name: 'Coffee Liqueur', categoryId: 'liqueur', abv: 20, color: '#2B1B15', opacity: 0.95, density: 1.11, flavor: { sweet: 8, bitter: 5, sour: 0, smoky: 2, herbal: 0, spicy: 1 }, defaultQty: 30, defaultUnit: 'ml', tags: ['coffee', 'rich'] },
  { id: 'espresso', name: 'Fresh Espresso (0%)', categoryId: 'liqueur', abv: 0, color: '#261712', opacity: 0.96, density: 1.0, flavor: { sweet: 1, bitter: 8, sour: 2, smoky: 3, herbal: 0, spicy: 1 }, defaultQty: 30, defaultUnit: 'ml', tags: ['coffee', 'bitter'] },

  // Mixers & Waters
  { id: 'soda-water', name: 'Soda Water', categoryId: 'mixer', abv: 0, color: '#E4ECEE', opacity: 0.25, density: 1.0, carbonated: true, flavor: { sweet: 0, bitter: 1, sour: 1, smoky: 0, herbal: 0, spicy: 0 }, defaultQty: 90, defaultUnit: 'ml', tags: ['bubbly', 'crisp'] },
  { id: 'tonic-water', name: 'Tonic Water', categoryId: 'mixer', abv: 0, color: '#E6EEEE', opacity: 0.28, density: 1.03, carbonated: true, flavor: { sweet: 5, bitter: 6, sour: 2, smoky: 0, herbal: 3, spicy: 0 }, defaultQty: 120, defaultUnit: 'ml', tags: ['bubbly', 'quinine'] },
  { id: 'still-water', name: 'Chilled Still Water', categoryId: 'mixer', abv: 0, color: '#E7EEF0', opacity: 0.2, density: 1.0, flavor: { sweet: 0, bitter: 0, sour: 0, smoky: 0, herbal: 0, spicy: 0 }, defaultQty: 30, defaultUnit: 'ml', tags: ['dilution', 'soft'] },
  { id: 'sparkling-water', name: 'Sparkling Mineral Water', categoryId: 'mixer', abv: 0, color: '#E7EEF2', opacity: 0.24, density: 1.0, carbonated: true, flavor: { sweet: 0, bitter: 0, sour: 1, smoky: 0, herbal: 0, spicy: 0 }, defaultQty: 90, defaultUnit: 'ml', tags: ['bubbly', 'mineral'] },
  { id: 'cola', name: 'Cola', categoryId: 'mixer', abv: 0, color: '#331D15', opacity: 0.92, density: 1.04, carbonated: true, flavor: { sweet: 8, bitter: 1, sour: 2, smoky: 0, herbal: 2, spicy: 3 }, defaultQty: 120, defaultUnit: 'ml', tags: ['sweet', 'spiced'] },
  { id: 'lemon-soda', name: 'Lemon-Lime Soda', categoryId: 'mixer', abv: 0, color: '#EBF2E4', opacity: 0.3, density: 1.04, carbonated: true, flavor: { sweet: 7, bitter: 0, sour: 4, smoky: 0, herbal: 0, spicy: 0 }, defaultQty: 100, defaultUnit: 'ml', tags: ['citrus', 'sweet'] },
  { id: 'ginger-ale', name: 'Ginger Ale', categoryId: 'mixer', abv: 0, color: '#D9B15E', opacity: 0.45, density: 1.04, carbonated: true, flavor: { sweet: 6, bitter: 1, sour: 2, smoky: 0, herbal: 1, spicy: 4 }, defaultQty: 100, defaultUnit: 'ml', tags: ['ginger', 'bubbly'] },
  { id: 'ginger-beer', name: 'Spicy Ginger Beer', categoryId: 'mixer', abv: 0, color: '#E0C684', opacity: 0.6, density: 1.05, carbonated: true, flavor: { sweet: 6, bitter: 2, sour: 3, smoky: 0, herbal: 2, spicy: 8 }, defaultQty: 120, defaultUnit: 'ml', tags: ['ginger', 'fiery'] },

  // Juices & Citrus
  { id: 'orange-juice', name: 'Orange Juice', categoryId: 'juice', abv: 0, color: '#EA9028', opacity: 0.88, density: 1.05, flavor: { sweet: 7, bitter: 1, sour: 4, smoky: 0, herbal: 0, spicy: 0 }, defaultQty: 60, defaultUnit: 'ml', tags: ['citrus', 'sweet'] },
  { id: 'pineapple-juice', name: 'Pineapple Juice', categoryId: 'juice', abv: 0, color: '#E7C142', opacity: 0.85, density: 1.05, flavor: { sweet: 8, bitter: 0, sour: 5, smoky: 0, herbal: 0, spicy: 0 }, defaultQty: 60, defaultUnit: 'ml', tags: ['tropical', 'sweet'] },
  { id: 'cranberry-juice', name: 'Cranberry Juice', categoryId: 'juice', abv: 0, color: '#A31C32', opacity: 0.82, density: 1.04, flavor: { sweet: 5, bitter: 3, sour: 7, smoky: 0, herbal: 0, spicy: 0 }, defaultQty: 45, defaultUnit: 'ml', tags: ['tart', 'berry'] },
  { id: 'grapefruit-juice', name: 'Ruby Grapefruit Juice', categoryId: 'juice', abv: 0, color: '#DF6E66', opacity: 0.78, density: 1.04, flavor: { sweet: 4, bitter: 5, sour: 6, smoky: 0, herbal: 1, spicy: 0 }, defaultQty: 60, defaultUnit: 'ml', tags: ['citrus', 'bitter'] },
  { id: 'lemon-juice', name: 'Fresh Lemon Juice', categoryId: 'juice', abv: 0, color: '#ECE393', opacity: 0.6, density: 1.03, flavor: { sweet: 1, bitter: 1, sour: 10, smoky: 0, herbal: 0, spicy: 0 }, defaultQty: 25, defaultUnit: 'ml', tags: ['sour', 'citrus'] },
  { id: 'lime-juice', name: 'Fresh Lime Juice', categoryId: 'juice', abv: 0, color: '#CFE088', opacity: 0.56, density: 1.03, flavor: { sweet: 1, bitter: 1, sour: 10, smoky: 0, herbal: 1, spicy: 0 }, defaultQty: 25, defaultUnit: 'ml', tags: ['sour', 'lime'] },
  { id: 'yuzu-juice', name: 'Yuzu Citrus Juice', categoryId: 'juice', abv: 0, color: '#EAE199', opacity: 0.52, density: 1.03, flavor: { sweet: 2, bitter: 2, sour: 9, smoky: 0, herbal: 4, spicy: 1 }, defaultQty: 20, defaultUnit: 'ml', tags: ['citrus', 'floral'] },

  // Syrups, Bitters & Sweeteners
  { id: 'simple-syrup', name: 'Simple Syrup', categoryId: 'syrup', abv: 0, color: '#F2EEE2', opacity: 0.25, density: 1.2, flavor: { sweet: 10, bitter: 0, sour: 0, smoky: 0, herbal: 0, spicy: 0 }, defaultQty: 15, defaultUnit: 'ml', tags: ['sweet'] },
  { id: 'honey-ginger-syrup', name: 'Honey-Ginger Syrup', categoryId: 'syrup', abv: 0, color: '#D39738', opacity: 0.65, density: 1.25, flavor: { sweet: 9, bitter: 0, sour: 1, smoky: 0, herbal: 2, spicy: 6 }, defaultQty: 20, defaultUnit: 'ml', tags: ['sweet', 'ginger'] },
  { id: 'elderflower-syrup', name: 'Elderflower Cordial', categoryId: 'syrup', abv: 0, color: '#EEE7B8', opacity: 0.42, density: 1.15, flavor: { sweet: 8, bitter: 0, sour: 2, smoky: 0, herbal: 6, spicy: 0 }, defaultQty: 20, defaultUnit: 'ml', tags: ['floral', 'sweet'] },
  { id: 'grenadine', name: 'Pomegranate Grenadine', categoryId: 'syrup', abv: 0, color: '#B51D2B', opacity: 0.9, density: 1.28, flavor: { sweet: 10, bitter: 1, sour: 2, smoky: 0, herbal: 0, spicy: 0 }, defaultQty: 15, defaultUnit: 'ml', tags: ['ruby', 'sweet'] },
  { id: 'orgeat', name: 'Orgeat Almond Syrup', categoryId: 'syrup', abv: 0, color: '#E8DEC8', opacity: 0.85, density: 1.22, flavor: { sweet: 9, bitter: 1, sour: 0, smoky: 0, herbal: 2, spicy: 0 }, defaultQty: 15, defaultUnit: 'ml', tags: ['nutty', 'floral'] },
  { id: 'agave-syrup', name: 'Agave Nectar', categoryId: 'syrup', abv: 0, color: '#D7A84E', opacity: 0.55, density: 1.22, flavor: { sweet: 9, bitter: 0, sour: 0, smoky: 0, herbal: 1, spicy: 0 }, defaultQty: 15, defaultUnit: 'ml', tags: ['sweet', 'agave'] },
  { id: 'angostura-bitters', name: 'Aromatic Bitters', categoryId: 'syrup', abv: 44.7, color: '#702A18', opacity: 0.9, density: 1.0, flavor: { sweet: 1, bitter: 10, sour: 0, smoky: 1, herbal: 8, spicy: 9 }, defaultQty: 2, defaultUnit: 'dashes', tags: ['bitter', 'spice'] },
];

export const iceOptions = [
  { id: 'none', name: 'No Ice', subtitle: 'Served up or neat', dilution: 0 },
  { id: 'cubes', name: 'Regular Ice Cubes', subtitle: 'Balanced chill & crispness', dilution: 0.14 },
  { id: 'extra', name: 'Extra Ice', subtitle: 'Tall highball dilution control', dilution: 0.18 },
  { id: 'crushed', name: 'Crushed Ice', subtitle: 'Fast chill, lush texture', dilution: 0.25 },
  { id: 'large-cube', name: 'Large Ice Cube', subtitle: 'Slow melt for spirits', dilution: 0.08 },
  { id: 'sphere', name: 'Ice Sphere', subtitle: 'Minimal surface area, slow dilution', dilution: 0.07 },
  { id: 'flavored', name: 'Citrus-Herb Ice', subtitle: 'Botanical infused slow melt', dilution: 0.1 },
];

export const servingStyles = [
  { id: 'neat', name: 'Neat', desc: 'Unchilled, undiluted pure pour.', allowedIce: ['none'], extraDilution: 0 },
  { id: 'rocks', name: 'On the Rocks', desc: 'Poured directly over ice.', allowedIce: ['cubes', 'extra', 'large-cube', 'sphere', 'flavored'], extraDilution: 0.05 },
  { id: 'water', name: 'With Water', desc: 'Opened gently with chilled still water.', allowedIce: ['none', 'cubes', 'large-cube', 'sphere'], extraDilution: 0 },
  { id: 'soda', name: 'With Soda', desc: 'Lengthened & effervescent highball.', allowedIce: ['cubes', 'extra', 'flavored'], extraDilution: 0.04 },
  { id: 'mixed', name: 'Built / Mixed', desc: 'Combined gently in the serving glass.', allowedIce: ['cubes', 'extra', 'crushed', 'large-cube', 'flavored'], extraDilution: 0.06 },
  { id: 'stirred', name: 'Stirred', desc: 'Silky, clear, spirit-forward chill.', allowedIce: ['none', 'large-cube', 'sphere'], extraDilution: 0.18 },
  { id: 'shaken', name: 'Shaken', desc: 'Aerated, bright & sharply chilled.', allowedIce: ['none', 'cubes', 'crushed'], extraDilution: 0.26 },
  { id: 'layered', name: 'Layered', desc: 'Floated strata by density.', allowedIce: ['none', 'cubes', 'large-cube'], extraDilution: 0.02 },
];

export const garnishOptions = [
  { id: 'lemon', name: 'Lemon Twist', color: '#EBD35E' },
  { id: 'lime', name: 'Lime Wheel', color: '#7BB65B' },
  { id: 'orange', name: 'Orange Slice', color: '#E88B2E' },
  { id: 'mint', name: 'Mint Sprig', color: '#5D9B66' },
  { id: 'cherry', name: 'Maraschino Cherry', color: '#B02533' },
  { id: 'cucumber', name: 'Cucumber Ribbon', color: '#6FB079' },
  { id: 'rosemary', name: 'Rosemary Sprig', color: '#5F7F5A' },
  { id: 'olive', name: 'Green Olive', color: '#8A9A5B' },
];

export const glasswareOptions = [
  { id: 'whisky', name: 'Whisky / Rocks', capacityMl: 300, note: 'Old Fashioned & neat pours' },
  { id: 'highball', name: 'Highball', capacityMl: 350, note: 'Spirits + soda or tonic' },
  { id: 'collins', name: 'Collins / Tall', capacityMl: 400, note: 'Long citrus & mocktails' },
  { id: 'martini', name: 'Martini', capacityMl: 210, note: 'Crisp stirred classics' },
  { id: 'coupe', name: 'Coupe', capacityMl: 200, note: 'Shaken sours & bubbly' },
  { id: 'wine', name: 'Wine Glass', capacityMl: 420, note: 'Wines, sake & spritzes' },
  { id: 'flute', name: 'Champagne Flute', capacityMl: 220, note: 'Sparkling celebrations' },
  { id: 'shot', name: 'Shot Glass', capacityMl: 60, note: 'Chilled neat pours' },
];

export const quantityUnits = [
  { id: 'ml', label: 'ml', toMl: 1 },
  { id: 'oz', label: 'oz', toMl: 29.5735 },
  { id: 'dashes', label: 'dashes', toMl: 0.9 },
  { id: 'tsp', label: 'tsp', toMl: 5 },
  { id: 'tbsp', label: 'tbsp', toMl: 15 },
  { id: 'pieces', label: 'pcs', toMl: 0 },
  { id: 'slices', label: 'slices', toMl: 0 },
];

export function getIngredient(id) {
  return ingredients.find((i) => i.id === id) || null;
}

export function getIce(id) {
  return iceOptions.find((i) => i.id === id) || iceOptions[1];
}

export function getServing(id) {
  return servingStyles.find((s) => s.id === id) || servingStyles[4];
}

export function getGlass(id) {
  return glasswareOptions.find((g) => g.id === id) || glasswareOptions[0];
}

export function getGarnish(id) {
  return garnishOptions.find((g) => g.id === id) || null;
}
