import { useState } from 'react';
import {
  CheckCircle2,
  CreditCard,
  Landmark,
  Lock,
  ShieldCheck,
  Smartphone,
  Tag,
  Truck,
} from 'lucide-react';
import { formatINR } from '../constants';
import type { CartItem, Order, PaymentMethod, StoreSettings, UserProfile } from '../types';
import { SmartImage } from './SmartImage';

interface CheckoutViewProps {
  items: CartItem[];
  settings: StoreSettings;
  user: UserProfile | null;
  authToken: string | null;
  onOrderSuccess: (order: Order) => void;
  onBackToShop: () => void;
  onTrackOrder: (orderNumber: string) => void;
}

export function CheckoutView({
  items,
  settings,
  user,
  authToken,
  onOrderSuccess,
  onBackToShop,
  onTrackOrder,
}: CheckoutViewProps) {
  const [customerName, setCustomerName] = useState(user?.name || '');
  const [customerEmail, setCustomerEmail] = useState(user?.email || '');
  const [customerPhone, setCustomerPhone] = useState(user?.phone || '');
  const [address, setAddress] = useState(user?.address || '');
  const [city, setCity] = useState(user?.city || '');
  const [stateName, setStateName] = useState(user?.state || '');
  const [pincode, setPincode] = useState(user?.pincode || '');

  const [couponInput, setCouponInput] = useState('');
  const [appliedCoupon, setAppliedCoupon] = useState<{ code: string; discountAmount: number } | null>(null);
  const [couponMsg, setCouponMsg] = useState('');

  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('UPI');
  const [upiId, setUpiId] = useState('');
  const [cardNumber, setCardNumber] = useState('');
  const [cardExpiry, setCardExpiry] = useState('');
  const [cardCvv, setCardCvv] = useState('');
  const [selectedBank, setSelectedBank] = useState('HDFC Bank');

  const [errorMsg, setErrorMsg] = useState('');
  const [processing, setProcessing] = useState(false);
  const [confirmedOrder, setConfirmedOrder] = useState<Order | null>(null);

  const subtotal = items.reduce((s, i) => s + i.discountPrice * i.quantity, 0);
  const discountAmount = appliedCoupon ? appliedCoupon.discountAmount : 0;
  const afterDiscount = Math.max(0, subtotal - discountAmount);
  const deliveryCharge =
    afterDiscount >= settings.freeShippingThreshold || items.length === 0
      ? 0
      : settings.standardShippingFee;
  const grandTotal = afterDiscount + deliveryCharge;

  const handleApplyCoupon = async () => {
    const code = couponInput.trim().toUpperCase();
    if (!code) return;
    setCouponMsg('');
    try {
      const res = await fetch('/api/coupons/validate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ code, subtotal }),
      });
      const data = await res.json();
      if (!res.ok) {
        setAppliedCoupon(null);
        setCouponMsg(data.error || 'Invalid coupon code.');
      } else {
        setAppliedCoupon({ code: data.coupon.code, discountAmount: data.discountAmount });
        setCouponMsg(`${data.coupon.code} applied — you save ${formatINR(data.discountAmount)}.`);
      }
    } catch {
      setCouponMsg('Could not validate coupon right now.');
    }
  };

  const handlePlaceOrder = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');

    if (paymentMethod === 'UPI' && !upiId.includes('@')) {
      setErrorMsg('Please enter a valid UPI ID (e.g., name@okaxis).');
      return;
    }
    if (paymentMethod === 'CARD') {
      const digits = cardNumber.replace(/\s+/g, '');
      if (digits.length < 12 || !cardExpiry.trim() || cardCvv.trim().length < 3) {
        setErrorMsg('Please enter valid card details for secure payment.');
        return;
      }
    }

    setProcessing(true);
    try {
      const headers: Record<string, string> = { 'Content-Type': 'application/json' };
      if (authToken) headers.Authorization = `Bearer ${authToken}`;

      const paymentRef =
        paymentMethod === 'UPI'
          ? `UPI-${upiId.split('@')[0].toUpperCase().slice(0, 8)}-${Date.now().toString().slice(-4)}`
          : paymentMethod === 'CARD'
            ? `CARD-${cardNumber.replace(/\s+/g, '').slice(-4)}-${Date.now().toString().slice(-4)}`
            : paymentMethod === 'NETBANKING'
              ? `NB-${selectedBank.slice(0, 4).toUpperCase()}-${Date.now().toString().slice(-4)}`
              : '';

      const res = await fetch('/api/orders', {
        method: 'POST',
        headers,
        body: JSON.stringify({
          customerName,
          customerEmail,
          customerPhone,
          shippingAddress: { address, city, state: stateName, pincode },
          items: items.map((i) => ({
            productId: i.productId,
            color: i.color,
            size: i.size,
            quantity: i.quantity,
          })),
          couponCode: appliedCoupon?.code || '',
          paymentMethod,
          paymentReference: paymentRef,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setErrorMsg(data.error || 'Could not complete checkout.');
      } else {
        setConfirmedOrder(data.order);
        onOrderSuccess(data.order);
      }
    } catch {
      setErrorMsg('Network error while placing order. Please retry.');
    } finally {
      setProcessing(false);
    }
  };

  if (confirmedOrder) {
    return (
      <div className="mx-auto max-w-3xl px-4 sm:px-8 py-14">
        <div className="bg-white border border-[#E5DEC9] p-8 sm:p-12">
          <div className="flex items-center gap-3 text-[#2B593F]">
            <CheckCircle2 className="h-7 w-7 shrink-0" />
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.14em]">Order Confirmed</p>
              <h1 className="font-display text-3xl sm:text-4xl font-semibold text-[#141414]">
                Thank you, {confirmedOrder.customerName}
              </h1>
            </div>
          </div>

          <p className="mt-4 text-sm text-[#4E473E] leading-relaxed">
            Your order <strong className="text-[#141414]">{confirmedOrder.orderNumber}</strong> is confirmed and being prepared at our atelier. A receipt has been recorded for <strong className="text-[#141414]">{confirmedOrder.customerEmail}</strong>.
          </p>

          <div className="mt-6 grid sm:grid-cols-3 gap-4 bg-[#F3EDE2] border border-[#E5DEC9] p-5 text-xs">
            <div>
              <p className="text-[#6B6459]">Order Number</p>
              <p className="mt-1 font-semibold text-[#141414] tabular-nums">{confirmedOrder.orderNumber}</p>
            </div>
            <div>
              <p className="text-[#6B6459]">Payment Method</p>
              <p className="mt-1 font-semibold text-[#141414]">
                {confirmedOrder.paymentMethod} · {confirmedOrder.paymentStatus}
              </p>
            </div>
            <div>
              <p className="text-[#6B6459]">Total Paid / Payable</p>
              <p className="mt-1 font-semibold text-[#141414] tabular-nums">
                {formatINR(confirmedOrder.totalAmount)}
              </p>
            </div>
          </div>

          <div className="mt-6 space-y-3 border-t border-[#E5DEC9] pt-6">
            <h2 className="text-xs font-semibold uppercase tracking-wider text-[#6B6459]">
              Order Summary
            </h2>
            {confirmedOrder.items.map((item, idx) => (
              <div key={idx} className="flex items-center justify-between text-sm">
                <span>
                  {item.name} ({item.color}, {item.size}) × {item.quantity}
                </span>
                <span className="tabular-nums font-medium">{formatINR(item.price * item.quantity)}</span>
              </div>
            ))}
          </div>

          <div className="mt-8 flex flex-wrap gap-3">
            <button
              type="button"
              onClick={() => onTrackOrder(confirmedOrder.orderNumber)}
              className="bg-[#0E0E0E] px-6 py-3 text-xs font-semibold text-[#FAF8F5] hover:bg-[#C59B38] hover:text-[#0E0E0E] transition-colors"
            >
              Track Order Live
            </button>
            <button
              type="button"
              onClick={onBackToShop}
              className="border border-[#141414] px-6 py-3 text-xs font-semibold text-[#141414] hover:bg-[#F3EDE2] transition-colors"
            >
              Continue Shopping
            </button>
          </div>
        </div>
      </div>
    );
  }

  if (items.length === 0) {
    return (
      <div className="mx-auto max-w-2xl px-4 py-20 text-center">
        <h1 className="font-display text-3xl font-semibold text-[#141414]">Your shopping bag is empty</h1>
        <p className="mt-2 text-sm text-[#5A5247]">Add handcrafted pieces before proceeding to checkout.</p>
        <button
          type="button"
          onClick={onBackToShop}
          className="mt-6 bg-[#0E0E0E] px-6 py-3 text-xs font-semibold text-[#FAF8F5]"
        >
          Browse Collection
        </button>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-[1320px] px-4 sm:px-8 py-10 sm:py-14">
      <div className="border-b border-[#E5DEC9] pb-6 mb-8 flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="text-xs text-[#8E6B1E] font-medium uppercase tracking-[0.14em]">
            Encrypted Checkout
          </p>
          <h1 className="mt-1 font-display text-3xl sm:text-4xl font-semibold text-[#141414]">
            Shipping &amp; Payment
          </h1>
        </div>
        <div className="flex items-center gap-2 text-xs text-[#5A5247]">
          <Lock className="h-3.5 w-3.5 text-[#8E6B1E]" />
          <span>256-bit Secure Gateway · Insured Pan-India Delivery</span>
        </div>
      </div>

      <form onSubmit={handlePlaceOrder} className="grid lg:grid-cols-12 gap-10 items-start">
        {/* Left: Shipping & Payment */}
        <div className="lg:col-span-7 space-y-8">
          <div className="bg-white border border-[#E5DEC9] p-6 sm:p-8 space-y-5">
            <h2 className="font-display text-2xl font-semibold text-[#141414]">
              01. Delivery Details
            </h2>
            <div className="grid sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-medium text-[#3A352E] mb-1.5">Full Name</label>
                <input
                  type="text"
                  required
                  value={customerName}
                  onChange={(e) => setCustomerName(e.target.value)}
                  placeholder="Aarav / Diya Sharma"
                  className="w-full border border-[#D4CBB8] px-3.5 py-2.5 text-sm focus:border-[#C59B38] focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-[#3A352E] mb-1.5">Mobile Number</label>
                <input
                  type="tel"
                  required
                  value={customerPhone}
                  onChange={(e) => setCustomerPhone(e.target.value)}
                  placeholder="+91 98200 12345"
                  className="w-full border border-[#D4CBB8] px-3.5 py-2.5 text-sm focus:border-[#C59B38] focus:outline-none"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-medium text-[#3A352E] mb-1.5">Email Address</label>
              <input
                type="email"
                required
                value={customerEmail}
                onChange={(e) => setCustomerEmail(e.target.value)}
                placeholder="you@example.com"
                className="w-full border border-[#D4CBB8] px-3.5 py-2.5 text-sm focus:border-[#C59B38] focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-[#3A352E] mb-1.5">Street Address &amp; Landmark</label>
              <input
                type="text"
                required
                value={address}
                onChange={(e) => setAddress(e.target.value)}
                placeholder="Flat 402, Heritage Residency, MG Road"
                className="w-full border border-[#D4CBB8] px-3.5 py-2.5 text-sm focus:border-[#C59B38] focus:outline-none"
              />
            </div>

            <div className="grid sm:grid-cols-3 gap-4">
              <div>
                <label className="block text-xs font-medium text-[#3A352E] mb-1.5">City</label>
                <input
                  type="text"
                  required
                  value={city}
                  onChange={(e) => setCity(e.target.value)}
                  placeholder="Mumbai"
                  className="w-full border border-[#D4CBB8] px-3.5 py-2.5 text-sm focus:border-[#C59B38] focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-[#3A352E] mb-1.5">State</label>
                <input
                  type="text"
                  required
                  value={stateName}
                  onChange={(e) => setStateName(e.target.value)}
                  placeholder="Maharashtra"
                  className="w-full border border-[#D4CBB8] px-3.5 py-2.5 text-sm focus:border-[#C59B38] focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-[#3A352E] mb-1.5">PIN Code</label>
                <input
                  type="text"
                  required
                  value={pincode}
                  onChange={(e) => setPincode(e.target.value)}
                  placeholder="400001"
                  className="w-full border border-[#D4CBB8] px-3.5 py-2.5 text-sm tabular-nums focus:border-[#C59B38] focus:outline-none"
                />
              </div>
            </div>
          </div>

          {/* Payment Options */}
          <div className="bg-white border border-[#E5DEC9] p-6 sm:p-8 space-y-5">
            <h2 className="font-display text-2xl font-semibold text-[#141414]">
              02. Payment Method
            </h2>

            <div className="grid sm:grid-cols-2 gap-3">
              {(
                [
                  { id: 'UPI', label: 'UPI (GPay, PhonePe, Paytm)', icon: Smartphone },
                  { id: 'CARD', label: 'Credit / Debit Card', icon: CreditCard },
                  { id: 'NETBANKING', label: 'NetBanking', icon: Landmark },
                  { id: 'COD', label: 'Cash on Delivery (COD)', icon: Truck },
                ] as const
              ).map((method) => {
                const Icon = method.icon;
                const active = paymentMethod === method.id;
                return (
                  <button
                    key={method.id}
                    type="button"
                    onClick={() => setPaymentMethod(method.id)}
                    className={`flex items-center gap-3 p-4 border text-left transition-colors ${
                      active
                        ? 'border-[#0E0E0E] bg-[#F3EDE2] text-[#0E0E0E]'
                        : 'border-[#E5DEC9] bg-white text-[#4E473E] hover:border-[#C59B38]'
                    }`}
                  >
                    <Icon className={`h-4 w-4 shrink-0 ${active ? 'text-[#8E6B1E]' : ''}`} />
                    <span className="text-xs font-semibold">{method.label}</span>
                  </button>
                );
              })}
            </div>

            {paymentMethod === 'UPI' && (
              <div className="bg-[#FAF8F5] border border-[#E5DEC9] p-4 space-y-3">
                <label className="block text-xs font-medium text-[#3A352E]">
                  Enter UPI ID for instant verification
                </label>
                <input
                  type="text"
                  value={upiId}
                  onChange={(e) => setUpiId(e.target.value)}
                  placeholder="yourname@okaxis"
                  className="w-full border border-[#D4CBB8] bg-white px-3.5 py-2.5 text-sm focus:border-[#C59B38] focus:outline-none"
                />
                <p className="text-[11px] text-[#6B6459]">
                  Supports Google Pay, PhonePe, Paytm, BHIM &amp; all major UPI apps.
                </p>
              </div>
            )}

            {paymentMethod === 'CARD' && (
              <div className="bg-[#FAF8F5] border border-[#E5DEC9] p-4 space-y-3">
                <div>
                  <label className="block text-xs font-medium text-[#3A352E] mb-1">Card Number</label>
                  <input
                    type="text"
                    value={cardNumber}
                    onChange={(e) => setCardNumber(e.target.value)}
                    placeholder="4532 8910 2345 6789"
                    maxLength={19}
                    className="w-full border border-[#D4CBB8] bg-white px-3.5 py-2.5 text-sm tabular-nums focus:border-[#C59B38] focus:outline-none"
                  />
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-medium text-[#3A352E] mb-1">Expiry (MM/YY)</label>
                    <input
                      type="text"
                      value={cardExpiry}
                      onChange={(e) => setCardExpiry(e.target.value)}
                      placeholder="08/29"
                      maxLength={5}
                      className="w-full border border-[#D4CBB8] bg-white px-3.5 py-2.5 text-sm tabular-nums focus:border-[#C59B38] focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-[#3A352E] mb-1">CVV</label>
                    <input
                      type="password"
                      value={cardCvv}
                      onChange={(e) => setCardCvv(e.target.value)}
                      placeholder="•••"
                      maxLength={4}
                      className="w-full border border-[#D4CBB8] bg-white px-3.5 py-2.5 text-sm tabular-nums focus:border-[#C59B38] focus:outline-none"
                    />
                  </div>
                </div>
              </div>
            )}

            {paymentMethod === 'NETBANKING' && (
              <div className="bg-[#FAF8F5] border border-[#E5DEC9] p-4">
                <label className="block text-xs font-medium text-[#3A352E] mb-1.5">Select Bank</label>
                <select
                  value={selectedBank}
                  onChange={(e) => setSelectedBank(e.target.value)}
                  className="w-full border border-[#D4CBB8] bg-white px-3.5 py-2.5 text-sm focus:border-[#C59B38] focus:outline-none"
                >
                  <option>HDFC Bank</option>
                  <option>ICICI Bank</option>
                  <option>State Bank of India</option>
                  <option>Axis Bank</option>
                  <option>Kotak Mahindra Bank</option>
                </select>
              </div>
            )}

            {paymentMethod === 'COD' && (
              <div className="bg-[#FAF8F5] border border-[#E5DEC9] p-4 text-xs text-[#3A352E]">
                Pay <strong className="tabular-nums">{formatINR(grandTotal)}</strong> via Cash or UPI QR to our courier partner upon insured doorstep delivery.
              </div>
            )}

            {errorMsg && (
              <p className="text-xs font-medium text-red-700 bg-red-50 border border-red-200 px-3.5 py-2.5">
                {errorMsg}
              </p>
            )}
          </div>
        </div>

        {/* Right: Summary & Coupon */}
        <aside className="lg:col-span-5 bg-[#F3EDE2] border border-[#E5DEC9] p-6 sm:p-8 space-y-6 lg:sticky lg:top-24">
          <h2 className="font-display text-2xl font-semibold text-[#141414]">Order Summary</h2>

          <div className="space-y-4 max-h-72 overflow-y-auto pr-1">
            {items.map((item) => (
              <div key={`${item.productId}-${item.color}-${item.size}`} className="flex gap-3">
                <div className="h-16 w-20 shrink-0 overflow-hidden bg-white border border-[#DFD5BE]">
                  <SmartImage src={item.image} alt={item.name} className="h-full w-full object-cover" />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-xs font-semibold text-[#141414] truncate">{item.name}</p>
                  <p className="text-[11px] text-[#6B6459]">
                    {item.color} · {item.size} · Qty {item.quantity}
                  </p>
                </div>
                <p className="text-xs font-semibold text-[#141414] tabular-nums shrink-0">
                  {formatINR(item.discountPrice * item.quantity)}
                </p>
              </div>
            ))}
          </div>

          {/* Discount Coupon */}
          <div className="pt-4 border-t border-[#DFD5BE]">
            <label className="flex items-center gap-1.5 text-xs font-semibold text-[#141414] mb-2">
              <Tag className="h-3.5 w-3.5 text-[#8E6B1E]" />
              Apply Discount Coupon
            </label>
            <div className="flex gap-2">
              <input
                type="text"
                value={couponInput}
                onChange={(e) => setCouponInput(e.target.value)}
                placeholder="Try AURELIA10 or ROYAL15"
                className="flex-1 border border-[#D4CBB8] bg-white px-3 py-2 text-xs uppercase focus:border-[#C59B38] focus:outline-none"
              />
              <button
                type="button"
                onClick={handleApplyCoupon}
                className="bg-[#0E0E0E] px-4 py-2 text-xs font-medium text-[#FAF8F5] hover:bg-[#C59B38] hover:text-[#0E0E0E] transition-colors"
              >
                Apply
              </button>
            </div>
            {couponMsg && <p className="mt-1.5 text-xs text-[#8E6B1E]">{couponMsg}</p>}
          </div>

          {/* Totals */}
          <div className="pt-4 border-t border-[#DFD5BE] space-y-2 text-sm tabular-nums">
            <div className="flex justify-between text-[#4E473E]">
              <span>Subtotal</span>
              <span>{formatINR(subtotal)}</span>
            </div>
            {discountAmount > 0 && (
              <div className="flex justify-between text-[#2B593F] font-medium">
                <span>Coupon ({appliedCoupon?.code})</span>
                <span>−{formatINR(discountAmount)}</span>
              </div>
            )}
            <div className="flex justify-between text-[#4E473E]">
              <span>Delivery Charges</span>
              <span>{deliveryCharge === 0 ? 'Complimentary' : formatINR(deliveryCharge)}</span>
            </div>
            <div className="flex justify-between pt-3 border-t border-[#DFD5BE] text-base font-semibold text-[#141414]">
              <span>Grand Total</span>
              <span>{formatINR(grandTotal)}</span>
            </div>
          </div>

          <button
            type="submit"
            disabled={processing}
            className="w-full bg-[#0E0E0E] py-4 text-sm font-semibold text-[#FAF8F5] hover:bg-[#C59B38] hover:text-[#0E0E0E] transition-colors disabled:opacity-50"
          >
            {processing
              ? 'Verifying & Confirming Order...'
              : paymentMethod === 'COD'
                ? `Place COD Order · ${formatINR(grandTotal)}`
                : `Pay ${formatINR(grandTotal)} & Confirm Order`}
          </button>

          <p className="flex items-center justify-center gap-1.5 text-[11px] text-[#6B6459]">
            <ShieldCheck className="h-3.5 w-3.5 text-[#8E6B1E]" />
            Quality-checked before dispatch · 7-day easy returns
          </p>
        </aside>
      </form>
    </div>
  );
}
