import { api } from "../axiosInstance";

export const register = (data) => api.post("/auth/register", data);
export const login = (data) => api.post("/auth/login", data);
export const logout = () => api.post("/auth/logout");

export const mapApiUser = (user) => ({
  id: user.id,
  fullName: user.fullName,
  email: user.email,
  department: user.department,
  role: user.role,
  ...(user.sellerProfile ? { sellerProfile: user.sellerProfile } : {}),
  ...(user.avatar?.url ? { avatarDataUrl: user.avatar.url } : {}),
  ...(typeof user.isAvailable === "boolean" ? { isAvailable: user.isAvailable } : {}),
});
