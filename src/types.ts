export type Gender = 'women' | 'men' | 'unisex';

export type WomenCategory =
  | 'Earrings'
  | 'Necklace Sets'
  | 'Mangalsutra'
  | 'Bangles'
  | 'Bracelets'
  | 'Rings'
  | 'Anklets'
  | 'Bridal Jewellery'
  | 'Kundan Jewellery'
  | 'Traditional Jewellery'
  | 'Western Jewellery'
  | 'Pendant Sets';

export type MenCategory =
  | "Men's Chains"
  | 'Bracelets'
  | 'Rings'
  | 'Pendants'
  | 'Kada'
  | "Men's Earrings"
  | 'Stylish Necklaces'
  | 'Couple Accessories';

export type JewelleryStyle = 'Traditional' | 'Bridal' | 'Kundan' | 'Western' | 'Minimalist' | 'Royal';

export interface ProductReview {
  id: string;
  productId: string;
  authorName: string;
  city: string;
  rating: number;
  title: string;
  comment: string;
  createdAt: string;
  verifiedPurchase: boolean;
}

export interface Product {
  id: string;
  slug: string;
  name: string;
  gender: Gender;
  category: string;
  style: JewelleryStyle;
  price: number;
  discountPrice: number;
  description: string;
  material: string;
  careInstructions: string;
  colors: string[];
  sizes: string[];
  images: string[];
  stock: number;
  rating: number;
  reviewCount: number;
  isFeatured: boolean;
  isNewArrival: boolean;
  isBestSeller: boolean;
  isOffer: boolean;
  popularity: number;
  createdAt: string;
}

export interface CartItem {
  productId: string;
  name: string;
  image: string;
  price: number;
  discountPrice: number;
  color: string;
  size: string;
  quantity: number;
  category: string;
}

export interface UserProfile {
  id: string;
  name: string;
  email: string;
  phone: string;
  address: string;
  city: string;
  state: string;
  pincode: string;
  wishlist: string[];
  createdAt: string;
}

export type PaymentMethod = 'UPI' | 'CARD' | 'NETBANKING' | 'COD';

export type OrderStatus =
  | 'Confirmed'
  | 'Packed'
  | 'Shipped'
  | 'Out for Delivery'
  | 'Delivered'
  | 'Cancelled';

export interface OrderItem {
  productId: string;
  name: string;
  image: string;
  price: number;
  color: string;
  size: string;
  quantity: number;
}

export interface Order {
  id: string;
  orderNumber: string;
  userId: string | null;
  customerName: string;
  customerEmail: string;
  customerPhone: string;
  shippingAddress: {
    address: string;
    city: string;
    state: string;
    pincode: string;
  };
  items: OrderItem[];
  subtotal: number;
  discountAmount: number;
  couponCode: string | null;
  deliveryCharge: number;
  totalAmount: number;
  paymentMethod: PaymentMethod;
  paymentStatus: 'Paid' | 'Pending COD';
  transactionId: string;
  status: OrderStatus;
  trackingNote: string;
  createdAt: string;
  updatedAt: string;
}

export interface Coupon {
  code: string;
  type: 'percent' | 'flat';
  value: number;
  minOrder: number;
  description: string;
  active: boolean;
}

export interface StoreSettings {
  brandName: string;
  tagline: string;
  announcementText: string;
  freeShippingThreshold: number;
  standardShippingFee: number;
  whatsappNumber: string;
  supportEmail: string;
  supportPhone: string;
}

export interface ContactEnquiry {
  id: string;
  name: string;
  email: string;
  phone: string;
  subject: string;
  message: string;
  createdAt: string;
}
