import { Minus, Plus, ShoppingBag, Trash2, X } from 'lucide-react';
import { formatINR } from '../constants';
import type { CartItem, StoreSettings } from '../types';
import { SmartImage } from './SmartImage';

interface CartDrawerProps {
  open: boolean;
  items: CartItem[];
  settings: StoreSettings;
  onClose: () => void;
  onUpdateQty: (productId: string, color: string, size: string, delta: number) => void;
  onRemoveItem: (productId: string, color: string, size: string) => void;
  onProceedToCheckout: () => void;
}

export function CartDrawer({
  open,
  items,
  settings,
  onClose,
  onUpdateQty,
  onRemoveItem,
  onProceedToCheckout,
}: CartDrawerProps) {
  if (!open) return null;

  const subtotal = items.reduce((sum, i) => sum + i.discountPrice * i.quantity, 0);
  const freeRemaining = Math.max(0, settings.freeShippingThreshold - subtotal);
  const progressPct = Math.min(100, Math.round((subtotal / settings.freeShippingThreshold) * 100));

  return (
    <div className="fixed inset-0 z-50 flex justify-end bg-black/50 backdrop-blur-[2px]">
      <div
        className="fixed inset-0"
        onClick={onClose}
        aria-hidden="true"
      />
      <aside
        className="relative z-10 flex h-full w-full max-w-md flex-col bg-[#FAF8F5] shadow-2xl border-l border-[#E5DEC9]"
        aria-label="Shopping Bag"
      >
        <div className="flex items-center justify-between border-b border-[#E5DEC9] px-6 py-5">
          <div className="flex items-center gap-2.5">
            <ShoppingBag className="h-4 w-4 text-[#8E6B1E]" />
            <h2 className="font-display text-2xl font-semibold text-[#141414]">
              Your Bag ({items.reduce((s, i) => s + i.quantity, 0)})
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close shopping bag"
            className="p-2 text-[#5A5247] hover:text-[#141414]"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Free Shipping Bar */}
        <div className="bg-[#F3EDE2] px-6 py-3 border-b border-[#E5DEC9]">
          <p className="text-xs text-[#3A352E] tabular-nums">
            {freeRemaining === 0
              ? 'You unlocked complimentary insured shipping.'
              : `Add ${formatINR(freeRemaining)} more for complimentary shipping.`}
          </p>
          <div className="mt-2 h-1.5 w-full bg-[#DFD5BE] overflow-hidden">
            <div
              className="h-full bg-[#C59B38] transition-all duration-300"
              style={{ width: `${progressPct}%` }}
            />
          </div>
        </div>

        {/* Items */}
        <div className="flex-1 overflow-y-auto px-6 py-5 space-y-5">
          {items.length === 0 ? (
            <div className="py-16 text-center">
              <ShoppingBag className="mx-auto h-9 w-9 text-[#B8AE9B]" strokeWidth={1.3} />
              <p className="mt-4 font-display text-2xl font-semibold text-[#141414]">
                Your bag is empty
              </p>
              <p className="mt-1 text-xs text-[#6B6459]">
                Explore our handcrafted women’s and men’s collections to begin.
              </p>
            </div>
          ) : (
            items.map((item) => (
              <div
                key={`${item.productId}-${item.color}-${item.size}`}
                className="flex gap-4 pb-5 border-b border-[#E5DEC9]"
              >
                <div className="h-20 w-24 shrink-0 overflow-hidden bg-[#F3EDE2] border border-[#E5DEC9]">
                  <SmartImage src={item.image} alt={item.name} className="h-full w-full object-cover" />
                </div>
                <div className="flex flex-1 flex-col justify-between min-w-0">
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <p className="text-sm font-semibold text-[#141414] truncate">{item.name}</p>
                      <p className="mt-0.5 text-xs text-[#6B6459] truncate">
                        {item.color} · {item.size}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => onRemoveItem(item.productId, item.color, item.size)}
                      aria-label={`Remove ${item.name}`}
                      className="text-[#877F73] hover:text-red-700 p-1 shrink-0"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>

                  <div className="mt-3 flex items-center justify-between">
                    <div className="inline-flex items-center border border-[#D4CBB8] bg-white">
                      <button
                        type="button"
                        onClick={() => onUpdateQty(item.productId, item.color, item.size, -1)}
                        aria-label="Decrease quantity"
                        className="p-1.5 text-[#141414] hover:bg-[#F3EDE2]"
                      >
                        <Minus className="h-3 w-3" />
                      </button>
                      <span className="w-7 text-center text-xs font-medium tabular-nums">
                        {item.quantity}
                      </span>
                      <button
                        type="button"
                        onClick={() => onUpdateQty(item.productId, item.color, item.size, 1)}
                        aria-label="Increase quantity"
                        className="p-1.5 text-[#141414] hover:bg-[#F3EDE2]"
                      >
                        <Plus className="h-3 w-3" />
                      </button>
                    </div>

                    <p className="text-sm font-semibold text-[#141414] tabular-nums">
                      {formatINR(item.discountPrice * item.quantity)}
                    </p>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>

        {/* Footer */}
        {items.length > 0 && (
          <div className="border-t border-[#E5DEC9] bg-white px-6 py-5 space-y-4">
            <div className="space-y-1.5 text-sm">
              <div className="flex justify-between text-[#5A5247]">
                <span>Subtotal</span>
                <span className="tabular-nums font-medium text-[#141414]">{formatINR(subtotal)}</span>
              </div>
              <div className="flex justify-between text-xs text-[#6B6459]">
                <span>Estimated Delivery</span>
                <span className="tabular-nums">
                  {freeRemaining === 0 ? 'Complimentary' : formatINR(settings.standardShippingFee)}
                </span>
              </div>
            </div>
            <button
              type="button"
              onClick={onProceedToCheckout}
              className="w-full bg-[#0E0E0E] py-3.5 text-sm font-semibold text-[#FAF8F5] hover:bg-[#C59B38] hover:text-[#0E0E0E] transition-colors"
            >
              Proceed to Checkout
            </button>
          </div>
        )}
      </aside>
    </div>
  );
}
