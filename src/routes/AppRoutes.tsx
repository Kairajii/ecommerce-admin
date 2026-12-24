import { lazy } from "react";
import { Navigate, Route, Routes } from "react-router-dom";
import { PrivateRoute } from "@/components/layout/PrivateRoute";
import { AdminLayout } from "@/components/layout/AdminLayout";

const Login = lazy(() => import("@/pages/Auth/Login"));
const Dashboard = lazy(() => import("@/pages/Dashboard"));
const ProductList = lazy(() => import("@/pages/Products/ProductList"));
const ProductFormPage = lazy(() => import("@/pages/Products/ProductFormPage"));
const Inventory = lazy(() => import("@/pages/Inventory"));
const OrderList = lazy(() => import("@/pages/Orders/OrderList"));
const OrderDetail = lazy(() => import("@/pages/Orders/OrderDetail"));
const Categories = lazy(() => import("@/pages/Categories"));

export const AppRoutes = () => (
  <Routes>
    <Route path="/login" element={<Login />} />

    <Route element={<PrivateRoute />}>
      <Route element={<AdminLayout />}>
        <Route index element={<Dashboard />} />
        <Route path="products" element={<ProductList />} />
        <Route path="products/new" element={<ProductFormPage />} />
        <Route path="products/:id" element={<ProductFormPage />} />
        <Route path="inventory" element={<Inventory />} />
        <Route path="orders" element={<OrderList />} />
        <Route path="orders/:id" element={<OrderDetail />} />
        <Route path="categories" element={<Categories />} />
      </Route>
    </Route>

    <Route path="*" element={<Navigate to="/" replace />} />
  </Routes>
);
