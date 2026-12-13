import { api } from "../axiosInstance";

export const listProducts = (params: Record<string, unknown> = {}) =>
  api.get("/products", { params });
export const getProduct = (productId: string) => api.get(`/products/${productId}`);

export const createProduct = (data: Record<string, unknown>) => {
  const formData = new FormData();
  Object.entries(data).forEach(([key, value]) => {
    if (value !== undefined && value !== null)
      formData.append(key, value instanceof Blob ? value : String(value));
  });
  return api.post("/products", formData);
};

export const updateProduct = (productId: string, data: Record<string, unknown>) => {
  const formData = new FormData();
  Object.entries(data).forEach(([key, value]) => {
    if (value !== undefined && value !== null)
      formData.append(key, value instanceof Blob ? value : String(value));
  });
  return api.patch(`/products/${productId}`, formData);
};

export const deleteProduct = (productId: string) => api.delete(`/products/${productId}`);
