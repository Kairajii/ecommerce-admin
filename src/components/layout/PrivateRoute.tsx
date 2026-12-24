import { Navigate, Outlet, useLocation } from "react-router-dom";
import { useAuthStore } from "@/stores/auth.store";

// Anyone without a token is sent to the login page
export const PrivateRoute = () => {
  const token = useAuthStore((state) => state.token);
  const location = useLocation();

  if (!token) return <Navigate to="/login" replace state={{ from: location }} />;
  return <Outlet />;
};
