import { useEffect, useState } from 'react';
import {
  ArrowLeft,
  Check,
  Heart,
  Minus,
  Plus,
  ShieldCheck,
  ShoppingBag,
  Star,
  Truck,
} from 'lucide-react';
import { formatINR } from '../constants';
import type { Product, ProductReview } from '../types';
import { ProductCard } from './ProductCard';
import { SmartImage } from './SmartImage';

interface ProductDetailViewProps {
  product: Product;
  allProducts: Product[];
  wishlist: string[];
  onBack: () => void;
  onSelectProduct: (product: Product) => void;
  onAddToCart: (product: Product, color: string, size: string, quantity: number) => void;
  onBuyNow: (product: Product, color: string, size: string, quantity: number) => void;
  onToggleWishlist: (productId: string) => void;
  onReviewAdded: (updatedProduct: Product, review: ProductReview) => void;
}

export function ProductDetailView({
  product,
  allProducts,
  wishlist,
  onBack,
  onSelectProduct,
  onAddToCart,
  onBuyNow,
  onToggleWishlist,
  onReviewAdded,
}: ProductDetailViewProps) {
  const [selectedImage, setSelectedImage] = useState(product.images[0] || '');
  const [selectedColor, setSelectedColor] = useState(product.colors[0] || 'Standard');
  const [selectedSize, setSelectedSize] = useState(product.sizes[0] || 'Standard');
  const [quantity, setQuantity] = useState(1);
  const [reviews, setReviews] = useState<ProductReview[]>([]);
  const [related, setRelated] = useState<Product[]>([]);
  const [addedFeedback, setAddedFeedback] = useState(false);

  // Review form
  const [authorName, setAuthorName] = useState('');
  const [city, setCity] = useState('');
  const [rating, setRating] = useState(5);
  const [title, setTitle] = useState('');
  const [comment, setComment] = useState('');
  const [reviewNotice, setReviewNotice] = useState('');
  const [submittingReview, setSubmittingReview] = useState(false);

  useEffect(() => {
    setSelectedImage(product.images[0] || '');
    setSelectedColor(product.colors[0] || 'Standard');
    setSelectedSize(product.sizes[0] || 'Standard');
    setQuantity(1);
    setReviewNotice('');

    fetch(`/api/products/${product.id}`)
      .then((r) => r.json())
      .then((data) => {
        if (Array.isArray(data.reviews)) setReviews(data.reviews);
        if (Array.isArray(data.related)) setRelated(data.related);
      })
      .catch(() => {
        setRelated(
          allProducts
            .filter((p) => p.id !== product.id && p.gender === product.gender)
            .slice(0, 3)
        );
      });
  }, [product, allProducts]);

  const isWishlisted = wishlist.includes(product.id);
  const savingsPct =
    product.price > product.discountPrice
      ? Math.round(((product.price - product.discountPrice) / product.price) * 100)
      : 0;

  const handleAdd = () => {
    onAddToCart(product, selectedColor, selectedSize, quantity);
    setAddedFeedback(true);
    setTimeout(() => setAddedFeedback(false), 1800);
  };

  const handleSubmitReview = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmittingReview(true);
    setReviewNotice('');
    try {
      const res = await fetch(`/api/products/${product.id}/reviews`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ authorName, city, rating, title, comment }),
      });
      const data = await res.json();
      if (!res.ok) {
        setReviewNotice(data.error || 'Could not submit review.');
      } else {
        setReviews((prev) => [data.review, ...prev]);
        onReviewAdded(data.product, data.review);
        setAuthorName('');
        setCity('');
        setTitle('');
        setComment('');
        setRating(5);
        setReviewNotice('Thank you—your review has been published.');
      }
    } catch {
      setReviewNotice('Connection error while saving review.');
    } finally {
      setSubmittingReview(false);
    }
  };

  return (
    <div className="mx-auto max-w-[1320px] px-4 sm:px-8 py-8 sm:py-12 pb-24 md:pb-14">
      <button
        type="button"
        onClick={onBack}
        className="inline-flex items-center gap-2 text-xs font-medium text-[#5A5247] hover:text-[#141414] mb-6"
      >
        <ArrowLeft className="h-3.5 w-3.5" />
        Back to Collection
      </button>

      {/* Contiguous Purchase Module */}
      <div className="grid lg:grid-cols-12 gap-10 items-start">
        {/* Left Sticky Gallery */}
        <div className="lg:col-span-6 lg:sticky lg:top-24 space-y-3">
          <div className="aspect-[4/3] w-full overflow-hidden bg-[#F3EDE2] border border-[#E5DEC9]">
            <SmartImage
              src={selectedImage}
              alt={product.name}
              className="h-full w-full object-cover"
            />
          </div>
          {product.images.length > 1 && (
            <div className="flex gap-3">
              {product.images.map((img, i) => (
                <button
                  key={`${img}-${i}`}
                  type="button"
                  onClick={() => setSelectedImage(img)}
                  className={`w-24 aspect-[4/3] overflow-hidden border transition-colors ${
                    selectedImage === img ? 'border-[#0E0E0E]' : 'border-[#E5DEC9] opacity-75 hover:opacity-100'
                  }`}
                >
                  <SmartImage src={img} alt={`${product.name} view ${i + 1}`} className="h-full w-full object-cover" />
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Right Purchase Controls */}
        <div className="lg:col-span-6 space-y-6">
          <div>
            <div className="flex items-center gap-2 text-xs text-[#6B6459]">
              <span>{product.gender === 'women' ? "Women's" : product.gender === 'men' ? "Men's" : 'Couple'}</span>
              <span aria-hidden="true">·</span>
              <span>{product.category}</span>
              <span aria-hidden="true">·</span>
              <span>{product.style}</span>
            </div>

            <h1 className="mt-2 font-display text-3xl sm:text-4xl font-semibold text-[#141414] leading-tight">
              {product.name}
            </h1>

            <div className="mt-3 flex items-center gap-3 text-xs text-[#5A5247]">
              <span className="inline-flex items-center gap-1 font-semibold text-[#141414] tabular-nums">
                <Star className="h-3.5 w-3.5 fill-[#C59B38] text-[#C59B38]" />
                {product.rating.toFixed(1)}
              </span>
              <span aria-hidden="true">·</span>
              <span className="tabular-nums">{product.reviewCount} customer reviews</span>
              <span aria-hidden="true">·</span>
              <span className={product.stock > 0 ? 'text-[#2B593F] font-medium' : 'text-red-700 font-medium'}>
                {product.stock > 0 ? `In Stock (${product.stock} left)` : 'Out of Stock'}
              </span>
            </div>
          </div>

          {/* Pricing */}
          <div className="flex items-baseline gap-3 py-4 border-y border-[#E5DEC9] tabular-nums">
            <span className="text-2xl sm:text-3xl font-semibold text-[#141414]">
              {formatINR(product.discountPrice)}
            </span>
            {product.price > product.discountPrice && (
              <>
                <span className="text-base text-[#877F73] line-through">
                  {formatINR(product.price)}
                </span>
                <span className="text-sm font-semibold text-[#8E6B1E]">
                  Save {savingsPct}%
                </span>
              </>
            )}
            <span className="ml-auto text-xs text-[#6B6459]">Inclusive of all taxes</span>
          </div>

          <p className="text-[15px] leading-relaxed text-[#3A352E]">{product.description}</p>

          {/* Colour Selection */}
          <div>
            <p className="text-xs font-semibold text-[#141414] mb-2">
              Finish / Colour: <span className="font-normal text-[#5A5247]">{selectedColor}</span>
            </p>
            <div className="flex flex-wrap gap-2">
              {product.colors.map((c) => (
                <button
                  key={c}
                  type="button"
                  onClick={() => setSelectedColor(c)}
                  className={`px-3.5 py-2 text-xs font-medium border transition-colors ${
                    selectedColor === c
                      ? 'bg-[#0E0E0E] text-[#FAF8F5] border-[#0E0E0E]'
                      : 'bg-white text-[#3A352E] border-[#D4CBB8] hover:border-[#C59B38]'
                  }`}
                >
                  {c}
                </button>
              ))}
            </div>
          </div>

          {/* Size Selection */}
          <div>
            <p className="text-xs font-semibold text-[#141414] mb-2">
              Size / Fit: <span className="font-normal text-[#5A5247]">{selectedSize}</span>
            </p>
            <div className="flex flex-wrap gap-2">
              {product.sizes.map((s) => (
                <button
                  key={s}
                  type="button"
                  onClick={() => setSelectedSize(s)}
                  className={`px-3.5 py-2 text-xs font-medium border transition-colors ${
                    selectedSize === s
                      ? 'bg-[#0E0E0E] text-[#FAF8F5] border-[#0E0E0E]'
                      : 'bg-white text-[#3A352E] border-[#D4CBB8] hover:border-[#C59B38]'
                  }`}
                >
                  {s}
                </button>
              ))}
            </div>
          </div>

          {/* Quantity & Primary Actions */}
          <div className="space-y-3 pt-2">
            <div className="flex flex-wrap items-center gap-3">
              <div className="flex items-center border border-[#D4CBB8] bg-white">
                <button
                  type="button"
                  onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                  aria-label="Decrease quantity"
                  className="p-3 text-[#141414] hover:bg-[#F3EDE2]"
                >
                  <Minus className="h-3.5 w-3.5" />
                </button>
                <span className="w-10 text-center text-sm font-medium tabular-nums">{quantity}</span>
                <button
                  type="button"
                  onClick={() => setQuantity((q) => Math.min(Math.max(1, product.stock), q + 1))}
                  aria-label="Increase quantity"
                  className="p-3 text-[#141414] hover:bg-[#F3EDE2]"
                >
                  <Plus className="h-3.5 w-3.5" />
                </button>
              </div>

              <button
                type="button"
                onClick={handleAdd}
                disabled={product.stock <= 0}
                className="flex-1 min-w-[160px] inline-flex items-center justify-center gap-2 bg-[#0E0E0E] px-6 py-3.5 text-sm font-semibold text-[#FAF8F5] hover:bg-[#262626] transition-colors disabled:opacity-40"
              >
                {addedFeedback ? <Check className="h-4 w-4 text-[#C59B38]" /> : <ShoppingBag className="h-4 w-4" />}
                {addedFeedback ? 'Added to Bag' : 'Add to Cart'}
              </button>

              <button
                type="button"
                onClick={() => onToggleWishlist(product.id)}
                aria-label="Toggle wishlist"
                className="flex h-[46px] w-[46px] items-center justify-center border border-[#D4CBB8] bg-white hover:border-[#C59B38]"
              >
                <Heart
                  className="h-4 w-4"
                  fill={isWishlisted ? '#C59B38' : 'none'}
                  color={isWishlisted ? '#C59B38' : '#141414'}
                />
              </button>
            </div>

            <button
              type="button"
              onClick={() => onBuyNow(product, selectedColor, selectedSize, quantity)}
              disabled={product.stock <= 0}
              className="w-full bg-[#C59B38] py-3.5 text-sm font-semibold text-[#0E0E0E] hover:bg-[#D9B152] transition-colors disabled:opacity-40"
            >
              Buy Now — Express Checkout
            </button>
          </div>

          {/* Material & Care Specifications */}
          <div className="bg-[#F3EDE2] border border-[#E5DEC9] p-5 space-y-3 text-xs text-[#3A352E]">
            <div>
              <p className="font-semibold text-[#141414]">Material &amp; Plating</p>
              <p className="mt-0.5 leading-relaxed">{product.material}</p>
            </div>
            <div>
              <p className="font-semibold text-[#141414]">Care Instructions</p>
              <p className="mt-0.5 leading-relaxed">{product.careInstructions}</p>
            </div>
            <div className="pt-2 border-t border-[#DFD5BE] grid sm:grid-cols-2 gap-3">
              <div className="flex items-center gap-2">
                <Truck className="h-4 w-4 text-[#8E6B1E] shrink-0" />
                <span>Free delivery above ₹1,499 · COD available</span>
              </div>
              <div className="flex items-center gap-2">
                <ShieldCheck className="h-4 w-4 text-[#8E6B1E] shrink-0" />
                <span>7-day return &amp; 6-month plating warranty</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Customer Reviews & Feedback Section */}
      <section className="mt-16 pt-12 border-t border-[#E5DEC9] grid lg:grid-cols-12 gap-10">
        <div className="lg:col-span-5">
          <h2 className="font-display text-2xl sm:text-3xl font-semibold text-[#141414]">
            Customer Reviews
          </h2>
          <p className="mt-1 text-sm text-[#5A5247]">
            Share your experience with {product.name}.
          </p>

          <form onSubmit={handleSubmitReview} className="mt-6 bg-white border border-[#E5DEC9] p-6 space-y-4">
            <h3 className="text-sm font-semibold text-[#141414]">Write a Review</h3>
            <div className="grid sm:grid-cols-2 gap-3">
              <input
                type="text"
                required
                value={authorName}
                onChange={(e) => setAuthorName(e.target.value)}
                placeholder="Your Name"
                className="border border-[#D4CBB8] px-3 py-2 text-sm focus:border-[#C59B38] focus:outline-none"
              />
              <input
                type="text"
                value={city}
                onChange={(e) => setCity(e.target.value)}
                placeholder="City (e.g., Pune)"
                className="border border-[#D4CBB8] px-3 py-2 text-sm focus:border-[#C59B38] focus:outline-none"
              />
            </div>

            <div className="flex items-center gap-2">
              <span className="text-xs font-medium text-[#5A5247]">Rating:</span>
              {[1, 2, 3, 4, 5].map((star) => (
                <button
                  key={star}
                  type="button"
                  onClick={() => setRating(star)}
                  aria-label={`Rate ${star} stars`}
                  className="p-1"
                >
                  <Star
                    className={`h-4 w-4 ${star <= rating ? 'fill-[#C59B38] text-[#C59B38]' : 'text-[#D4CBB8]'}`}
                  />
                </button>
              ))}
            </div>

            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Headline (optional)"
              className="w-full border border-[#D4CBB8] px-3 py-2 text-sm focus:border-[#C59B38] focus:outline-none"
            />
            <textarea
              required
              rows={3}
              value={comment}
              onChange={(e) => setComment(e.target.value)}
              placeholder="How was the finish, weight, and packaging?"
              className="w-full border border-[#D4CBB8] px-3 py-2 text-sm focus:border-[#C59B38] focus:outline-none"
            />
            <button
              type="submit"
              disabled={submittingReview}
              className="bg-[#0E0E0E] px-5 py-2.5 text-xs font-semibold text-[#FAF8F5] hover:bg-[#C59B38] hover:text-[#0E0E0E] transition-colors"
            >
              {submittingReview ? 'Submitting...' : 'Submit Review'}
            </button>
            {reviewNotice && <p className="text-xs text-[#8E6B1E]">{reviewNotice}</p>}
          </form>
        </div>

        <div className="lg:col-span-7 space-y-4">
          {reviews.length === 0 ? (
            <div className="bg-[#F3EDE2] border border-[#E5DEC9] p-8 text-sm text-[#5A5247]">
              Be the first customer to review this piece.
            </div>
          ) : (
            reviews.map((rev) => (
              <div key={rev.id} className="bg-white border border-[#E5DEC9] p-6">
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-1 text-[#C59B38]">
                    {Array.from({ length: rev.rating }).map((_, idx) => (
                      <Star key={idx} className="h-3.5 w-3.5 fill-current" />
                    ))}
                  </div>
                  <span className="text-xs text-[#6B6459]">
                    {new Date(rev.createdAt).toLocaleDateString('en-IN', {
                      month: 'short',
                      day: 'numeric',
                      year: 'numeric',
                    })}
                  </span>
                </div>
                <p className="mt-2 text-sm font-semibold text-[#141414]">{rev.title}</p>
                <p className="mt-1.5 text-sm text-[#4E473E] leading-relaxed">{rev.comment}</p>
                <p className="mt-3 text-xs text-[#6B6459]">
                  {rev.authorName} · {rev.city} · Verified Purchase
                </p>
              </div>
            ))
          )}
        </div>
      </section>

      {/* Related Products */}
      {related.length > 0 && (
        <section className="mt-16 pt-12 border-t border-[#E5DEC9]">
          <h2 className="font-display text-2xl sm:text-3xl font-semibold text-[#141414] mb-7">
            Pairs Beautifully With
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {related.map((item) => (
              <ProductCard
                key={item.id}
                product={item}
                isWishlisted={wishlist.includes(item.id)}
                onSelect={onSelectProduct}
                onAddToCart={(p) => onAddToCart(p, p.colors[0] || 'Standard', p.sizes[0] || 'Standard', 1)}
                onToggleWishlist={onToggleWishlist}
              />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
