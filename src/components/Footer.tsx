import { Instagram, Facebook, Youtube, MessageCircle } from 'lucide-react';
import type { StoreSettings } from '../types';
import type { AppPage } from './Header';

interface FooterProps {
  settings: StoreSettings;
  onNavigate: (page: AppPage, options?: { category?: string }) => void;
  onOpenWhatsapp: () => void;
}

export function Footer({ settings, onNavigate, onOpenWhatsapp }: FooterProps) {
  return (
    <footer className="bg-[#0E0E0E] text-[#EFE8DA] border-t border-[#262626]">
      <div className="mx-auto max-w-[1320px] px-4 sm:px-8 py-14 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-10">
        <div>
          <p className="font-display text-2xl font-semibold text-[#FAF8F5]">
            {settings.brandName}
          </p>
          <p className="mt-3 text-xs leading-relaxed text-[#A89F91] max-w-xs">
            Luxury imitation jewellery crafted for women and men—combining heritage Kundan brilliance, everyday minimalism, and anti-tarnish finishes.
          </p>
          <div className="mt-5 flex items-center gap-4 text-[#C59B38]">
            <a
              href="https://instagram.com"
              target="_blank"
              rel="noreferrer"
              aria-label="Instagram"
              className="hover:text-[#FAF8F5] transition-colors"
            >
              <Instagram className="h-4 w-4" />
            </a>
            <a
              href="https://facebook.com"
              target="_blank"
              rel="noreferrer"
              aria-label="Facebook"
              className="hover:text-[#FAF8F5] transition-colors"
            >
              <Facebook className="h-4 w-4" />
            </a>
            <a
              href="https://youtube.com"
              target="_blank"
              rel="noreferrer"
              aria-label="YouTube"
              className="hover:text-[#FAF8F5] transition-colors"
            >
              <Youtube className="h-4 w-4" />
            </a>
          </div>
        </div>

        <div>
          <h3 className="font-sans text-xs font-semibold uppercase tracking-[0.14em] text-[#C59B38] mb-4">
            Collections
          </h3>
          <ul className="space-y-2.5 text-xs text-[#BFB6A6]">
            <li>
              <button type="button" onClick={() => onNavigate('women')} className="hover:text-white">
                Women’s Collection
              </button>
            </li>
            <li>
              <button type="button" onClick={() => onNavigate('men')} className="hover:text-white">
                Men’s Collection
              </button>
            </li>
            <li>
              <button type="button" onClick={() => onNavigate('new-arrivals')} className="hover:text-white">
                New Arrivals
              </button>
            </li>
            <li>
              <button type="button" onClick={() => onNavigate('best-sellers')} className="hover:text-white">
                Best Sellers
              </button>
            </li>
            <li>
              <button type="button" onClick={() => onNavigate('offers')} className="hover:text-white">
                Offers &amp; Discounts
              </button>
            </li>
          </ul>
        </div>

        <div>
          <h3 className="font-sans text-xs font-semibold uppercase tracking-[0.14em] text-[#C59B38] mb-4">
            Customer Care
          </h3>
          <ul className="space-y-2.5 text-xs text-[#BFB6A6]">
            <li>
              <button type="button" onClick={() => onNavigate('account')} className="hover:text-white">
                My Account
              </button>
            </li>
            <li>
              <button type="button" onClick={() => onNavigate('wishlist')} className="hover:text-white">
                Wishlist
              </button>
            </li>
            <li>
              <button type="button" onClick={() => onNavigate('orders')} className="hover:text-white">
                My Orders
              </button>
            </li>
            <li>
              <button type="button" onClick={() => onNavigate('track-order')} className="hover:text-white">
                Track Order
              </button>
            </li>
            <li>
              <button type="button" onClick={() => onNavigate('contact')} className="hover:text-white">
                Contact Us
              </button>
            </li>
          </ul>
        </div>

        <div>
          <h3 className="font-sans text-xs font-semibold uppercase tracking-[0.14em] text-[#C59B38] mb-4">
            House &amp; Policies
          </h3>
          <ul className="space-y-2.5 text-xs text-[#BFB6A6]">
            <li>
              <button type="button" onClick={() => onNavigate('about')} className="hover:text-white">
                About Us
              </button>
            </li>
            <li>
              <button type="button" onClick={() => onNavigate('shipping')} className="hover:text-white">
                Shipping Policy
              </button>
            </li>
            <li>
              <button type="button" onClick={() => onNavigate('returns')} className="hover:text-white">
                Return &amp; Refund Policy
              </button>
            </li>
            <li>
              <button type="button" onClick={() => onNavigate('privacy')} className="hover:text-white">
                Privacy Policy
              </button>
            </li>
            <li>
              <button type="button" onClick={() => onNavigate('admin')} className="text-[#C59B38] hover:text-white">
                Admin Dashboard
              </button>
            </li>
          </ul>
        </div>
      </div>

      <div className="border-t border-[#211E19] px-4 sm:px-8 py-5 mx-auto max-w-[1320px] flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-[#8E867A]">
        <p>© {new Date().getFullYear()} {settings.brandName}. All rights reserved.</p>
        <button
          type="button"
          onClick={onOpenWhatsapp}
          className="inline-flex items-center gap-2 text-[#C59B38] hover:text-[#FAF8F5] transition-colors"
        >
          <MessageCircle className="h-3.5 w-3.5" />
          WhatsApp Jewellery Concierge
        </button>
      </div>
    </footer>
  );
}
