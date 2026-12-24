import { Link } from "react-router-dom";
import { IndianRupee, Package, ShoppingBag, Truck } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { PageHeader } from "@/components/commonComponents/PageHeader";
import { ErrorState } from "@/components/commonComponents/ErrorState";
import { OrderStatusBadge } from "@/components/commonComponents/StatusBadge";
import { useFetch } from "@/hooks/useFetch";
import { getDashboard } from "@/services/order.service";
import { formatDate, formatPrice } from "@/lib/format";

const Dashboard = () => {
  const { data, loading, error, reload } = useFetch(getDashboard);

  if (error) return <ErrorState message={error} onRetry={reload} />;

  const stats = data?.stats;
  const cards = [
    { label: "Revenue", value: stats ? formatPrice(stats.revenue) : "", icon: IndianRupee },
    { label: "Paid orders", value: stats?.paidOrders, icon: ShoppingBag },
    { label: "To ship", value: stats?.ordersByStatus.confirmed ?? 0, icon: Truck },
    { label: "Products", value: stats?.products, icon: Package },
  ];

  return (
    <>
      <PageHeader title="Dashboard" description="How your store is doing right now." />

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {cards.map(({ label, value, icon: Icon }) => (
          <Card key={label}>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">{label}</CardTitle>
              <Icon className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              {loading ? <Skeleton className="h-8 w-24" /> : <p className="text-2xl font-semibold">{value}</p>}
            </CardContent>
          </Card>
        ))}
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Recent orders</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            {loading && [1, 2, 3].map((i) => <Skeleton key={i} className="h-10 w-full" />)}
            {!loading && !data?.recentOrders.length && (
              <p className="text-sm text-muted-foreground">No orders yet.</p>
            )}
            {data?.recentOrders.map((order) => (
              <Link
                key={order._id}
                to={`/orders/${order._id}`}
                className="flex items-center justify-between gap-3 rounded-md border p-3 text-sm hover:bg-muted/60"
              >
                <div>
                  <p className="font-medium">{order.orderNumber}</p>
                  <p className="text-xs text-muted-foreground">
                    {order.customer.name} · {formatDate(order.createdAt)}
                  </p>
                </div>
                <div className="flex flex-col items-end gap-1">
                  <span className="font-medium">{formatPrice(order.total)}</span>
                  <OrderStatusBadge status={order.orderStatus} />
                </div>
              </Link>
            ))}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-base">Low stock (5 or fewer)</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            {loading && [1, 2, 3].map((i) => <Skeleton key={i} className="h-10 w-full" />)}
            {!loading && !data?.lowStock.length && (
              <p className="text-sm text-muted-foreground">Everything is well stocked.</p>
            )}
            {data?.lowStock.map((variant) => (
              <div key={variant._id} className="flex items-center justify-between rounded-md border p-3 text-sm">
                <div>
                  <p className="font-medium">{variant.product.name}</p>
                  <p className="text-xs text-muted-foreground">
                    {variant.name} · {variant.sku}
                  </p>
                </div>
                <span className={variant.stock === 0 ? "font-semibold text-destructive" : "font-semibold text-amber-600"}>
                  {variant.stock === 0 ? "Out of stock" : `${variant.stock} left`}
                </span>
              </div>
            ))}
          </CardContent>
        </Card>
      </div>
    </>
  );
};

export default Dashboard;
