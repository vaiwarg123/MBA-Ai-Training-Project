import { useState } from 'react';
import { ArrowRight, Check, Star } from 'lucide-react';
import type { Product, ProductReview, StoreSettings } from '../types';
import type { AppPage } from './Header';
import { ProductCard } from './ProductCard';
import { SmartImage } from './SmartImage';

interface HomeViewProps {
  settings: StoreSettings;
  products: Product[];
  reviews: ProductReview[];
  wishlist: string[];
  onNavigate: (page: AppPage, options?: { category?: string }) => void;
  onSelectProduct: (product: Product) => void;
  onAddToCart: (product: Product) => void;
  onToggleWishlist: (productId: string) => void;
}

type ShowcaseTab = 'featured' | 'new' | 'bestsellers' | 'offers';

export function HomeView({
  settings,
  products,
  reviews,
  wishlist,
  onNavigate,
  onSelectProduct,
  onAddToCart,
  onToggleWishlist,
}: HomeViewProps) {
  const [activeTab, setActiveTab] = useState<ShowcaseTab>('featured');
  const [newsletterEmail, setNewsletterEmail] = useState('');
  const [newsletterState, setNewsletterState] = useState<{ type: 'idle' | 'ok' | 'err'; msg: string }>({
    type: 'idle',
    msg: '',
  });
  const [submittingNews, setSubmittingNews] = useState(false);

  const tabProducts = products
    .filter((p) => {
      if (activeTab === 'featured') return p.isFeatured;
      if (activeTab === 'new') return p.isNewArrival;
      if (activeTab === 'bestsellers') return p.isBestSeller;
      return p.isOffer;
    })
    .slice(0, 6);

  const handleNewsletter = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newsletterEmail.trim()) return;
    setSubmittingNews(true);
    try {
      const res = await fetch('/api/newsletter', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: newsletterEmail }),
      });
      const data = await res.json();
      if (!res.ok) {
        setNewsletterState({ type: 'err', msg: data.error || 'Could not subscribe.' });
      } else {
        setNewsletterState({ type: 'ok', msg: data.message });
        setNewsletterEmail('');
      }
    } catch {
      setNewsletterState({ type: 'err', msg: 'Connection error. Please try again.' });
    } finally {
      setSubmittingNews(false);
    }
  };

  return (
    <div>
      {/* Section 1: Hero Campaign Banner */}
      <section className="relative bg-[#0E0E0E] text-[#FAF8F5] overflow-hidden">
        <div className="mx-auto grid max-w-[1320px] lg:grid-cols-12 items-stretch">
          <div className="lg:col-span-5 flex flex-col justify-center px-6 sm:px-10 py-14 lg:py-24 z-10">
            <p className="text-xs font-medium tracking-[0.18em] uppercase text-[#C59B38] mb-4">
              {settings.brandName} · Heritage &amp; Modern Imitation Fine Craft
            </p>
            <h1 className="font-display text-4xl sm:text-5xl lg:text-[3.65rem] font-semibold leading-[1.08] tracking-tight text-balance text-[#FAF8F5]">
              Elegance That Defines Your Style
            </h1>
            <p className="mt-5 max-w-md text-[15px] leading-relaxed text-[#D8D0C2]">
              Hand-finished 22K micro-gold plated Kundan bridal suites, anti-tarnish Western essentials, and bold men’s Cuban chains &amp; royal kadas.
            </p>
            <div className="mt-8 flex flex-wrap items-center gap-4">
              <button
                type="button"
                onClick={() => onNavigate('women')}
                className="inline-flex items-center gap-2 bg-[#C59B38] px-7 py-3.5 text-sm font-semibold text-[#0E0E0E] transition-colors hover:bg-[#D9B152] whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FAF8F5]"
              >
                Shop Now
                <ArrowRight className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={() => onNavigate('men')}
                className="inline-flex items-center gap-2 border border-[#3E3930] px-6 py-3.5 text-sm font-medium text-[#FAF8F5] transition-colors hover:border-[#C59B38] hover:text-[#C59B38] whitespace-nowrap shrink-0"
              >
                Explore Men’s Edit
              </button>
            </div>
          </div>

          <div className="lg:col-span-7 relative min-h-[340px] sm:min-h-[460px] lg:min-h-[560px]">
            <SmartImage
              src="/src/assets/images/hero_jewellery_banner_1795763222587.jpg"
              alt="Aurelia luxury gold-plated Kundan necklaces, bangles, and men's Cuban chain on obsidian and travertine"
              className="h-full w-full object-cover"
            />
            <div
              className="pointer-events-none absolute inset-0 bg-gradient-to-r from-[#0E0E0E] via-[#0E0E0E]/30 to-transparent lg:block hidden"
              aria-hidden="true"
            />
          </div>
        </div>
      </section>

      {/* Section 2: Curated Collections Showcase (Women's & Men's Split + Tabbed Products) */}
      <section className="mx-auto max-w-[1320px] px-4 sm:px-8 py-14 sm:py-20">
        {/* Dual Gender Focal Tiles */}
        <div className="grid md:grid-cols-2 gap-6 mb-16">
          <div className="group relative overflow-hidden bg-[#F3EDE2] border border-[#E5DEC9]">
            <div className="aspect-[16/10] w-full overflow-hidden">
              <SmartImage
                src="/src/assets/images/women_kundan_necklace_1795763223200.jpg"
                alt="Women's Kundan, Bridal, Earrings, Mangalsutra, and Western Jewellery"
                className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
              />
            </div>
            <div className="p-6 sm:p-8 flex flex-col sm:flex-row sm:items-end justify-between gap-4">
              <div>
                <p className="text-xs text-[#6B6459]">12 Curated Categories · Bridal to Everyday</p>
                <h2 className="mt-1 font-display text-2xl sm:text-3xl font-semibold text-[#141414]">
                  Women’s Jewellery
                </h2>
              </div>
              <button
                type="button"
                onClick={() => onNavigate('women')}
                className="inline-flex items-center gap-2 text-sm font-semibold text-[#0E0E0E] border-b border-[#0E0E0E] pb-0.5 hover:text-[#8E6B1E] hover:border-[#8E6B1E] transition-colors whitespace-nowrap shrink-0 self-start sm:self-auto"
              >
                Explore Women’s
                <ArrowRight className="h-4 w-4" />
              </button>
            </div>
          </div>

          <div className="group relative overflow-hidden bg-[#141414] text-[#FAF8F5] border border-[#262626]">
            <div className="aspect-[16/10] w-full overflow-hidden">
              <SmartImage
                src="/src/assets/images/men_cuban_chain_1795763223935.jpg"
                alt="Men's Cuban Link Chains, Royal Kada, Signet Rings, and Couple Accessories"
                className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
              />
            </div>
            <div className="p-6 sm:p-8 flex flex-col sm:flex-row sm:items-end justify-between gap-4">
              <div>
                <p className="text-xs text-[#BFB6A6]">8 Architectural Categories · Sweatproof PVD</p>
                <h2 className="mt-1 font-display text-2xl sm:text-3xl font-semibold text-[#FAF8F5]">
                  Men’s Jewellery
                </h2>
              </div>
              <button
                type="button"
                onClick={() => onNavigate('men')}
                className="inline-flex items-center gap-2 text-sm font-semibold text-[#C59B38] border-b border-[#C59B38] pb-0.5 hover:text-[#FAF8F5] hover:border-[#FAF8F5] transition-colors whitespace-nowrap shrink-0 self-start sm:self-auto"
              >
                Explore Men’s
                <ArrowRight className="h-4 w-4" />
              </button>
            </div>
          </div>
        </div>

        {/* Tabbed Product Grid: Featured / New Arrivals / Best Sellers / Special Offers */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 border-b border-[#E5DEC9] pb-5 mb-8">
          <div>
            <p className="text-xs text-[#6B6459]">Signature Craftsmanship</p>
            <h2 className="mt-1 font-display text-3xl sm:text-4xl font-semibold text-[#141414]">
              Curated Atelier Pieces
            </h2>
          </div>

          <div className="flex flex-wrap items-center gap-1 bg-[#F3EDE2] p-1 border border-[#E5DEC9]">
            {(
              [
                { id: 'featured', label: 'Featured' },
                { id: 'new', label: 'New Arrivals' },
                { id: 'bestsellers', label: 'Best Sellers' },
                { id: 'offers', label: 'Special Offers' },
              ] as const
            ).map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={`px-4 py-2 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                  activeTab === tab.id
                    ? 'bg-[#0E0E0E] text-[#FAF8F5]'
                    : 'text-[#4E473E] hover:text-[#0E0E0E]'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-7">
          {tabProducts.map((product) => (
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

        <div className="mt-10 flex justify-center">
          <button
            type="button"
            onClick={() =>
              onNavigate(
                activeTab === 'new'
                  ? 'new-arrivals'
                  : activeTab === 'bestsellers'
                    ? 'best-sellers'
                    : activeTab === 'offers'
                      ? 'offers'
                      : 'women'
              )
            }
            className="inline-flex items-center gap-2 border border-[#141414] px-7 py-3 text-sm font-medium text-[#141414] hover:bg-[#0E0E0E] hover:text-[#FAF8F5] transition-colors whitespace-nowrap shrink-0"
          >
            View Complete Collection
            <ArrowRight className="h-4 w-4" />
          </button>
        </div>
      </section>

      {/* Section 3: Special Offers & Craftsmanship Promise */}
      <section className="bg-[#F3EDE2] border-y border-[#E5DEC9]">
        <div className="mx-auto grid max-w-[1320px] lg:grid-cols-12 items-stretch">
          <div className="lg:col-span-6 p-8 sm:p-14 flex flex-col justify-center">
            <p className="text-xs font-medium tracking-[0.14em] uppercase text-[#8E6B1E]">
              Festive &amp; Wedding Privileges
            </p>
            <h2 className="mt-2 font-display text-3xl sm:text-4xl font-semibold text-[#141414] text-balance">
              Enjoy 15% Off Bridal, Kundan &amp; Couple Suites
            </h2>
            <p className="mt-4 text-[15px] leading-relaxed text-[#4E473E] max-w-lg">
              Every piece is plated with multi-micron 18K or 22K gold over hypoallergenic alloys and sealed against everyday tarnish. Apply code <strong className="font-semibold text-[#0E0E0E]">ROYAL15</strong> at checkout on orders above ₹2,499.
            </p>
            <div className="mt-6 grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs text-[#3A352E] pt-6 border-t border-[#DFD5BE]">
              <div>
                <p className="font-semibold text-[#141414]">Anti-Tarnish Seal</p>
                <p className="mt-0.5 text-[#6B6459]">6-month plating warranty</p>
              </div>
              <div>
                <p className="font-semibold text-[#141414]">Skin-Safe Alloys</p>
                <p className="mt-0.5 text-[#6B6459]">100% nickel &amp; lead free</p>
              </div>
              <div>
                <p className="font-semibold text-[#141414]">Easy Returns</p>
                <p className="mt-0.5 text-[#6B6459]">7-day hassle-free exchange</p>
              </div>
            </div>
            <div className="mt-8 flex flex-wrap gap-3">
              <button
                type="button"
                onClick={() => onNavigate('offers')}
                className="bg-[#0E0E0E] px-6 py-3 text-sm font-medium text-[#FAF8F5] hover:bg-[#C59B38] hover:text-[#0E0E0E] transition-colors whitespace-nowrap shrink-0"
              >
                Shop Special Offers
              </button>
              <button
                type="button"
                onClick={() => onNavigate('men', { category: 'Couple Accessories' })}
                className="border border-[#141414] px-6 py-3 text-sm font-medium text-[#141414] hover:bg-[#141414] hover:text-[#FAF8F5] transition-colors whitespace-nowrap shrink-0"
              >
                Shop Couple Accessories
              </button>
            </div>
          </div>

          <div className="lg:col-span-6 grid grid-cols-2">
            <div className="aspect-square lg:aspect-auto lg:h-full overflow-hidden">
              <SmartImage
                src="/src/assets/images/women_earrings_jhumka_1795763222446.jpg"
                alt="Filigree Pearl Chandbali Jhumka Earrings"
                className="h-full w-full object-cover"
              />
            </div>
            <div className="aspect-square lg:aspect-auto lg:h-full overflow-hidden">
              <SmartImage
                src="/src/assets/images/men_kada_bracelet_1795763224903.jpg"
                alt="Men's Royal Carved Kada and Braided Gold Bracelet"
                className="h-full w-full object-cover"
              />
            </div>
          </div>
        </div>
      </section>

      {/* Section 4: Verified Customer Reviews & Newsletter */}
      <section className="mx-auto max-w-[1320px] px-4 sm:px-8 py-14 sm:py-20">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
          <div>
            <p className="text-xs text-[#6B6459]">4.9 / 5 Average Rating · Verified Buyers</p>
            <h2 className="mt-1 font-display text-3xl sm:text-4xl font-semibold text-[#141414]">
              Worn &amp; Loved Across India
            </h2>
          </div>
          <button
            type="button"
            onClick={() => onNavigate('best-sellers')}
            className="text-sm font-medium text-[#141414] border-b border-[#141414] pb-0.5 hover:text-[#8E6B1E] hover:border-[#8E6B1E] self-start sm:self-auto"
          >
            Shop Best Sellers
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-16">
          {reviews.slice(0, 3).map((rev) => (
            <blockquote
              key={rev.id}
              className="bg-white border border-[#E5DEC9] p-6 sm:p-7 flex flex-col justify-between"
            >
              <div>
                <div className="flex items-center gap-1 text-[#C59B38]" aria-label={`${rev.rating} out of 5 stars`}>
                  {Array.from({ length: rev.rating }).map((_, idx) => (
                    <Star key={idx} className="h-3.5 w-3.5 fill-current" />
                  ))}
                </div>
                <p className="mt-3 font-sans text-sm font-semibold text-[#141414]">{rev.title}</p>
                <p className="mt-2 text-sm leading-relaxed text-[#4E473E]">{rev.comment}</p>
              </div>
              <footer className="mt-5 pt-4 border-t border-[#F0EAE0] text-xs text-[#6B6459]">
                <span className="font-medium text-[#141414]">{rev.authorName}</span>
                <span aria-hidden="true"> · </span>
                <span>{rev.city}</span>
                <span aria-hidden="true"> · </span>
                <span>Verified Buyer</span>
              </footer>
            </blockquote>
          ))}
        </div>

        {/* Newsletter Band */}
        <div className="bg-[#0E0E0E] text-[#FAF8F5] px-6 sm:px-12 py-12 flex flex-col lg:flex-row lg:items-center justify-between gap-8">
          <div className="max-w-lg">
            <p className="text-xs tracking-[0.16em] uppercase text-[#C59B38]">Private Previews</p>
            <h3 className="mt-1.5 font-display text-2xl sm:text-3xl font-semibold">
              Join the Aurelia Inner Circle
            </h3>
            <p className="mt-2 text-sm text-[#CEC6B8]">
              Receive early access to bridal drops, men’s limited editions, and a flat 10% welcome privilege.
            </p>
          </div>

          <div className="w-full lg:max-w-md">
            <form onSubmit={handleNewsletter} className="flex flex-col sm:flex-row gap-2.5">
              <input
                type="email"
                required
                value={newsletterEmail}
                onChange={(e) => setNewsletterEmail(e.target.value)}
                placeholder="Enter your email address"
                aria-label="Email address for newsletter"
                className="flex-1 bg-[#1B1B1B] border border-[#38332B] px-4 py-3 text-sm text-[#FAF8F5] placeholder:text-[#8E867A] focus:border-[#C59B38] focus:outline-none"
              />
              <button
                type="submit"
                disabled={submittingNews}
                className="bg-[#C59B38] px-6 py-3 text-sm font-semibold text-[#0E0E0E] hover:bg-[#D9B152] transition-colors whitespace-nowrap shrink-0 disabled:opacity-50"
              >
                {submittingNews ? 'Joining...' : 'Subscribe'}
              </button>
            </form>
            {newsletterState.type !== 'idle' && (
              <p
                className={`mt-2.5 text-xs flex items-center gap-1.5 ${
                  newsletterState.type === 'ok' ? 'text-[#E3C677]' : 'text-red-300'
                }`}
              >
                {newsletterState.type === 'ok' && <Check className="h-3.5 w-3.5" />}
                {newsletterState.msg}
              </p>
            )}
          </div>
        </div>
      </section>
    </div>
  );
}
