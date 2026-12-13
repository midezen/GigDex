import { api } from "../axiosInstance";

export const getMyProfile = () => api.get("/profile/me");
export const updateMyProfile = (data: Record<string, unknown>) => api.patch("/profile/me", data);
export const updateRole = (data: Record<string, unknown>) => api.patch("/profile/me/role", data);
export const updateAvailability = (isAvailable) =>
  api.patch("/profile/me/availability", { isAvailable });
export const updateSellerProfile = (sellerProfile: Record<string, unknown>) =>
  api.put("/profile/me/seller-profile", sellerProfile);
export const getPublicProfile = (userId: string) => api.get(`/profile/${userId}`);

export const uploadAvatar = (image: Blob) => {
  const formData = new FormData();
  formData.append("image", image);
  return api.post("/profile/me/avatar", formData);
};

export const deleteAvatar = () => api.delete("/profile/me/avatar");

export const addPortfolioProject = ({
  image,
  title,
  description,
  tools,
}: {
  image: Blob;
  title: string;
  description: string;
  tools?: string[];
}) => {
  const formData = new FormData();
  formData.append("image", image);
  formData.append("title", title);
  formData.append("description", description);
  if (tools) formData.append("tools", JSON.stringify(tools));
  return api.post("/profile/me/portfolio", formData);
};

export const updatePortfolioProject = (projectId: string, data: Record<string, unknown>) => {
  const formData = new FormData();
  Object.entries(data).forEach(([key, value]) => {
    if (value !== undefined && value !== null) {
      formData.append(
        key,
        key === "tools" ? JSON.stringify(value) : value instanceof Blob ? value : String(value),
      );
    }
  });
  return api.patch(`/profile/me/portfolio/${projectId}`, formData);
};

export const deletePortfolioProject = (projectId: string) =>
  api.delete(`/profile/me/portfolio/${projectId}`);
