import { api } from "../axiosInstance";

export const listServices = (params: Record<string, unknown> = {}) =>
  api.get("/services", { params });
export const getService = (serviceId: string) => api.get(`/services/${serviceId}`);

export const createService = (data: Record<string, unknown>) => {
  const formData = new FormData();
  Object.entries(data).forEach(([key, value]) => {
    if (value !== undefined && value !== null)
      formData.append(key, value instanceof Blob ? value : String(value));
  });
  return api.post("/services", formData);
};

export const updateService = (serviceId: string, data: Record<string, unknown>) => {
  const formData = new FormData();
  Object.entries(data).forEach(([key, value]) => {
    if (value !== undefined && value !== null)
      formData.append(key, value instanceof Blob ? value : String(value));
  });
  return api.patch(`/services/${serviceId}`, formData);
};

export const deleteService = (serviceId: string) => api.delete(`/services/${serviceId}`);
