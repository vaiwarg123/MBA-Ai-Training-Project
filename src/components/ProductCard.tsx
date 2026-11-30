import { Heart, ShoppingBag, Star } from 'lucide-react';
import type { Product } from '../types';
import { formatINR } from '../constants';
import { SmartImage } from './SmartImage';

interface ProductCardProps {
  product: Product;
  isWishlisted: boolean;
  onSelect: (product: Product) => void;
  onAddToCart: (product: Product) => void;
  onToggleWishlist: (productId: string) => void;
}

export function ProductCard({
  product,
  isWishlisted,
  onSelect,
  onAddToCart,
  onToggleWishlist,
}: ProductCardProps) {
  const savingsPct =
    product.price > product.discountPrice
      ? Math.round(((product.price - product.discountPrice) / product.price) * 100)
      : 0;

  return (
    <article className="group flex flex-col bg-white border border-[#E8E0CE] transition-all duration-200 hover:-translate-y-0.5 hover:shadow-[0_14px_30px_-14px_rgba(14,14,14,0.16)]">
      <div className="relative aspect-[4/3] w-full overflow-hidden bg-[#F3EDE2]">
        <button
          type="button"
          onClick={() => onSelect(product)}
          className="block h-full w-full text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C59B38]"
          aria-label={`View ${product.name}`}
        >
          <SmartImage
            src={product.images[0]}
            alt={product.name}
            className="h-full w-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.03]"
          />
        </button>

        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            onToggleWishlist(product.id);
          }}
          aria-label={isWishlisted ? `Remove ${product.name} from wishlist` : `Save ${product.name} to wishlist`}
          className="absolute top-3 right-3 flex h-10 w-10 items-center justify-center bg-[#FAF8F5]/92 text-[#141414] backdrop-blur-sm transition-colors hover:bg-[#0E0E0E] hover:text-[#FAF8F5] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C59B38]"
        >
          <Heart
            className="h-4 w-4"
            strokeWidth={1.6}
            fill={isWishlisted ? '#C59B38' : 'none'}
            color={isWishlisted ? '#C59B38' : 'currentColor'}
          />
        </button>
      </div>

      <div className="flex flex-1 flex-col justify-between p-5">
        <div>
          <div className="flex items-center justify-between gap-2 text-xs text-[#6B6459]">
            <span className="truncate">
              {product.category}
              <span aria-hidden="true"> · </span>
              {product.style}
            </span>
            <span className="inline-flex items-center gap-1 shrink-0 tabular-nums text-[#141414]">
              <Star className="h-3 w-3 fill-[#C59B38] text-[#C59B38]" />
              {product.rating.toFixed(1)}
            </span>
          </div>

          <button
            type="button"
            onClick={() => onSelect(product)}
            className="mt-2 block text-left focus-visible:outline-none focus-visible:underline"
          >
            <h3 className="font-sans text-[15px] font-semibold leading-snug text-[#141414] line-clamp-2 group-hover:text-[#8E6B1E] transition-colors">
              {product.name}
            </h3>
          </button>
        </div>

        <div className="mt-4 flex items-center justify-between gap-3 pt-3 border-t border-[#F0EAE0]">
          <div className="flex items-baseline gap-2 tabular-nums">
            <span className="text-[15px] font-semibold text-[#141414]">
              {formatINR(product.discountPrice)}
            </span>
            {product.price > product.discountPrice && (
              <>
                <span className="text-xs text-[#877F73] line-through">
                  {formatINR(product.price)}
                </span>
                <span className="text-xs font-medium text-[#8E6B1E]">
                  {savingsPct}% off
                </span>
              </>
            )}
          </div>

          <button
            type="button"
            onClick={() => onAddToCart(product)}
            disabled={product.stock <= 0}
            className="inline-flex items-center gap-1.5 bg-[#0E0E0E] px-3.5 py-2 text-xs font-medium text-[#FAF8F5] transition-colors hover:bg-[#C59B38] hover:text-[#0E0E0E] disabled:opacity-40 whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C59B38]"
          >
            <ShoppingBag className="h-3.5 w-3.5" strokeWidth={1.6} />
            {product.stock > 0 ? 'Add' : 'Sold Out'}
          </button>
        </div>
      </div>
    </article>
  );
}
