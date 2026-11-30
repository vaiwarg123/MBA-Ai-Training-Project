import { useEffect, useState } from 'react';
import { Check, LogOut, Package, Search, Truck } from 'lucide-react';
import { formatINR } from '../constants';
import type { Order, Product, UserProfile } from '../types';
import { ProductCard } from './ProductCard';

interface AccountAndOrdersViewProps {
  mode: 'account' | 'wishlist' | 'orders' | 'track-order';
  user: UserProfile | null;
  authToken: string | null;
  allProducts: Product[];
  wishlist: string[];
  initialTrackNumber?: string;
  onAuthSuccess: (token: string, user: UserProfile) => void;
  onUserUpdated: (user: UserProfile) => void;
  onLogout: () => void;
  onSelectProduct: (product: Product) => void;
  onAddToCart: (product: Product) => void;
  onToggleWishlist: (productId: string) => void;
}

const ORDER_STEPS = ['Confirmed', 'Packed', 'Shipped', 'Out for Delivery', 'Delivered'] as const;

export function AccountAndOrdersView({
  mode,
  user,
  authToken,
  allProducts,
  wishlist,
  initialTrackNumber = '',
  onAuthSuccess,
  onUserUpdated,
  onLogout,
  onSelectProduct,
  onAddToCart,
  onToggleWishlist,
}: AccountAndOrdersViewProps) {
  const [authTab, setAuthTab] = useState<'login' | 'signup'>('login');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [authError, setAuthError] = useState('');
  const [authLoading, setAuthLoading] = useState(false);

  // Profile edit
  const [profileName, setProfileName] = useState(user?.name || '');
  const [profilePhone, setProfilePhone] = useState(user?.phone || '');
  const [profileAddress, setProfileAddress] = useState(user?.address || '');
  const [profileCity, setProfileCity] = useState(user?.city || '');
  const [profileState, setProfileState] = useState(user?.state || '');
  const [profilePincode, setProfilePincode] = useState(user?.pincode || '');
  const [profileSaved, setProfileSaved] = useState('');

  // Orders
  const [myOrders, setMyOrders] = useState<Order[]>([]);
  const [loadingOrders, setLoadingOrders] = useState(false);

  // Track order lookup
  const [trackNum, setTrackNum] = useState(initialTrackNumber);
  const [trackContact, setTrackContact] = useState('');
  const [trackedOrder, setTrackedOrder] = useState<Order | null>(null);
  const [trackErr, setTrackErr] = useState('');

  useEffect(() => {
    if (user) {
      setProfileName(user.name);
      setProfilePhone(user.phone);
      setProfileAddress(user.address);
      setProfileCity(user.city);
      setProfileState(user.state);
      setProfilePincode(user.pincode);
    }
  }, [user]);

  useEffect(() => {
    if (authToken && (mode === 'orders' || mode === 'account')) {
      setLoadingOrders(true);
      fetch('/api/account/orders', {
        headers: { Authorization: `Bearer ${authToken}` },
      })
        .then((r) => r.json())
        .then((data) => {
          if (Array.isArray(data.orders)) setMyOrders(data.orders);
        })
        .finally(() => setLoadingOrders(false));
    }
  }, [authToken, mode]);

  useEffect(() => {
    if (initialTrackNumber && mode === 'track-order') {
      setTrackNum(initialTrackNumber);
      fetch(`/api/orders/track/${encodeURIComponent(initialTrackNumber)}`)
        .then((r) => r.json())
        .then((data) => {
          if (data.order) setTrackedOrder(data.order);
        })
        .catch(() => {});
    }
  }, [initialTrackNumber, mode]);

  const handleAuthSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError('');
    setAuthLoading(true);
    try {
      const endpoint = authTab === 'login' ? '/api/auth/login' : '/api/auth/register';
      const payload =
        authTab === 'login' ? { email, password } : { name, email, phone, password };
      const res = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (!res.ok) {
        setAuthError(data.error || 'Authentication failed.');
      } else {
        onAuthSuccess(data.token, data.user);
      }
    } catch {
      setAuthError('Connection error.');
    } finally {
      setAuthLoading(false);
    }
  };

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!authToken) return;
    setProfileSaved('');
    const res = await fetch('/api/account/profile', {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${authToken}`,
      },
      body: JSON.stringify({
        name: profileName,
        phone: profilePhone,
        address: profileAddress,
        city: profileCity,
        state: profileState,
        pincode: profilePincode,
      }),
    });
    const data = await res.json();
    if (res.ok && data.user) {
      onUserUpdated(data.user);
      setProfileSaved('Profile & delivery address saved.');
    }
  };

  const handleTrackLookup = async (e: React.FormEvent) => {
    e.preventDefault();
    setTrackErr('');
    setTrackedOrder(null);
    const num = trackNum.trim().toUpperCase();
    if (!num) return;
    const url = trackContact.trim()
      ? `/api/orders/track/${encodeURIComponent(num)}?contact=${encodeURIComponent(trackContact.trim())}`
      : `/api/orders/track/${encodeURIComponent(num)}`;
    const res = await fetch(url);
    const data = await res.json();
    if (!res.ok) {
      setTrackErr(data.error || 'Order not found.');
    } else {
      setTrackedOrder(data.order);
    }
  };

  if (mode === 'wishlist') {
    const savedProducts = allProducts.filter((p) => wishlist.includes(p.id));
    return (
      <div className="mx-auto max-w-[1320px] px-4 sm:px-8 py-12">
        <div className="border-b border-[#E5DEC9] pb-6 mb-8">
          <p className="text-xs text-[#8E6B1E] font-medium uppercase tracking-[0.14em]">Curated Saves</p>
          <h1 className="mt-1 font-display text-3xl sm:text-4xl font-semibold text-[#141414]">
            My Wishlist ({savedProducts.length})
          </h1>
        </div>

        {savedProducts.length === 0 ? (
          <div className="bg-white border border-[#E5DEC9] p-12 text-center">
            <p className="font-display text-2xl font-semibold text-[#141414]">Your wishlist is empty</p>
            <p className="mt-2 text-sm text-[#6B6459]">
              Tap the heart icon on any jewellery piece to save it for later.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {savedProducts.map((p) => (
              <ProductCard
                key={p.id}
                product={p}
                isWishlisted={true}
                onSelect={onSelectProduct}
                onAddToCart={onAddToCart}
                onToggleWishlist={onToggleWishlist}
              />
            ))}
          </div>
        )}
      </div>
    );
  }

  if (mode === 'track-order') {
    const activeStepIdx = trackedOrder
      ? ORDER_STEPS.indexOf(trackedOrder.status as (typeof ORDER_STEPS)[number])
      : -1;

    return (
      <div className="mx-auto max-w-3xl px-4 sm:px-8 py-12">
        <div className="border-b border-[#E5DEC9] pb-6 mb-8">
          <p className="text-xs text-[#8E6B1E] font-medium uppercase tracking-[0.14em]">Live Dispatch</p>
          <h1 className="mt-1 font-display text-3xl sm:text-4xl font-semibold text-[#141414]">
            Track Your Order
          </h1>
          <p className="mt-2 text-sm text-[#5A5247]">
            Enter your order number (for example, AUR-1041) to inspect real-time fulfillment status.
          </p>
        </div>

        <form onSubmit={handleTrackLookup} className="bg-white border border-[#E5DEC9] p-6 space-y-4">
          <div className="grid sm:grid-cols-2 gap-3">
            <input
              type="text"
              required
              value={trackNum}
              onChange={(e) => setTrackNum(e.target.value)}
              placeholder="Order Number (e.g., AUR-1041)"
              className="border border-[#D4CBB8] px-3.5 py-2.5 text-sm uppercase focus:border-[#C59B38] focus:outline-none"
            />
            <input
              type="text"
              value={trackContact}
              onChange={(e) => setTrackContact(e.target.value)}
              placeholder="Email or Mobile (optional for full details)"
              className="border border-[#D4CBB8] px-3.5 py-2.5 text-sm focus:border-[#C59B38] focus:outline-none"
            />
          </div>
          <button
            type="submit"
            className="inline-flex items-center gap-2 bg-[#0E0E0E] px-6 py-3 text-xs font-semibold text-[#FAF8F5] hover:bg-[#C59B38] hover:text-[#0E0E0E] transition-colors"
          >
            <Search className="h-3.5 w-3.5" />
            Track Order
          </button>
          {trackErr && <p className="text-xs text-red-700">{trackErr}</p>}
        </form>

        {trackedOrder && (
          <div className="mt-8 bg-white border border-[#E5DEC9] p-6 sm:p-8 space-y-6">
            <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#E5DEC9] pb-4">
              <div>
                <p className="text-xs text-[#6B6459]">Order {trackedOrder.orderNumber}</p>
                <h2 className="font-display text-2xl font-semibold text-[#141414]">
                  Status: {trackedOrder.status}
                </h2>
              </div>
              <p className="text-sm font-semibold tabular-nums text-[#141414]">
                {formatINR(trackedOrder.totalAmount)} · {trackedOrder.paymentMethod}
              </p>
            </div>

            {trackedOrder.status !== 'Cancelled' ? (
              <div className="grid grid-cols-5 gap-2 text-center">
                {ORDER_STEPS.map((step, idx) => {
                  const done = idx <= activeStepIdx;
                  return (
                    <div key={step} className="space-y-2">
                      <div
                        className={`h-1.5 w-full ${done ? 'bg-[#C59B38]' : 'bg-[#E5DEC9]'}`}
                      />
                      <p className={`text-[11px] font-medium ${done ? 'text-[#141414]' : 'text-[#877F73]'}`}>
                        {step}
                      </p>
                    </div>
                  );
                })}
              </div>
            ) : (
              <p className="text-sm text-red-700 font-medium">This order has been cancelled.</p>
            )}

            <p className="text-xs text-[#4E473E] bg-[#F3EDE2] p-3.5 border border-[#E5DEC9]">
              <Truck className="inline h-3.5 w-3.5 mr-1.5 text-[#8E6B1E]" />
              {trackedOrder.trackingNote}
            </p>
          </div>
        )}
      </div>
    );
  }

  // Account & Orders (requires login or shows Sign In / Sign Up)
  if (!user || !authToken) {
    return (
      <div className="mx-auto max-w-md px-4 py-14">
        <div className="bg-white border border-[#E5DEC9] p-8">
          <p className="text-xs text-[#8E6B1E] font-medium uppercase tracking-[0.14em]">
            Aurelia Account
          </p>
          <h1 className="mt-1 font-display text-3xl font-semibold text-[#141414]">
            {authTab === 'login' ? 'Welcome Back' : 'Create Your Account'}
          </h1>

          <div className="mt-5 grid grid-cols-2 bg-[#F3EDE2] p-1 border border-[#E5DEC9]">
            <button
              type="button"
              onClick={() => {
                setAuthTab('login');
                setAuthError('');
              }}
              className={`py-2 text-xs font-semibold ${
                authTab === 'login' ? 'bg-[#0E0E0E] text-[#FAF8F5]' : 'text-[#5A5247]'
              }`}
            >
              Login
            </button>
            <button
              type="button"
              onClick={() => {
                setAuthTab('signup');
                setAuthError('');
              }}
              className={`py-2 text-xs font-semibold ${
                authTab === 'signup' ? 'bg-[#0E0E0E] text-[#FAF8F5]' : 'text-[#5A5247]'
              }`}
            >
              Sign Up
            </button>
          </div>

          <form onSubmit={handleAuthSubmit} className="mt-6 space-y-4">
            {authTab === 'signup' && (
              <>
                <div>
                  <label className="block text-xs font-medium text-[#3A352E] mb-1">Full Name</label>
                  <input
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Your Full Name"
                    className="w-full border border-[#D4CBB8] px-3.5 py-2.5 text-sm focus:border-[#C59B38] focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-[#3A352E] mb-1">Mobile Number</label>
                  <input
                    type="tel"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="+91 98200 12345"
                    className="w-full border border-[#D4CBB8] px-3.5 py-2.5 text-sm focus:border-[#C59B38] focus:outline-none"
                  />
                </div>
              </>
            )}

            <div>
              <label className="block text-xs font-medium text-[#3A352E] mb-1">Email</label>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                className="w-full border border-[#D4CBB8] px-3.5 py-2.5 text-sm focus:border-[#C59B38] focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-[#3A352E] mb-1">Password</label>
              <input
                type="password"
                required
                minLength={6}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Minimum 6 characters"
                className="w-full border border-[#D4CBB8] px-3.5 py-2.5 text-sm focus:border-[#C59B38] focus:outline-none"
              />
            </div>

            {authError && <p className="text-xs text-red-700">{authError}</p>}

            <button
              type="submit"
              disabled={authLoading}
              className="w-full bg-[#0E0E0E] py-3.5 text-xs font-semibold text-[#FAF8F5] hover:bg-[#C59B38] hover:text-[#0E0E0E] transition-colors"
            >
              {authLoading ? 'Please wait...' : authTab === 'login' ? 'Sign In' : 'Create Account'}
            </button>
          </form>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-[1320px] px-4 sm:px-8 py-12">
      <div className="flex flex-wrap items-end justify-between gap-4 border-b border-[#E5DEC9] pb-6 mb-8">
        <div>
          <p className="text-xs text-[#8E6B1E] font-medium uppercase tracking-[0.14em]">Member Profile</p>
          <h1 className="mt-1 font-display text-3xl sm:text-4xl font-semibold text-[#141414]">
            Hello, {user.name}
          </h1>
          <p className="text-xs text-[#6B6459] mt-1">{user.email}</p>
        </div>
        <button
          type="button"
          onClick={onLogout}
          className="inline-flex items-center gap-2 border border-[#D4CBB8] px-4 py-2 text-xs font-medium text-[#141414] hover:border-[#0E0E0E]"
        >
          <LogOut className="h-3.5 w-3.5" />
          Sign Out
        </button>
      </div>

      <div className="grid lg:grid-cols-12 gap-8 items-start">
        {/* Saved Address & Profile */}
        <form onSubmit={handleSaveProfile} className="lg:col-span-5 bg-white border border-[#E5DEC9] p-6 space-y-4">
          <h2 className="font-display text-2xl font-semibold text-[#141414]">Saved Delivery Address</h2>
          <div>
            <label className="block text-xs font-medium text-[#3A352E] mb-1">Full Name</label>
            <input
              type="text"
              value={profileName}
              onChange={(e) => setProfileName(e.target.value)}
              className="w-full border border-[#D4CBB8] px-3 py-2 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-[#3A352E] mb-1">Mobile</label>
            <input
              type="tel"
              value={profilePhone}
              onChange={(e) => setProfilePhone(e.target.value)}
              className="w-full border border-[#D4CBB8] px-3 py-2 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-[#3A352E] mb-1">Street Address</label>
            <input
              type="text"
              value={profileAddress}
              onChange={(e) => setProfileAddress(e.target.value)}
              className="w-full border border-[#D4CBB8] px-3 py-2 text-sm"
            />
          </div>
          <div className="grid grid-cols-3 gap-2">
            <input
              type="text"
              value={profileCity}
              onChange={(e) => setProfileCity(e.target.value)}
              placeholder="City"
              className="border border-[#D4CBB8] px-3 py-2 text-sm"
            />
            <input
              type="text"
              value={profileState}
              onChange={(e) => setProfileState(e.target.value)}
              placeholder="State"
              className="border border-[#D4CBB8] px-3 py-2 text-sm"
            />
            <input
              type="text"
              value={profilePincode}
              onChange={(e) => setProfilePincode(e.target.value)}
              placeholder="PIN"
              className="border border-[#D4CBB8] px-3 py-2 text-sm"
            />
          </div>
          <button
            type="submit"
            className="bg-[#0E0E0E] px-5 py-2.5 text-xs font-semibold text-[#FAF8F5] hover:bg-[#C59B38] hover:text-[#0E0E0E] transition-colors"
          >
            Save Profile
          </button>
          {profileSaved && (
            <p className="text-xs text-[#2B593F] flex items-center gap-1">
              <Check className="h-3.5 w-3.5" /> {profileSaved}
            </p>
          )}
        </form>

        {/* Order History */}
        <div className="lg:col-span-7 space-y-4">
          <h2 className="font-display text-2xl font-semibold text-[#141414]">My Orders</h2>
          {loadingOrders ? (
            <p className="text-sm text-[#6B6459]">Loading orders...</p>
          ) : myOrders.length === 0 ? (
            <div className="bg-white border border-[#E5DEC9] p-8 text-sm text-[#6B6459]">
              <Package className="h-6 w-6 text-[#B8AE9B] mb-2" />
              You haven’t placed any orders yet.
            </div>
          ) : (
            myOrders.map((ord) => (
              <div key={ord.id} className="bg-white border border-[#E5DEC9] p-5 space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#F0EAE0] pb-3">
                  <div>
                    <p className="text-sm font-semibold text-[#141414] tabular-nums">{ord.orderNumber}</p>
                    <p className="text-xs text-[#6B6459]">
                      {new Date(ord.createdAt).toLocaleDateString('en-IN', {
                        day: 'numeric',
                        month: 'short',
                        year: 'numeric',
                      })}
                    </p>
                  </div>
                  <div className="text-right">
                    <p className="text-xs font-semibold text-[#8E6B1E]">{ord.status}</p>
                    <p className="text-sm font-semibold tabular-nums">{formatINR(ord.totalAmount)}</p>
                  </div>
                </div>
                <div className="text-xs text-[#4E473E] space-y-1">
                  {ord.items.map((it, idx) => (
                    <p key={idx}>
                      {it.name} ({it.color}, {it.size}) × {it.quantity}
                    </p>
                  ))}
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
