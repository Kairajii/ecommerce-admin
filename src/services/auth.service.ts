import API_REQUEST from "./utils/axios.utils";
import type { Admin } from "@/types";

export const loginAdmin = (data: { email: string; password: string }) =>
  API_REQUEST<{ token: string; admin: Admin }>("/auth/login", "post", data);
