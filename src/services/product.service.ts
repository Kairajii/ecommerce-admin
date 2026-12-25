import API_REQUEST from "./utils/axios.utils";
import axiosInstance from "./utils/axiosInstance.utils";
import type { Category, Pagination, Product, Variant } from "@/types";

export interface ProductPayload {
  name: string;
  description: string;
  category: string;
  images: { url: string }[];
  tags: string[];
  status: string;
  isFeatured: boolean;
  variants: {
    _id?: string;
    sku: string;
    name: string;
    price: number;
    compareAtPrice?: number;
    stock: number;
    isActive: boolean;
  }[];
}

export const getProducts = (params: Record<string, unknown>) =>
  API_REQUEST<{ products: Product[]; pagination: Pagination }>("/admin/products", "get", null, params);

export const getProduct = (id: string) => API_REQUEST<{ product: Product }>(`/admin/products/${id}`);

export const createProduct = (data: ProductPayload) => API_REQUEST<{ productId: string }>("/admin/products", "post", data);

export const updateProduct = (id: string, data: ProductPayload) => API_REQUEST(`/admin/products/${id}`, "put", data);

export const archiveProduct = (id: string) => API_REQUEST(`/admin/products/${id}`, "delete");

export const updateStock = (variantId: string, data: { mode: "set" | "adjust"; quantity: number }) =>
  API_REQUEST<{ variant: Variant }>(`/admin/variants/${variantId}/stock`, "patch", data);

export const getCategories = () => API_REQUEST<{ categories: Category[] }>("/categories");

export const createCategory = (data: { name: string }) => API_REQUEST("/admin/categories", "post", data);

export const deleteCategory = (id: string) => API_REQUEST(`/admin/categories/${id}`, "delete");

// Sends the picked file as the raw request body; the API answers with its public URL
export const uploadImage = async (file: File): Promise<string> => {
  try {
    const response = await axiosInstance.post<{ url: string }>("/admin/uploads", file, {
      headers: { "Content-Type": file.type },
      timeout: 60_000,
    });
    return response.data.url;
  } catch (error: any) {
    throw new Error(error.response?.data?.message || "Upload failed. Is the server running?");
  }
};
