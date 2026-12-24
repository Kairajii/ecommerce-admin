import API_REQUEST from "./utils/axios.utils";
import type { Order, OrderStatus, Pagination, Product, Variant } from "@/types";

export const getOrders = (params: Record<string, unknown>) =>
  API_REQUEST<{ orders: Order[]; pagination: Pagination }>("/admin/orders", "get", null, params);

export const getOrder = (id: string) => API_REQUEST<{ order: Order }>(`/admin/orders/${id}`);

export const updateOrderStatus = (id: string, data: { status: OrderStatus; note?: string }) =>
  API_REQUEST<{ order: Order }>(`/admin/orders/${id}/status`, "patch", data);

export const refundOrder = (id: string, note?: string) =>
  API_REQUEST<{ order: Order }>(`/admin/orders/${id}/refund`, "post", { note });

export interface DashboardData {
  stats: {
    revenue: number;
    paidOrders: number;
    products: number;
    ordersByStatus: Record<string, number>;
  };
  lowStock: (Variant & { product: Pick<Product, "_id" | "name"> })[];
  recentOrders: (Pick<Order, "_id" | "orderNumber" | "total" | "orderStatus" | "paymentStatus" | "createdAt"> & {
    customer: { name: string };
  })[];
}

export const getDashboard = () => API_REQUEST<DashboardData>("/admin/dashboard");
