import { useState } from "react";
import { Link, useParams } from "react-router-dom";
import { ArrowLeft } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { PageHeader } from "@/components/commonComponents/PageHeader";
import { Loader } from "@/components/commonComponents/Loader";
import { ErrorState } from "@/components/commonComponents/ErrorState";
import { OrderStatusBadge, PaymentStatusBadge } from "@/components/commonComponents/StatusBadge";
import { useFetch } from "@/hooks/useFetch";
import { getOrder, refundOrder, updateOrderStatus } from "@/services/order.service";
import { NEXT_STATUSES, ORDER_STATUS_LABEL } from "@/constants/order";
import { formatDate, formatPrice } from "@/lib/format";
import type { OrderStatus } from "@/types";

const ACTION_LABEL: Partial<Record<OrderStatus, string>> = {
  shipped: "Mark as shipped",
  delivered: "Mark as delivered",
  cancelled: "Cancel order",
};

const OrderDetail = () => {
  const { id } = useParams();
  const { data, loading, error, reload } = useFetch(() => getOrder(id!), [id]);
  const [pendingStatus, setPendingStatus] = useState<OrderStatus | null>(null);
  const [note, setNote] = useState("");
  const [saving, setSaving] = useState(false);
  const [refundOpen, setRefundOpen] = useState(false);

  if (loading && !data) return <Loader />;
  if (error || !data) return <ErrorState message={error ?? "Order not found"} onRetry={reload} />;

  const { order } = data;
  const nextStatuses = NEXT_STATUSES[order.orderStatus];

  const confirmChange = async () => {
    if (!pendingStatus) return;
    setSaving(true);
    try {
      await updateOrderStatus(order._id, { status: pendingStatus, note: note || undefined });
      toast.success(`Order marked as ${ORDER_STATUS_LABEL[pendingStatus].toLowerCase()}`);
      setPendingStatus(null);
      setNote("");
      reload();
    } catch (err) {
      toast.error((err as Error).message);
    } finally {
      setSaving(false);
    }
  };

  const confirmRefund = async () => {
    setSaving(true);
    try {
      await refundOrder(order._id);
      toast.success("Refund issued through Razorpay");
      setRefundOpen(false);
      reload();
    } catch (err) {
      toast.error((err as Error).message);
    } finally {
      setSaving(false);
    }
  };

  return (
    <>
      <Link to="/orders" className="mb-4 inline-flex items-center text-sm text-muted-foreground hover:text-foreground">
        <ArrowLeft className="mr-1 h-4 w-4" /> Back to orders
      </Link>

      <PageHeader
        title={order.orderNumber}
        description={`Placed ${formatDate(order.createdAt)}`}
        actions={
          <>
            {nextStatuses.map((status) => (
              <Button
                key={status}
                variant={status === "cancelled" ? "outline" : "default"}
                className={status === "cancelled" ? "text-destructive hover:text-destructive" : ""}
                onClick={() => setPendingStatus(status)}
              >
                {ACTION_LABEL[status]}
              </Button>
            ))}
          </>
        }
      />

      {order.paymentStatus === "refund_pending" && (
        <div className="mb-6 rounded-lg border border-orange-300 bg-orange-50 p-4 text-sm text-orange-900">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <p>
              This order was paid but won&apos;t be fulfilled. Refund {formatPrice(order.total)} to the customer
              {order.razorpayPaymentId && <> (payment id: {order.razorpayPaymentId})</>}.
            </p>
            <Button size="sm" onClick={() => setRefundOpen(true)}>
              Refund {formatPrice(order.total)}
            </Button>
          </div>
        </div>
      )}

      <div className="grid gap-6 lg:grid-cols-3">
        <div className="space-y-6 lg:col-span-2">
          <Card>
            <CardHeader>
              <CardTitle className="text-base">Items</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              {order.items.map((item) => (
                <div key={item.sku} className="flex items-center gap-3">
                  {item.image ? (
                    <img src={item.image} alt="" className="h-14 w-14 rounded-md object-cover" />
                  ) : (
                    <div className="h-14 w-14 rounded-md bg-muted" />
                  )}
                  <div className="flex-1 text-sm">
                    <p className="font-medium">{item.name}</p>
                    <p className="text-muted-foreground">
                      {item.variantName} · {item.sku}
                    </p>
                  </div>
                  <p className="text-sm text-muted-foreground">
                    {item.quantity} x {formatPrice(item.price)}
                  </p>
                  <p className="w-24 text-right text-sm font-medium">{formatPrice(item.price * item.quantity)}</p>
                </div>
              ))}

              <Separator />
              <div className="space-y-1 text-sm">
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Subtotal</span>
                  <span>{formatPrice(order.subtotal)}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Shipping</span>
                  <span>{order.shippingFee ? formatPrice(order.shippingFee) : "Free"}</span>
                </div>
                <div className="flex justify-between text-base font-semibold">
                  <span>Total</span>
                  <span>{formatPrice(order.total)}</span>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="text-base">History</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              {order.statusHistory.map((entry, index) => (
                <div key={index} className="flex items-start justify-between gap-3 text-sm">
                  <div>
                    <p className="font-medium">{ORDER_STATUS_LABEL[entry.status]}</p>
                    {entry.note && <p className="text-muted-foreground">{entry.note}</p>}
                  </div>
                  <span className="whitespace-nowrap text-xs text-muted-foreground">{formatDate(entry.at)}</span>
                </div>
              ))}
            </CardContent>
          </Card>
        </div>

        <div className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="text-base">Status</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3 text-sm">
              <div className="flex items-center justify-between">
                <span className="text-muted-foreground">Order</span>
                <OrderStatusBadge status={order.orderStatus} />
              </div>
              <div className="flex items-center justify-between">
                <span className="text-muted-foreground">Payment</span>
                <PaymentStatusBadge status={order.paymentStatus} />
              </div>
              {order.razorpayPaymentId && (
                <div className="flex justify-between gap-2">
                  <span className="text-muted-foreground">Payment id</span>
                  <span className="break-all text-right">{order.razorpayPaymentId}</span>
                </div>
              )}
              {order.razorpayRefundId && (
                <div className="flex justify-between gap-2">
                  <span className="text-muted-foreground">Refund id</span>
                  <span className="break-all text-right">{order.razorpayRefundId}</span>
                </div>
              )}
              {order.paidAt && (
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Paid on</span>
                  <span>{formatDate(order.paidAt)}</span>
                </div>
              )}
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="text-base">Customer</CardTitle>
            </CardHeader>
            <CardContent className="space-y-1 text-sm">
              <p className="font-medium">{order.customer.name}</p>
              <p>{order.customer.email}</p>
              <p>{order.customer.phone}</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="text-base">Shipping address</CardTitle>
            </CardHeader>
            <CardContent className="space-y-0.5 text-sm">
              <p>{order.shippingAddress.line1}</p>
              {order.shippingAddress.line2 && <p>{order.shippingAddress.line2}</p>}
              <p>
                {order.shippingAddress.city}, {order.shippingAddress.state}
              </p>
              <p>{order.shippingAddress.pincode}</p>
            </CardContent>
          </Card>
        </div>
      </div>

      <AlertDialog open={refundOpen} onOpenChange={setRefundOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Refund {formatPrice(order.total)}?</AlertDialogTitle>
            <AlertDialogDescription>
              The full amount goes back to the customer&apos;s original payment method through Razorpay. This can&apos;t be
              undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Back</AlertDialogCancel>
            <AlertDialogAction disabled={saving} onClick={confirmRefund}>
              {saving ? "Refunding..." : "Issue refund"}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      <AlertDialog open={!!pendingStatus} onOpenChange={(open) => !open && setPendingStatus(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>{pendingStatus && ACTION_LABEL[pendingStatus]}?</AlertDialogTitle>
            <AlertDialogDescription>
              {pendingStatus === "cancelled"
                ? "The items go back into stock. If the customer already paid, the order will be marked refund pending and you can refund it from this page."
                : "The order status will be updated."}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <Textarea
            placeholder="Add a note (optional), e.g. tracking number"
            value={note}
            onChange={(e) => setNote(e.target.value)}
            rows={2}
          />
          <AlertDialogFooter>
            <AlertDialogCancel>Back</AlertDialogCancel>
            <AlertDialogAction disabled={saving} onClick={confirmChange}>
              {saving ? "Saving..." : "Confirm"}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
};

export default OrderDetail;
