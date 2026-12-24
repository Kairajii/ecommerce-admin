import type { AxiosRequestConfig } from "axios";
import axiosInstance from "./axiosInstance.utils";

// Thin wrapper so every service call returns response.data
// and throws an Error carrying the API's message.
const API_REQUEST = async <T = any>(
  url: string,
  method: AxiosRequestConfig["method"] = "get",
  data: unknown = null,
  params?: Record<string, unknown>,
): Promise<T> => {
  try {
    const response = await axiosInstance({ url, method, data, params });
    return response.data;
  } catch (error: any) {
    if (error.code === "ECONNABORTED") {
      throw new Error("Request timed out. Please try again.");
    }
    throw new Error(error.response?.data?.message || "Network error. Is the server running?");
  }
};

export default API_REQUEST;
