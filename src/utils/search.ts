import { Product, Store } from '../types';

const SYNONYM_GROUPS: string[][] = [
  ['jewelry', 'jewellery', 'gold', 'diamond', 'necklace', 'ring', 'earring', 'bangle', 'bracelet'],
  ['clothes', 'clothing', 'apparel', 'wear', 'outfit', 'dress', 'suit', 'kurta', 'shirt', 'hoodie'],
  ['perfume', 'perfumes', 'fragrance', 'oud', 'scent', 'attar', 'spray'],
  ['phone', 'mobile', 'smartphone', 'iphone', 'android'],
  ['shoe', 'shoes', 'sneaker', 'sneakers', 'footwear', 'sandal', 'heel'],
  ['bag', 'bags', 'handbag', 'purse', 'wallet', 'tote'],
  ['watch', 'watches', 'timepiece', 'smartwatch'],
  ['toy', 'toys', 'teddy', 'plush', 'doll', 'game', 'kids'],
  ['cafe', 'food', 'burger', 'pizza', 'pasta', 'wrap', 'fries', 'drink', 'combo', 'munchers'],
  ['grocery', 'fresh', 'fruit', 'vegetable', 'rice', 'oil', 'snacks', 'cash'],
  ['home', 'kitchen', 'crockery', 'cookware', 'appliance', 'bedding', 'decor', 'linen'],
  ['beauty', 'makeup', 'skincare', 'lipstick', 'cosmetic', 'cream', 'serum'],
  ['electronics', 'tech', 'headphone', 'headphones', 'earbuds', 'laptop', 'gadget', 'tv'],
];

function stemWord(word: string): string {
  if (word.length > 4 && word.endsWith('ies')) {
    return word.slice(0, -3) + 'y';
  }
  if (word.length > 4 && (word.endsWith('ches') || word.endsWith('shes') || word.endsWith('xes') || word.endsWith('zes') || word.endsWith('ses'))) {
    return word.slice(0, -2);
  }
  if (word.length > 3 && word.endsWith('s') && !word.endsWith('ss')) {
    return word.slice(0, -1);
  }
  return word;
}

function getTokenVariants(token: string): string[] {
  const variants = new Set<string>([token]);
  const stemmed = stemWord(token);
  variants.add(stemmed);

  // Common UK/US spelling swaps
  if (token === 'jewellery') variants.add('jewelry');
  if (token === 'jewelry') variants.add('jewellery');
  if (token === 'colour') variants.add('color');
  if (token === 'color') variants.add('colour');

  // If the user typed a broad category alias, allow related terms only when exact/stemmed doesn't match
  for (const group of SYNONYM_GROUPS) {
    if (group.includes(token) || group.includes(stemmed)) {
      if (
        (token === 'jewellery' || token === 'jewelry') ||
        (token === 'fragrance' || token === 'scent' || token === 'oud') ||
        (token === 'footwear' || token === 'sneaker' || token === 'sneakers') ||
        (token === 'clothing' || token === 'apparel') ||
        (token === 'cosmetic' || token === 'cosmetics')
      ) {
        group.forEach((g) => variants.add(g));
      }
    }
  }

  return Array.from(variants);
}

export function matchesTextSearch(fields: Array<string | number | undefined | null>, rawQuery: string): boolean {
  const trimmed = rawQuery.trim().toLowerCase();
  if (!trimmed) return true;

  const haystack = fields
    .filter((f) => f !== undefined && f !== null && String(f).trim() !== '')
    .map((f) => String(f).toLowerCase())
    .join(' ');

  const tokens = trimmed.split(/\s+/).filter(Boolean);
  return tokens.every((token) => {
    const variants = getTokenVariants(token);
    return variants.some((v) => haystack.includes(v));
  });
}

export function matchesProductSearch(product: Product, rawQuery: string): boolean {
  const attrValues = product.attributes ? Object.values(product.attributes) : [];
  return matchesTextSearch(
    [
      product.name,
      product.category,
      product.storeName,
      product.description,
      product.slug,
      ...attrValues,
    ],
    rawQuery
  );
}

export function matchesStoreSearch(store: Store, rawQuery: string): boolean {
  return matchesTextSearch([store.name, store.category, store.description], rawQuery);
}
