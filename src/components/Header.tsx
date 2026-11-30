import { useState } from 'react';
import { Heart, Menu, Search, ShoppingBag, User, X } from 'lucide-react';
import type { StoreSettings } from '../types';

export type AppPage =
  | 'home'
  | 'women'
  | 'men'
  | 'new-arrivals'
  | 'best-sellers'
  | 'offers'
  | 'product'
  | 'checkout'
  | 'account'
  | 'wishlist'
  | 'orders'
  | 'track-order'
  | 'about'
  | 'contact'
  | 'privacy'
  | 'returns'
  | 'shipping'
  | 'admin';

interface HeaderProps {
  settings: StoreSettings;
  currentPage: AppPage;
  cartCount: number;
  wishlistCount: number;
  isLoggedIn: boolean;
  searchQuery: string;
  onNavigate: (page: AppPage, options?: { category?: string }) => void;
  onSearchSubmit: (query: string) => void;
  onOpenCart: () => void;
}

export function Header({
  settings,
  currentPage,
  cartCount,
  wishlistCount,
  isLoggedIn,
  searchQuery,
  onNavigate,
  onSearchSubmit,
  onOpenCart,
}: HeaderProps) {
  const [promoDismissed, setPromoDismissed] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [localSearch, setLocalSearch] = useState(searchQuery);

  const navItems: { label: string; page: AppPage }[] = [
    { label: 'Women', page: 'women' },
    { label: 'Men', page: 'men' },
    { label: 'New Arrivals', page: 'new-arrivals' },
    { label: 'Best Sellers', page: 'best-sellers' },
    { label: 'Offers', page: 'offers' },
  ];

  const handleSearchForm = (e: React.FormEvent) => {
    e.preventDefault();
    onSearchSubmit(localSearch);
    setSearchOpen(false);
  };

  return (
    <header className="sticky top-0 z-40 w-full bg-[#FAF8F5]/95 backdrop-blur-md border-b border-[#E5DEC9]">
      {!promoDismissed && (
        <div className="bg-[#0E0E0E] text-[#FAF8F5] px-4 py-1.5 text-xs flex items-center justify-between gap-4">
          <div className="w-6 shrink-0 hidden sm:block" />
          <p className="text-center truncate font-normal tracking-wide text-[#EFE8DA]">
            {settings.announcementText}
          </p>
          <button
            type="button"
            onClick={() => setPromoDismissed(true)}
            aria-label="Dismiss announcement"
            className="text-[#EFE8DA]/70 hover:text-white p-1 shrink-0"
          >
            <X className="h-3.5 w-3.5" />
          </button>
        </div>
      )}

      {/* Strict 3-zone top bar */}
      <div className="mx-auto flex max-w-[1320px] items-center justify-between gap-8 px-4 sm:px-8 h-16">
        {/* Zone 1: Single-line Brand Wordmark */}
        <div className="flex items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={() => setMobileMenuOpen((v) => !v)}
            aria-label="Toggle navigation menu"
            className="md:hidden p-2 -ml-2 text-[#141414]"
          >
            {mobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
          <button
            type="button"
            onClick={() => onNavigate('home')}
            className="font-display text-2xl font-semibold tracking-tight text-[#0E0E0E] whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C59B38]"
          >
            {settings.brandName}
          </button>
        </div>

        {/* Zone 2: 5 concise single-line nav links */}
        <nav className="hidden md:flex items-center gap-7 text-sm font-medium text-[#3A352E]" aria-label="Primary">
          {navItems.map((item) => {
            const active = currentPage === item.page;
            return (
              <button
                key={item.page}
                type="button"
                onClick={() => onNavigate(item.page)}
                className={`relative py-1 whitespace-nowrap shrink-0 transition-colors hover:text-[#0E0E0E] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C59B38] ${
                  active ? 'text-[#0E0E0E]' : ''
                }`}
              >
                {item.label}
                <span
                  className={`absolute left-0 right-0 -bottom-0.5 h-[1.5px] bg-[#C59B38] transition-transform duration-200 origin-left ${
                    active ? 'scale-x-100' : 'scale-x-0'
                  }`}
                />
              </button>
            );
          })}
        </nav>

        {/* Zone 3: Functional utilities + Primary Bag CTA */}
        <div className="flex items-center gap-2 sm:gap-3 shrink-0">
          <button
            type="button"
            onClick={() => setSearchOpen((v) => !v)}
            aria-label="Search jewellery"
            className="flex h-10 w-10 items-center justify-center text-[#141414] hover:text-[#C59B38] transition-colors"
          >
            <Search className="h-[18px] w-[18px]" strokeWidth={1.7} />
          </button>

          <button
            type="button"
            onClick={() => onNavigate('wishlist')}
            aria-label="Wishlist"
            className="relative flex h-10 w-10 items-center justify-center text-[#141414] hover:text-[#C59B38] transition-colors"
          >
            <Heart className="h-[18px] w-[18px]" strokeWidth={1.7} />
            {wishlistCount > 0 && (
              <span className="absolute top-1.5 right-1 text-[10px] font-semibold tabular-nums text-[#8E6B1E]">
                {wishlistCount}
              </span>
            )}
          </button>

          <button
            type="button"
            onClick={() => onNavigate('account')}
            aria-label={isLoggedIn ? 'My Account' : 'Sign In'}
            className="hidden sm:flex h-10 items-center gap-1.5 px-2 text-xs font-medium text-[#141414] hover:text-[#C59B38] transition-colors whitespace-nowrap shrink-0"
          >
            <User className="h-[18px] w-[18px]" strokeWidth={1.7} />
            <span>{isLoggedIn ? 'Account' : 'Sign In'}</span>
          </button>

          <button
            type="button"
            onClick={onOpenCart}
            className="inline-flex items-center gap-2 bg-[#0E0E0E] px-4 py-2 text-xs font-medium text-[#FAF8F5] transition-colors hover:bg-[#C59B38] hover:text-[#0E0E0E] whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C59B38]"
          >
            <ShoppingBag className="h-3.5 w-3.5" strokeWidth={1.7} />
            <span className="tabular-nums">Bag ({cartCount})</span>
          </button>
        </div>
      </div>

      {/* Expandable Search Bar */}
      {searchOpen && (
        <div className="border-t border-[#E5DEC9] bg-[#FAF8F5] px-4 sm:px-8 py-3">
          <form onSubmit={handleSearchForm} className="mx-auto flex max-w-2xl items-center gap-2">
            <Search className="h-4 w-4 text-[#6B6459] shrink-0" />
            <input
              type="text"
              value={localSearch}
              onChange={(e) => setLocalSearch(e.target.value)}
              placeholder="Search Kundan sets, Cuban chains, kada, mangalsutra, rings..."
              autoFocus
              className="w-full bg-transparent py-1.5 text-sm text-[#141414] placeholder:text-[#8A8275] focus:outline-none"
            />
            <button
              type="submit"
              className="bg-[#0E0E0E] px-4 py-2 text-xs font-medium text-[#FAF8F5] hover:bg-[#C59B38] hover:text-[#0E0E0E] transition-colors whitespace-nowrap shrink-0"
            >
              Search
            </button>
          </form>
        </div>
      )}

      {/* Mobile Navigation Drawer */}
      {mobileMenuOpen && (
        <div className="md:hidden border-t border-[#E5DEC9] bg-[#FAF8F5] px-4 py-4 space-y-2">
          {navItems.map((item) => (
            <button
              key={item.page}
              type="button"
              onClick={() => {
                onNavigate(item.page);
                setMobileMenuOpen(false);
              }}
              className="block w-full py-2.5 text-left text-sm font-medium text-[#141414] border-b border-[#EFE8DA]"
            >
              {item.label}
            </button>
          ))}
          <div className="pt-2 flex flex-wrap gap-4 text-xs font-medium text-[#5A5247]">
            <button
              type="button"
              onClick={() => {
                onNavigate('account');
                setMobileMenuOpen(false);
              }}
            >
              {isLoggedIn ? 'My Account' : 'Login / Sign Up'}
            </button>
            <button
              type="button"
              onClick={() => {
                onNavigate('track-order');
                setMobileMenuOpen(false);
              }}
            >
              Track Order
            </button>
            <button
              type="button"
              onClick={() => {
                onNavigate('contact');
                setMobileMenuOpen(false);
              }}
            >
              Contact Us
            </button>
          </div>
        </div>
      )}
    </header>
  );
}
