import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import { ORDER_STATUS_LABEL, PAYMENT_STATUS_LABEL } from "@/constants/order";
import type { OrderStatus, PaymentStatus, ProductStatus } from "@/types";

const ORDER_COLORS: Record<OrderStatus, string> = {
  awaiting_payment: "bg-amber-100 text-amber-800",
  confirmed: "bg-blue-100 text-blue-800",
  shipped: "bg-violet-100 text-violet-800",
  delivered: "bg-emerald-100 text-emerald-800",
  cancelled: "bg-stone-200 text-stone-700",
};

const PAYMENT_COLORS: Record<PaymentStatus, string> = {
  pending: "bg-amber-100 text-amber-800",
  paid: "bg-emerald-100 text-emerald-800",
  failed: "bg-red-100 text-red-800",
  refund_pending: "bg-orange-100 text-orange-800",
  refunded: "bg-sky-100 text-sky-800",
};

const PRODUCT_COLORS: Record<ProductStatus, string> = {
  active: "bg-emerald-100 text-emerald-800",
  draft: "bg-amber-100 text-amber-800",
  archived: "bg-stone-200 text-stone-700",
};

const base = "border-transparent font-medium capitalize shadow-none hover:bg-opacity-100";

export const OrderStatusBadge = ({ status }: { status: OrderStatus }) => (
  <Badge className={cn(base, ORDER_COLORS[status])}>{ORDER_STATUS_LABEL[status]}</Badge>
);

export const PaymentStatusBadge = ({ status }: { status: PaymentStatus }) => (
  <Badge className={cn(base, PAYMENT_COLORS[status])}>{PAYMENT_STATUS_LABEL[status]}</Badge>
);

export const ProductStatusBadge = ({ status }: { status: ProductStatus }) => (
  <Badge className={cn(base, PRODUCT_COLORS[status])}>{status}</Badge>
);
