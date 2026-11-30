import { useCallback, useEffect, useState } from 'react';
import { MessageCircle, X } from 'lucide-react';
import { AccountAndOrdersView } from './components/AccountAndOrdersView';
import { AdminDashboardView } from './components/AdminDashboardView';
import { CartDrawer } from './components/CartDrawer';
import { CatalogView } from './components/CatalogView';
import { CheckoutView } from './components/CheckoutView';
import { Footer } from './components/Footer';
import { Header, type AppPage } from './components/Header';
import { HomeView } from './components/HomeView';
import { InfoAndPolicyViews } from './components/InfoAndPolicyViews';
import { ProductDetailView } from './components/ProductDetailView';
import type { CartItem, Order, Product, ProductReview, StoreSettings, UserProfile } from './types';

const DEFAULT_SETTINGS: StoreSettings = {
  brandName: 'Aurelia & Co.',
  tagline: 'Elegance That Defines Your Style',
  announcementText: 'Complimentary insured shipping above ₹1,499 · Use code AURELIA10 for 10% off',
  freeShippingThreshold: 1499,
  standardShippingFee: 99,
  whatsappNumber: '919820012345',
  supportEmail: 'concierge@aureliajewels.in',
  supportPhone: '+91 98200 12345',
};

export default function App() {
  const [settings, setSettings] = useState<StoreSettings>(DEFAULT_SETTINGS);
  const [products, setProducts] = useState<Product[]>([]);
  const [featuredReviews, setFeaturedReviews] = useState<ProductReview[]>([]);
  const [loading, setLoading] = useState(true);

  const [page, setPage] = useState<AppPage>('home');
  const [catalogCategory, setCatalogCategory] = useState<string>('All');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const [trackOrderNumber, setTrackOrderNumber] = useState<string>('');

  const [cart, setCart] = useState<CartItem[]>([]);
  const [cartOpen, setCartOpen] = useState(false);

  // Security: auth & admin tokens stay strictly in React memory (never localStorage)
  const [authToken, setAuthToken] = useState<string | null>(null);
  const [user, setUser] = useState<UserProfile | null>(null);
  const [guestWishlist, setGuestWishlist] = useState<string[]>([]);
  const [adminToken, setAdminToken] = useState<string | null>(null);

  const [whatsappOpen, setWhatsappOpen] = useState(false);
  const [whatsappNote, setWhatsappNote] = useState('');

  const loadStorefront = useCallback(async () => {
    try {
      const [storeRes, prodRes] = await Promise.all([
        fetch('/api/store'),
        fetch('/api/products'),
      ]);
      const storeData = await storeRes.json();
      const prodData = await prodRes.json();
      if (storeData.settings) setSettings(storeData.settings);
      if (Array.isArray(storeData.featuredReviews)) setFeaturedReviews(storeData.featuredReviews);
      if (Array.isArray(prodData.products)) setProducts(prodData.products);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadStorefront();
  }, [loadStorefront]);

  useEffect(() => {
    document.title = `${settings.brandName} — ${settings.tagline}`;
  }, [settings]);

  const activeWishlist = user ? user.wishlist : guestWishlist;

  const navigate = (nextPage: AppPage, options?: { category?: string }) => {
    setPage(nextPage);
    setCatalogCategory(options?.category || 'All');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleSearchSubmit = (q: string) => {
    setSearchQuery(q);
    setCatalogCategory('All');
    setPage('women');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleSelectProduct = (product: Product) => {
    setSelectedProduct(product);
    setPage('product');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const addItemToCart = (
    product: Product,
    color = product.colors[0] || 'Standard',
    size = product.sizes[0] || 'Standard',
    quantity = 1,
    openDrawer = true
  ) => {
    setCart((prev) => {
      const idx = prev.findIndex(
        (i) => i.productId === product.id && i.color === color && i.size === size
      );
      if (idx !== -1) {
        const next = [...prev];
        next[idx] = { ...next[idx], quantity: Math.min(product.stock, next[idx].quantity + quantity) };
        return next;
      }
      return [
        ...prev,
        {
          productId: product.id,
          name: product.name,
          image: product.images[0] || '',
          price: product.price,
          discountPrice: product.discountPrice,
          color,
          size,
          quantity,
          category: product.category,
        },
      ];
    });
    if (openDrawer) setCartOpen(true);
  };

  const handleBuyNow = (product: Product, color: string, size: string, quantity: number) => {
    addItemToCart(product, color, size, quantity, false);
    setCartOpen(false);
    setPage('checkout');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleUpdateQty = (productId: string, color: string, size: string, delta: number) => {
    setCart((prev) =>
      prev
        .map((item) =>
          item.productId === productId && item.color === color && item.size === size
            ? { ...item, quantity: item.quantity + delta }
            : item
        )
        .filter((item) => item.quantity > 0)
    );
  };

  const handleRemoveItem = (productId: string, color: string, size: string) => {
    setCart((prev) =>
      prev.filter(
        (item) => !(item.productId === productId && item.color === color && item.size === size)
      )
    );
  };

  const handleToggleWishlist = async (productId: string) => {
    if (authToken && user) {
      const res = await fetch('/api/account/wishlist', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${authToken}`,
        },
        body: JSON.stringify({ productId }),
      });
      const data = await res.json();
      if (res.ok && Array.isArray(data.wishlist)) {
        setUser({ ...user, wishlist: data.wishlist });
      }
      return;
    }

    setGuestWishlist((prev) =>
      prev.includes(productId) ? prev.filter((id) => id !== productId) : [...prev, productId]
    );
  };

  const handleReviewAdded = (updatedProduct: Product, review: ProductReview) => {
    setProducts((prev) => prev.map((p) => (p.id === updatedProduct.id ? updatedProduct : p)));
    setSelectedProduct(updatedProduct);
    setFeaturedReviews((prev) => [review, ...prev].slice(0, 6));
  };

  const handleOrderSuccess = (_order: Order) => {
    setCart([]);
    loadStorefront();
  };

  const cartCount = cart.reduce((sum, i) => sum + i.quantity, 0);

  return (
    <div className="min-h-screen flex flex-col bg-[#FAF8F5] text-[#141414]">
      <Header
        settings={settings}
        currentPage={page}
        cartCount={cartCount}
        wishlistCount={activeWishlist.length}
        isLoggedIn={Boolean(user)}
        searchQuery={searchQuery}
        onNavigate={navigate}
        onSearchSubmit={handleSearchSubmit}
        onOpenCart={() => setCartOpen(true)}
      />

      <main className="flex-1">
        {loading && products.length === 0 ? (
          <div className="mx-auto max-w-[1320px] px-4 sm:px-8 py-24 text-center">
            <p className="font-display text-2xl text-[#5A5247]">Curating atelier collection...</p>
          </div>
        ) : (
          <>
            {page === 'home' && (
              <HomeView
                settings={settings}
                products={products}
                reviews={featuredReviews}
                wishlist={activeWishlist}
                onNavigate={navigate}
                onSelectProduct={handleSelectProduct}
                onAddToCart={(p) => addItemToCart(p)}
                onToggleWishlist={handleToggleWishlist}
              />
            )}

            {(page === 'women' ||
              page === 'men' ||
              page === 'new-arrivals' ||
              page === 'best-sellers' ||
              page === 'offers') && (
              <CatalogView
                key={`${page}-${catalogCategory}`}
                title={
                  page === 'women'
                    ? "Women's Jewellery Collection"
                    : page === 'men'
                      ? "Men's Jewellery Collection"
                      : page === 'new-arrivals'
                        ? 'New Arrivals'
                        : page === 'best-sellers'
                          ? 'Best-Selling Jewellery'
                          : 'Offers & Festive Privileges'
                }
                subtitle={
                  page === 'women'
                    ? 'Earrings, Kundan & Bridal suites, Mangalsutra, Bangles, Anklets, and modern Western essentials.'
                    : page === 'men'
                      ? 'Cuban chains, carved royal kadas, architectural pendants, signet rings, studs, and couple sets.'
                      : page === 'new-arrivals'
                        ? 'Our latest anti-tarnish designs crafted this season.'
                        : page === 'best-sellers'
                          ? 'Client favourites rated 4.8+ across India.'
                          : 'Curated seasonal markdowns across bridal, traditional, and contemporary styles.'
                }
                products={products}
                wishlist={activeWishlist}
                initialGender={page === 'women' ? 'women' : page === 'men' ? 'men' : 'all'}
                initialCategory={catalogCategory}
                initialTag={
                  page === 'new-arrivals'
                    ? 'new'
                    : page === 'best-sellers'
                      ? 'bestseller'
                      : page === 'offers'
                        ? 'offers'
                        : 'all'
                }
                searchQuery={searchQuery}
                onClearSearch={() => setSearchQuery('')}
                onSelectProduct={handleSelectProduct}
                onAddToCart={(p) => addItemToCart(p)}
                onToggleWishlist={handleToggleWishlist}
              />
            )}

            {page === 'product' && selectedProduct && (
              <ProductDetailView
                product={selectedProduct}
                allProducts={products}
                wishlist={activeWishlist}
                onBack={() => navigate(selectedProduct.gender === 'men' ? 'men' : 'women')}
                onSelectProduct={handleSelectProduct}
                onAddToCart={(p, c, s, q) => addItemToCart(p, c, s, q, true)}
                onBuyNow={handleBuyNow}
                onToggleWishlist={handleToggleWishlist}
                onReviewAdded={handleReviewAdded}
              />
            )}

            {page === 'checkout' && (
              <CheckoutView
                items={cart}
                settings={settings}
                user={user}
                authToken={authToken}
                onOrderSuccess={handleOrderSuccess}
                onBackToShop={() => navigate('women')}
                onTrackOrder={(num) => {
                  setTrackOrderNumber(num);
                  navigate('track-order');
                }}
              />
            )}

            {(page === 'account' ||
              page === 'wishlist' ||
              page === 'orders' ||
              page === 'track-order') && (
              <AccountAndOrdersView
                mode={page}
                user={user}
                authToken={authToken}
                allProducts={products}
                wishlist={activeWishlist}
                initialTrackNumber={trackOrderNumber}
                onAuthSuccess={(token, usr) => {
                  setAuthToken(token);
                  setUser(usr);
                }}
                onUserUpdated={(usr) => setUser(usr)}
                onLogout={() => {
                  setAuthToken(null);
                  setUser(null);
                }}
                onSelectProduct={handleSelectProduct}
                onAddToCart={(p) => addItemToCart(p)}
                onToggleWishlist={handleToggleWishlist}
              />
            )}

            {(page === 'about' ||
              page === 'contact' ||
              page === 'privacy' ||
              page === 'returns' ||
              page === 'shipping') && <InfoAndPolicyViews page={page} settings={settings} />}

            {page === 'admin' && (
              <AdminDashboardView
                adminToken={adminToken}
                onAdminAuth={(token) => setAdminToken(token)}
                onAdminLogout={() => setAdminToken(null)}
                onCatalogUpdated={loadStorefront}
                onSettingsUpdated={(s) => setSettings(s)}
              />
            )}
          </>
        )}
      </main>

      <Footer
        settings={settings}
        onNavigate={navigate}
        onOpenWhatsapp={() => setWhatsappOpen(true)}
      />

      <CartDrawer
        open={cartOpen}
        items={cart}
        settings={settings}
        onClose={() => setCartOpen(false)}
        onUpdateQty={handleUpdateQty}
        onRemoveItem={handleRemoveItem}
        onProceedToCheckout={() => {
          setCartOpen(false);
          navigate('checkout');
        }}
      />

      {/* Subtle Floating WhatsApp Enquiry Button */}
      <div className="fixed bottom-5 right-5 z-30">
        {whatsappOpen ? (
          <div className="w-80 bg-white border border-[#E5DEC9] shadow-xl p-5">
            <div className="flex items-center justify-between border-b border-[#F0EAE0] pb-3 mb-3">
              <span className="text-xs font-semibold text-[#141414]">WhatsApp Jewellery Concierge</span>
              <button
                type="button"
                onClick={() => setWhatsappOpen(false)}
                aria-label="Close WhatsApp concierge"
                className="text-[#6B6459] hover:text-[#141414]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <p className="text-xs text-[#5A5247] mb-3">
              Need custom bridal sizing, bulk festive gifting, or styling advice? Send us a quick WhatsApp message.
            </p>
            <textarea
              rows={2}
              value={whatsappNote}
              onChange={(e) => setWhatsappNote(e.target.value)}
              placeholder="Hi Aurelia, I'd like help choosing..."
              className="w-full border border-[#D4CBB8] p-2.5 text-xs mb-3 focus:border-[#C59B38] focus:outline-none"
            />
            <a
              href={`https://wa.me/${settings.whatsappNumber}?text=${encodeURIComponent(
                whatsappNote || `Hello ${settings.brandName}, I have a jewellery enquiry.`
              )}`}
              target="_blank"
              rel="noreferrer"
              className="block w-full bg-[#0E0E0E] py-2.5 text-center text-xs font-semibold text-[#FAF8F5] hover:bg-[#C59B38] hover:text-[#0E0E0E] transition-colors"
            >
              Chat on WhatsApp
            </a>
          </div>
        ) : (
          <button
            type="button"
            onClick={() => setWhatsappOpen(true)}
            aria-label="WhatsApp Enquiry"
            className="flex h-12 w-12 items-center justify-center bg-[#0E0E0E] text-[#C59B38] border border-[#38332B] shadow-lg hover:bg-[#C59B38] hover:text-[#0E0E0E] transition-colors"
          >
            <MessageCircle className="h-5 w-5" />
          </button>
        )}
      </div>
    </div>
  );
}
