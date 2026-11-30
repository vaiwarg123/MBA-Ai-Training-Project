import { useEffect, useState } from 'react';
import { Lock, LogOut, Plus, Shield, Trash2 } from 'lucide-react';
import {
  ADMIN_IMAGE_PRESETS,
  MEN_CATEGORIES,
  WOMEN_CATEGORIES,
  formatINR,
} from '../constants';
import type { ContactEnquiry, Order, OrderStatus, Product, StoreSettings } from '../types';

interface AdminDashboardViewProps {
  adminToken: string | null;
  onAdminAuth: (token: string) => void;
  onAdminLogout: () => void;
  onCatalogUpdated: () => void;
  onSettingsUpdated: (settings: StoreSettings) => void;
}

type AdminTab = 'products' | 'orders' | 'enquiries' | 'settings';

export function AdminDashboardView({
  adminToken,
  onAdminAuth,
  onAdminLogout,
  onCatalogUpdated,
  onSettingsUpdated,
}: AdminDashboardViewProps) {
  const [configured, setConfigured] = useState<boolean | null>(null);
  const [passcode, setPasscode] = useState('');
  const [authError, setAuthError] = useState('');

  const [tab, setTab] = useState<AdminTab>('products');
  const [stats, setStats] = useState({
    totalRevenue: 0,
    totalOrders: 0,
    totalProducts: 0,
    lowStockCount: 0,
    totalCustomers: 0,
    newsletterCount: 0,
  });
  const [products, setProducts] = useState<Product[]>([]);
  const [orders, setOrders] = useState<Order[]>([]);
  const [enquiries, setEnquiries] = useState<ContactEnquiry[]>([]);
  const [settingsForm, setSettingsForm] = useState<StoreSettings | null>(null);
  const [notice, setNotice] = useState('');

  // New Product Form
  const [newName, setNewName] = useState('');
  const [newGender, setNewGender] = useState<'women' | 'men' | 'unisex'>('women');
  const [newCategory, setNewCategory] = useState<string>(WOMEN_CATEGORIES[0]);
  const [newStyle, setNewStyle] = useState('Traditional');
  const [newPrice, setNewPrice] = useState('2499');
  const [newDiscountPrice, setNewDiscountPrice] = useState('1799');
  const [newStock, setNewStock] = useState('20');
  const [newImage, setNewImage] = useState<string>(ADMIN_IMAGE_PRESETS[0].url);
  const [newDesc, setNewDesc] = useState('');

  useEffect(() => {
    fetch('/api/admin/status')
      .then((r) => r.json())
      .then((d) => setConfigured(Boolean(d.configured)))
      .catch(() => setConfigured(true));
  }, []);

  const loadDashboard = async (token: string) => {
    const res = await fetch('/api/admin/dashboard', {
      headers: { Authorization: `Bearer ${token}` },
    });
    if (!res.ok) return;
    const data = await res.json();
    setStats(data.stats);
    setProducts(data.products);
    setOrders(data.orders);
    setEnquiries(data.enquiries);
    setSettingsForm(data.settings);
  };

  useEffect(() => {
    if (adminToken) {
      loadDashboard(adminToken);
    }
  }, [adminToken]);

  const handleAuth = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError('');
    const endpoint = configured ? '/api/admin/login' : '/api/admin/claim';
    const res = await fetch(endpoint, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ passcode }),
    });
    const data = await res.json();
    if (!res.ok) {
      setAuthError(data.error || 'Authentication failed.');
    } else {
      setConfigured(true);
      setPasscode('');
      onAdminAuth(data.token);
    }
  };

  const handleAddProduct = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!adminToken) return;
    setNotice('');
    const res = await fetch('/api/admin/products', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${adminToken}`,
      },
      body: JSON.stringify({
        name: newName,
        gender: newGender,
        category: newCategory,
        style: newStyle,
        price: Number(newPrice),
        discountPrice: Number(newDiscountPrice),
        stock: Number(newStock),
        image: newImage,
        description: newDesc,
      }),
    });
    const data = await res.json();
    if (res.ok) {
      setNewName('');
      setNewDesc('');
      setNotice(`Added "${data.product.name}" to catalog.`);
      await loadDashboard(adminToken);
      onCatalogUpdated();
    } else {
      setNotice(data.error || 'Failed to add product.');
    }
  };

  const handleQuickUpdateProduct = async (id: string, patch: { discountPrice?: number; stock?: number }) => {
    if (!adminToken) return;
    const res = await fetch(`/api/admin/products/${id}`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${adminToken}`,
      },
      body: JSON.stringify(patch),
    });
    if (res.ok) {
      setNotice('Inventory updated.');
      await loadDashboard(adminToken);
      onCatalogUpdated();
    }
  };

  const handleDeleteProduct = async (id: string) => {
    if (!adminToken) return;
    const res = await fetch(`/api/admin/products/${id}`, {
      method: 'DELETE',
      headers: { Authorization: `Bearer ${adminToken}` },
    });
    if (res.ok) {
      setNotice('Product removed from catalog.');
      await loadDashboard(adminToken);
      onCatalogUpdated();
    }
  };

  const handleOrderStatusChange = async (orderId: string, status: OrderStatus) => {
    if (!adminToken) return;
    const res = await fetch(`/api/admin/orders/${orderId}`, {
      method: 'PATCH',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${adminToken}`,
      },
      body: JSON.stringify({ status }),
    });
    if (res.ok) {
      setNotice(`Order status updated to ${status}.`);
      await loadDashboard(adminToken);
    }
  };

  const handleSaveSettings = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!adminToken || !settingsForm) return;
    const res = await fetch('/api/admin/settings', {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${adminToken}`,
      },
      body: JSON.stringify(settingsForm),
    });
    const data = await res.json();
    if (res.ok && data.settings) {
      onSettingsUpdated(data.settings);
      setNotice('Store settings saved and published live.');
    }
  };

  if (!adminToken) {
    return (
      <div className="mx-auto max-w-md px-4 py-16">
        <div className="bg-white border border-[#E5DEC9] p-8">
          <div className="flex items-center gap-2 text-[#8E6B1E]">
            {configured ? <Lock className="h-4 w-4" /> : <Shield className="h-4 w-4" />}
            <span className="text-xs font-semibold uppercase tracking-[0.14em]">
              {configured ? 'Admin Portal' : 'First-Run Admin Setup'}
            </span>
          </div>
          <h1 className="mt-2 font-display text-3xl font-semibold text-[#141414]">
            {configured ? 'Store Management Sign In' : 'Claim Admin Access'}
          </h1>
          <p className="mt-2 text-xs text-[#5A5247] leading-relaxed">
            {configured
              ? 'Enter your admin passcode to manage products, inventory, orders, and store branding.'
              : 'No admin password is set yet. Choose a secure passcode (minimum 6 characters) to claim ownership of your store dashboard.'}
          </p>

          <form onSubmit={handleAuth} className="mt-6 space-y-4">
            <input
              type="password"
              required
              minLength={6}
              value={passcode}
              onChange={(e) => setPasscode(e.target.value)}
              placeholder={configured ? 'Enter Admin Passcode' : 'Create Admin Passcode'}
              className="w-full border border-[#D4CBB8] px-3.5 py-2.5 text-sm focus:border-[#C59B38] focus:outline-none"
            />
            {authError && <p className="text-xs text-red-700">{authError}</p>}
            <button
              type="submit"
              className="w-full bg-[#0E0E0E] py-3 text-xs font-semibold text-[#FAF8F5] hover:bg-[#C59B38] hover:text-[#0E0E0E] transition-colors"
            >
              {configured ? 'Unlock Admin Dashboard' : 'Set Passcode & Open Dashboard'}
            </button>
          </form>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-[1320px] px-4 sm:px-8 py-10">
      <div className="flex flex-wrap items-end justify-between gap-4 border-b border-[#E5DEC9] pb-6 mb-8">
        <div>
          <p className="text-xs font-medium uppercase tracking-[0.14em] text-[#8E6B1E]">
            Merchant Operations
          </p>
          <h1 className="mt-1 font-display text-3xl sm:text-4xl font-semibold text-[#141414]">
            Admin Dashboard
          </h1>
        </div>
        <button
          type="button"
          onClick={onAdminLogout}
          className="inline-flex items-center gap-2 border border-[#D4CBB8] px-4 py-2 text-xs font-medium text-[#141414] hover:border-[#0E0E0E]"
        >
          <LogOut className="h-3.5 w-3.5" />
          Lock Admin
        </button>
      </div>

      {/* KPI Strip */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        <div className="bg-white border border-[#E5DEC9] p-5">
          <p className="text-xs text-[#6B6459]">Total Revenue</p>
          <p className="mt-1 font-display text-3xl font-semibold text-[#141414] tabular-nums">
            {formatINR(stats.totalRevenue)}
          </p>
        </div>
        <div className="bg-white border border-[#E5DEC9] p-5">
          <p className="text-xs text-[#6B6459]">Total Orders</p>
          <p className="mt-1 font-display text-3xl font-semibold text-[#141414] tabular-nums">
            {stats.totalOrders}
          </p>
        </div>
        <div className="bg-white border border-[#E5DEC9] p-5">
          <p className="text-xs text-[#6B6459]">Active Jewellery SKUs</p>
          <p className="mt-1 font-display text-3xl font-semibold text-[#141414] tabular-nums">
            {stats.totalProducts}
          </p>
        </div>
        <div className="bg-white border border-[#E5DEC9] p-5">
          <p className="text-xs text-[#6B6459]">Low Stock Alerts (≤10)</p>
          <p className="mt-1 font-display text-3xl font-semibold text-[#8E6B1E] tabular-nums">
            {stats.lowStockCount}
          </p>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex flex-wrap gap-1 bg-[#F3EDE2] p-1 border border-[#E5DEC9] mb-6 w-fit">
        {(
          [
            { id: 'products', label: 'Products & Inventory' },
            { id: 'orders', label: `Orders (${orders.length})` },
            { id: 'enquiries', label: `Enquiries (${enquiries.length})` },
            { id: 'settings', label: 'Store Branding' },
          ] as const
        ).map((t) => (
          <button
            key={t.id}
            type="button"
            onClick={() => setTab(t.id)}
            className={`px-4 py-2 text-xs font-medium whitespace-nowrap ${
              tab === t.id ? 'bg-[#0E0E0E] text-[#FAF8F5]' : 'text-[#4E473E] hover:text-[#0E0E0E]'
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {notice && (
        <div className="mb-6 bg-[#F3EDE2] border border-[#C59B38] px-4 py-3 text-xs font-medium text-[#141414]">
          {notice}
        </div>
      )}

      {tab === 'products' && (
        <div className="space-y-8">
          {/* Add Product Form */}
          <form onSubmit={handleAddProduct} className="bg-white border border-[#E5DEC9] p-6 space-y-4">
            <h2 className="font-display text-2xl font-semibold text-[#141414] flex items-center gap-2">
              <Plus className="h-4 w-4 text-[#8E6B1E]" />
              Add New Jewellery Piece
            </h2>
            <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-3">
              <input
                type="text"
                required
                value={newName}
                onChange={(e) => setNewName(e.target.value)}
                placeholder="Product Name"
                className="border border-[#D4CBB8] px-3 py-2 text-sm sm:col-span-2"
              />
              <select
                value={newGender}
                onChange={(e) => {
                  const g = e.target.value as 'women' | 'men' | 'unisex';
                  setNewGender(g);
                  setNewCategory(g === 'men' ? MEN_CATEGORIES[0] : WOMEN_CATEGORIES[0]);
                }}
                className="border border-[#D4CBB8] px-3 py-2 text-sm"
              >
                <option value="women">Women</option>
                <option value="men">Men</option>
                <option value="unisex">Couple / Unisex</option>
              </select>
              <select
                value={newCategory}
                onChange={(e) => setNewCategory(e.target.value)}
                className="border border-[#D4CBB8] px-3 py-2 text-sm"
              >
                {(newGender === 'women'
                  ? WOMEN_CATEGORIES
                  : newGender === 'men'
                    ? MEN_CATEGORIES
                    : [...WOMEN_CATEGORIES, ...MEN_CATEGORIES]
                ).map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>

            <div className="grid sm:grid-cols-2 lg:grid-cols-5 gap-3">
              <input
                type="number"
                required
                min={100}
                value={newPrice}
                onChange={(e) => setNewPrice(e.target.value)}
                placeholder="MRP (₹)"
                className="border border-[#D4CBB8] px-3 py-2 text-sm tabular-nums"
              />
              <input
                type="number"
                required
                min={100}
                value={newDiscountPrice}
                onChange={(e) => setNewDiscountPrice(e.target.value)}
                placeholder="Selling Price (₹)"
                className="border border-[#D4CBB8] px-3 py-2 text-sm tabular-nums"
              />
              <input
                type="number"
                required
                min={0}
                value={newStock}
                onChange={(e) => setNewStock(e.target.value)}
                placeholder="Stock Qty"
                className="border border-[#D4CBB8] px-3 py-2 text-sm tabular-nums"
              />
              <select
                value={newStyle}
                onChange={(e) => setNewStyle(e.target.value)}
                className="border border-[#D4CBB8] px-3 py-2 text-sm"
              >
                <option>Traditional</option>
                <option>Bridal</option>
                <option>Kundan</option>
                <option>Western</option>
                <option>Minimalist</option>
                <option>Royal</option>
              </select>
              <select
                value={newImage}
                onChange={(e) => setNewImage(e.target.value)}
                className="border border-[#D4CBB8] px-3 py-2 text-sm"
              >
                {ADMIN_IMAGE_PRESETS.map((img) => (
                  <option key={img.url} value={img.url}>
                    Photo: {img.label}
                  </option>
                ))}
              </select>
            </div>

            <input
              type="text"
              value={newDesc}
              onChange={(e) => setNewDesc(e.target.value)}
              placeholder="Short product description"
              className="w-full border border-[#D4CBB8] px-3 py-2 text-sm"
            />

            <button
              type="submit"
              className="bg-[#0E0E0E] px-6 py-2.5 text-xs font-semibold text-[#FAF8F5] hover:bg-[#C59B38] hover:text-[#0E0E0E] transition-colors"
            >
              Publish Product
            </button>
          </form>

          {/* Inventory Table */}
          <div className="bg-white border border-[#E5DEC9] overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-[#F3EDE2] text-[#3A352E] border-b border-[#E5DEC9]">
                <tr>
                  <th className="p-3.5 font-semibold">Product</th>
                  <th className="p-3.5 font-semibold">Category</th>
                  <th className="p-3.5 font-semibold">MRP</th>
                  <th className="p-3.5 font-semibold">Offer Price</th>
                  <th className="p-3.5 font-semibold">Stock</th>
                  <th className="p-3.5 font-semibold text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#F0EAE0] tabular-nums">
                {products.map((p) => (
                  <tr key={p.id}>
                    <td className="p-3.5 font-medium text-[#141414] max-w-[260px] truncate">{p.name}</td>
                    <td className="p-3.5 text-[#5A5247]">
                      {p.gender} · {p.category}
                    </td>
                    <td className="p-3.5 text-[#877F73]">{formatINR(p.price)}</td>
                    <td className="p-3.5 font-semibold text-[#141414]">{formatINR(p.discountPrice)}</td>
                    <td className="p-3.5">
                      <span className={p.stock <= 10 ? 'text-amber-700 font-semibold' : 'text-[#141414]'}>
                        {p.stock}
                      </span>
                    </td>
                    <td className="p-3.5 text-right space-x-2 whitespace-nowrap">
                      <button
                        type="button"
                        onClick={() => handleQuickUpdateProduct(p.id, { stock: p.stock + 10 })}
                        className="border border-[#D4CBB8] px-2.5 py-1 hover:border-[#0E0E0E]"
                      >
                        +10 Stock
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDeleteProduct(p.id)}
                        aria-label={`Delete ${p.name}`}
                        className="inline-flex items-center p-1.5 text-red-700 hover:bg-red-50"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {tab === 'orders' && (
        <div className="space-y-4">
          {orders.length === 0 ? (
            <div className="bg-white border border-[#E5DEC9] p-10 text-center text-sm text-[#6B6459]">
              No customer orders placed yet. Orders completed through checkout appear here immediately.
            </div>
          ) : (
            orders.map((o) => (
              <div key={o.id} className="bg-white border border-[#E5DEC9] p-5 flex flex-wrap items-center justify-between gap-4">
                <div>
                  <p className="text-sm font-semibold text-[#141414] tabular-nums">
                    {o.orderNumber} · {formatINR(o.totalAmount)} ({o.paymentMethod})
                  </p>
                  <p className="text-xs text-[#5A5247] mt-0.5">
                    {o.customerName} ({o.customerPhone}) · {o.shippingAddress.city}, {o.shippingAddress.state}
                  </p>
                  <p className="text-xs text-[#877F73] mt-1">
                    {o.items.map((it) => `${it.name} × ${it.quantity}`).join(', ')}
                  </p>
                </div>

                <div className="flex items-center gap-2">
                  <label className="text-xs text-[#5A5247]">Status:</label>
                  <select
                    value={o.status}
                    onChange={(e) => handleOrderStatusChange(o.id, e.target.value as OrderStatus)}
                    className="border border-[#D4CBB8] px-3 py-1.5 text-xs font-medium text-[#141414]"
                  >
                    <option value="Confirmed">Confirmed</option>
                    <option value="Packed">Packed</option>
                    <option value="Shipped">Shipped</option>
                    <option value="Out for Delivery">Out for Delivery</option>
                    <option value="Delivered">Delivered</option>
                    <option value="Cancelled">Cancelled</option>
                  </select>
                </div>
              </div>
            ))
          )}
        </div>
      )}

      {tab === 'enquiries' && (
        <div className="space-y-4">
          {enquiries.length === 0 ? (
            <div className="bg-white border border-[#E5DEC9] p-10 text-center text-sm text-[#6B6459]">
              No contact enquiries received yet.
            </div>
          ) : (
            enquiries.map((enq) => (
              <div key={enq.id} className="bg-white border border-[#E5DEC9] p-5">
                <div className="flex justify-between text-xs text-[#6B6459]">
                  <span>
                    <strong className="text-[#141414]">{enq.name}</strong> · {enq.email} · {enq.phone}
                  </span>
                  <span>{new Date(enq.createdAt).toLocaleDateString('en-IN')}</span>
                </div>
                <p className="mt-2 text-sm font-semibold text-[#141414]">{enq.subject}</p>
                <p className="mt-1 text-sm text-[#4E473E]">{enq.message}</p>
              </div>
            ))
          )}
        </div>
      )}

      {tab === 'settings' && settingsForm && (
        <form onSubmit={handleSaveSettings} className="bg-white border border-[#E5DEC9] p-6 max-w-2xl space-y-4">
          <h2 className="font-display text-2xl font-semibold text-[#141414]">
            Customize Shop Name &amp; Store Rules
          </h2>
          <div>
            <label className="block text-xs font-medium text-[#3A352E] mb-1">Shop / Brand Name</label>
            <input
              type="text"
              value={settingsForm.brandName}
              onChange={(e) => setSettingsForm({ ...settingsForm, brandName: e.target.value })}
              className="w-full border border-[#D4CBB8] px-3.5 py-2.5 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-[#3A352E] mb-1">Announcement Bar Text</label>
            <input
              type="text"
              value={settingsForm.announcementText}
              onChange={(e) => setSettingsForm({ ...settingsForm, announcementText: e.target.value })}
              className="w-full border border-[#D4CBB8] px-3.5 py-2.5 text-sm"
            />
          </div>
          <div className="grid sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-medium text-[#3A352E] mb-1">
                Free Shipping Above (₹)
              </label>
              <input
                type="number"
                value={settingsForm.freeShippingThreshold}
                onChange={(e) =>
                  setSettingsForm({ ...settingsForm, freeShippingThreshold: Number(e.target.value) })
                }
                className="w-full border border-[#D4CBB8] px-3.5 py-2.5 text-sm tabular-nums"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-[#3A352E] mb-1">
                Standard Shipping Fee (₹)
              </label>
              <input
                type="number"
                value={settingsForm.standardShippingFee}
                onChange={(e) =>
                  setSettingsForm({ ...settingsForm, standardShippingFee: Number(e.target.value) })
                }
                className="w-full border border-[#D4CBB8] px-3.5 py-2.5 text-sm tabular-nums"
              />
            </div>
          </div>
          <button
            type="submit"
            className="bg-[#0E0E0E] px-6 py-3 text-xs font-semibold text-[#FAF8F5] hover:bg-[#C59B38] hover:text-[#0E0E0E] transition-colors"
          >
            Save Store Branding
          </button>
        </form>
      )}
    </div>
  );
}
