export const WOMEN_CATEGORIES = [
  'Earrings',
  'Necklace Sets',
  'Mangalsutra',
  'Bangles',
  'Bracelets',
  'Rings',
  'Anklets',
  'Bridal Jewellery',
  'Kundan Jewellery',
  'Traditional Jewellery',
  'Western Jewellery',
  'Pendant Sets',
] as const;

export const MEN_CATEGORIES = [
  "Men's Chains",
  'Bracelets',
  'Rings',
  'Pendants',
  'Kada',
  "Men's Earrings",
  'Stylish Necklaces',
  'Couple Accessories',
] as const;

export const JEWELLERY_STYLES = [
  'All',
  'Traditional',
  'Bridal',
  'Kundan',
  'Western',
  'Minimalist',
  'Royal',
] as const;

export const COLOR_FILTERS = [
  'All',
  'Gold',
  'Antique Gold',
  'Rose Gold',
  'Black',
  'Silver',
  'Pearl',
] as const;

export const ADMIN_IMAGE_PRESETS = [
  { label: 'Kundan Bridal Necklace', url: '/src/assets/images/women_kundan_necklace_1795763223200.jpg' },
  { label: 'Chandbali Pearl Jhumkas', url: '/src/assets/images/women_earrings_jhumka_1795763222446.jpg' },
  { label: 'Carved Antique Bangles', url: '/src/assets/images/women_bangles_kada_1795763223916.jpg' },
  { label: 'Solitaire Mangalsutra', url: '/src/assets/images/women_mangalsutra_pendant_1795763223841.jpg' },
  { label: 'Rings & Ghungroo Anklets', url: '/src/assets/images/women_rings_anklets_1795763224279.jpg' },
  { label: 'Western Herringbone Set', url: '/src/assets/images/women_western_choker_1795763224640.jpg' },
  { label: 'Men Cuban Link Chain', url: '/src/assets/images/men_cuban_chain_1795763223935.jpg' },
  { label: 'Men Royal Kada & Bracelet', url: '/src/assets/images/men_kada_bracelet_1795763224903.jpg' },
  { label: 'Men Rings & Couple Bands', url: '/src/assets/images/men_rings_couple_1795763226092.jpg' },
] as const;

export function formatINR(amount: number): string {
  return `₹${Math.round(amount).toLocaleString('en-IN')}`;
}
