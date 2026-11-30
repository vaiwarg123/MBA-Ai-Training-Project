import { useMemo, useState } from 'react';
import { SlidersHorizontal, X } from 'lucide-react';
import {
  COLOR_FILTERS,
  JEWELLERY_STYLES,
  MEN_CATEGORIES,
  WOMEN_CATEGORIES,
  formatINR,
} from '../constants';
import type { Product } from '../types';
import { ProductCard } from './ProductCard';

interface CatalogViewProps {
  title: string;
  subtitle: string;
  products: Product[];
  wishlist: string[];
  initialGender: 'all' | 'women' | 'men';
  initialCategory?: string;
  initialTag?: 'all' | 'new' | 'bestseller' | 'offers';
  searchQuery: string;
  onClearSearch: () => void;
  onSelectProduct: (product: Product) => void;
  onAddToCart: (product: Product) => void;
  onToggleWishlist: (productId: string) => void;
}

export function CatalogView({
  title,
  subtitle,
  products,
  wishlist,
  initialGender,
  initialCategory = 'All',
  initialTag = 'all',
  searchQuery,
  onClearSearch,
  onSelectProduct,
  onAddToCart,
  onToggleWishlist,
}: CatalogViewProps) {
  const [gender, setGender] = useState<'all' | 'women' | 'men'>(initialGender);
  const [category, setCategory] = useState<string>(initialCategory);
  const [style, setStyle] = useState<string>('All');
  const [color, setColor] = useState<string>('All');
  const [maxPrice, setMaxPrice] = useState<number>(8000);
  const [sort, setSort] = useState<'popularity' | 'price_asc' | 'price_desc' | 'newest' | 'rating'>('popularity');
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);

  const categoryOptions = useMemo(() => {
    if (gender === 'women') return ['All', ...WOMEN_CATEGORIES];
    if (gender === 'men') return ['All', ...MEN_CATEGORIES];
    return ['All', ...Array.from(new Set([...WOMEN_CATEGORIES, ...MEN_CATEGORIES]))];
  }, [gender]);

  const filteredProducts = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const list = products.filter((p) => {
      if (gender === 'women' && p.gender !== 'women' && p.gender !== 'unisex') return false;
      if (gender === 'men' && p.gender !== 'men' && p.gender !== 'unisex') return false;
      if (initialTag === 'new' && !p.isNewArrival) return false;
      if (initialTag === 'bestseller' && !p.isBestSeller) return false;
      if (initialTag === 'offers' && !p.isOffer) return false;
      if (category !== 'All' && p.category !== category) return false;
      if (style !== 'All' && p.style !== style) return false;
      if (color !== 'All' && !p.colors.some((c) => c.toLowerCase().includes(color.toLowerCase()))) {
        return false;
      }
      if (p.discountPrice > maxPrice) return false;
      if (q) {
        const hay = `${p.name} ${p.category} ${p.style} ${p.material} ${p.description} ${p.colors.join(' ')}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });

    if (sort === 'price_asc') return [...list].sort((a, b) => a.discountPrice - b.discountPrice);
    if (sort === 'price_desc') return [...list].sort((a, b) => b.discountPrice - a.discountPrice);
    if (sort === 'newest') return [...list].sort((a, b) => b.createdAt.localeCompare(a.createdAt));
    if (sort === 'rating') return [...list].sort((a, b) => b.rating - a.rating);
    return [...list].sort((a, b) => b.popularity - a.popularity);
  }, [products, gender, initialTag, category, style, color, maxPrice, searchQuery, sort]);

  const resetFilters = () => {
    setGender(initialGender);
    setCategory('All');
    setStyle('All');
    setColor('All');
    setMaxPrice(8000);
    onClearSearch();
  };

  return (
    <div className="mx-auto max-w-[1320px] px-4 sm:px-8 py-10 sm:py-14">
      {/* Header Banner */}
      <div className="border-b border-[#E5DEC9] pb-8 mb-8">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div>
            <p className="text-xs text-[#8E6B1E] font-medium uppercase tracking-[0.14em]">
              {gender === 'women' ? "Women's Atelier" : gender === 'men' ? "Men's Atelier" : 'Complete Collection'}
            </p>
            <h1 className="mt-1 font-display text-3xl sm:text-5xl font-semibold text-[#141414]">
              {title}
            </h1>
            <p className="mt-2 max-w-2xl text-sm text-[#5A5247]">{subtitle}</p>
          </div>

          <div className="flex items-center gap-3 self-start md:self-auto">
            <button
              type="button"
              onClick={() => setMobileFiltersOpen((v) => !v)}
              className="lg:hidden inline-flex items-center gap-2 border border-[#D4CBB8] bg-white px-4 py-2.5 text-xs font-medium text-[#141414]"
            >
              <SlidersHorizontal className="h-3.5 w-3.5" />
              Filters
            </button>

            <label className="flex items-center gap-2 text-xs text-[#5A5247]">
              <span className="hidden sm:inline">Sort by</span>
              <select
                value={sort}
                onChange={(e) => setSort(e.target.value as typeof sort)}
                className="border border-[#D4CBB8] bg-white px-3 py-2 text-xs font-medium text-[#141414] focus:border-[#C59B38] focus:outline-none"
              >
                <option value="popularity">Popularity</option>
                <option value="price_asc">Price: Low to High</option>
                <option value="price_desc">Price: High to Low</option>
                <option value="newest">Newest First</option>
                <option value="rating">Highest Rated</option>
              </select>
            </label>
          </div>
        </div>

        {/* Interactive Category Filter Strip */}
        <div className="mt-6 flex flex-wrap gap-2">
          {categoryOptions.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setCategory(cat)}
              className={`px-3.5 py-2 text-xs font-medium border transition-colors whitespace-nowrap shrink-0 ${
                category === cat
                  ? 'bg-[#0E0E0E] text-[#FAF8F5] border-[#0E0E0E]'
                  : 'bg-white text-[#3A352E] border-[#E5DEC9] hover:border-[#C59B38]'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        {searchQuery && (
          <div className="mt-4 flex items-center gap-3 text-xs text-[#4E473E]">
            <span>
              Showing results for <strong className="text-[#141414]">“{searchQuery}”</strong>
            </span>
            <button
              type="button"
              onClick={onClearSearch}
              className="inline-flex items-center gap-1 text-[#8E6B1E] hover:underline"
            >
              <X className="h-3 w-3" /> Clear search
            </button>
          </div>
        )}
      </div>

      <div className="grid lg:grid-cols-12 gap-8 items-start">
        {/* Filter Sidebar */}
        <aside
          className={`lg:col-span-3 bg-[#F3EDE2] border border-[#E5DEC9] p-6 space-y-6 ${
            mobileFiltersOpen ? 'block' : 'hidden lg:block'
          }`}
        >
          <div className="flex items-center justify-between border-b border-[#DFD5BE] pb-3">
            <h2 className="font-sans text-sm font-semibold text-[#141414]">Refine Jewellery</h2>
            <button
              type="button"
              onClick={resetFilters}
              className="text-xs font-medium text-[#8E6B1E] hover:underline"
            >
              Reset all
            </button>
          </div>

          {/* Gender Filter */}
          <div>
            <p className="text-xs font-semibold text-[#141414] mb-2.5">Collection</p>
            <div className="grid grid-cols-3 gap-1 bg-white p-1 border border-[#E5DEC9]">
              {(['all', 'women', 'men'] as const).map((g) => (
                <button
                  key={g}
                  type="button"
                  onClick={() => {
                    setGender(g);
                    setCategory('All');
                  }}
                  className={`py-1.5 text-xs font-medium capitalize transition-colors ${
                    gender === g ? 'bg-[#0E0E0E] text-[#FAF8F5]' : 'text-[#5A5247] hover:text-[#141414]'
                  }`}
                >
                  {g}
                </button>
              ))}
            </div>
          </div>

          {/* Max Price */}
          <div>
            <div className="flex items-center justify-between text-xs mb-2">
              <span className="font-semibold text-[#141414]">Max Price</span>
              <span className="tabular-nums font-medium text-[#8E6B1E]">{formatINR(maxPrice)}</span>
            </div>
            <input
              type="range"
              min={600}
              max={8000}
              step={200}
              value={maxPrice}
              onChange={(e) => setMaxPrice(Number(e.target.value))}
              className="w-full accent-[#C59B38]"
            />
            <div className="flex justify-between text-[11px] text-[#6B6459] tabular-nums mt-1">
              <span>₹600</span>
              <span>₹8,000</span>
            </div>
          </div>

          {/* Style Filter */}
          <div>
            <p className="text-xs font-semibold text-[#141414] mb-2.5">Style</p>
            <div className="flex flex-wrap gap-1.5">
              {JEWELLERY_STYLES.map((st) => (
                <button
                  key={st}
                  type="button"
                  onClick={() => setStyle(st)}
                  className={`px-2.5 py-1.5 text-xs border transition-colors ${
                    style === st
                      ? 'bg-[#0E0E0E] text-[#FAF8F5] border-[#0E0E0E]'
                      : 'bg-white text-[#4E473E] border-[#DFD5BE] hover:border-[#C59B38]'
                  }`}
                >
                  {st}
                </button>
              ))}
            </div>
          </div>

          {/* Finish / Color Filter */}
          <div>
            <p className="text-xs font-semibold text-[#141414] mb-2.5">Plating &amp; Tone</p>
            <div className="flex flex-wrap gap-1.5">
              {COLOR_FILTERS.map((c) => (
                <button
                  key={c}
                  type="button"
                  onClick={() => setColor(c)}
                  className={`px-2.5 py-1.5 text-xs border transition-colors ${
                    color === c
                      ? 'bg-[#0E0E0E] text-[#FAF8F5] border-[#0E0E0E]'
                      : 'bg-white text-[#4E473E] border-[#DFD5BE] hover:border-[#C59B38]'
                  }`}
                >
                  {c}
                </button>
              ))}
            </div>
          </div>
        </aside>

        {/* Product Grid */}
        <div className="lg:col-span-9">
          <div className="mb-4 flex items-center justify-between text-xs text-[#6B6459] tabular-nums">
            <span>{filteredProducts.length} handcrafted pieces</span>
          </div>

          {filteredProducts.length === 0 ? (
            <div className="bg-white border border-[#E5DEC9] p-12 text-center">
              <p className="font-display text-2xl font-semibold text-[#141414]">
                No pieces match your current selection
              </p>
              <p className="mt-2 text-sm text-[#6B6459]">
                Try broadening your price ceiling, style, or plating filter.
              </p>
              <button
                type="button"
                onClick={resetFilters}
                className="mt-6 bg-[#0E0E0E] px-6 py-2.5 text-xs font-medium text-[#FAF8F5] hover:bg-[#C59B38] hover:text-[#0E0E0E] transition-colors"
              >
                Reset All Filters
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-6">
              {filteredProducts.map((product) => (
                <ProductCard
                  key={product.id}
                  product={product}
                  isWishlisted={wishlist.includes(product.id)}
                  onSelect={onSelectProduct}
                  onAddToCart={onAddToCart}
                  onToggleWishlist={onToggleWishlist}
                />
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
