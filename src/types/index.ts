export type ProductStatus = "draft" | "active" | "archived";

export type OrderStatus = "awaiting_payment" | "confirmed" | "shipped" | "delivered" | "cancelled";
export type PaymentStatus = "pending" | "paid" | "failed" | "refund_pending" | "refunded";

export interface Category {
  _id: string;
  name: string;
  slug: string;
}

export interface Variant {
  _id: string;
  product: string;
  sku: string;
  name: string;
  price: number; // paise
  compareAtPrice?: number;
  stock: number;
  isActive: boolean;
}

export interface Product {
  _id: string;
  name: string;
  slug: string;
  description: string;
  images: { url: string; alt?: string }[];
  category: Category | string;
  tags: string[];
  status: ProductStatus;
  isFeatured: boolean;
  minPrice: number;
  variants: Variant[];
  createdAt: string;
}

export interface OrderItem {
  product: string;
  variant: string;
  name: string;
  variantName: string;
  sku: string;
  image?: string;
  price: number;
  quantity: number;
}

export interface Order {
  _id: string;
  orderNumber: string;
  customer: { name: string; email: string; phone: string };
  shippingAddress: { line1: string; line2?: string; city: string; state: string; pincode: string };
  items: OrderItem[];
  subtotal: number;
  shippingFee: number;
  total: number;
  orderStatus: OrderStatus;
  paymentStatus: PaymentStatus;
  razorpayOrderId?: string;
  razorpayPaymentId?: string;
  razorpayRefundId?: string;
  refundedAt?: string;
  note?: string;
  statusHistory: { status: OrderStatus; at: string; note?: string }[];
  paidAt?: string;
  createdAt: string;
}

export interface Pagination {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
}

export interface Admin {
  id: string;
  name: string;
  email: string;
}
