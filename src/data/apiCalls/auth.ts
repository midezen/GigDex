import { api } from "../axiosInstance";
import type { SellerProfile, StudentAccount, StudentRole } from "@/lib/auth-slice";

type ApiUser = {
  id: string;
  fullName: string;
  email?: string;
  department: string;
  role: StudentRole;
  sellerProfile?: SellerProfile;
  avatar?: { url: string; publicId: string };
  isAvailable?: boolean;
};

export const register = (data: Record<string, unknown>) =>
  api.post("/auth/register", data, { withCredentials: true });
export const login = (data: Record<string, unknown>) => api.post("/auth/login", data);
export const logout = () => api.post("/auth/logout");

export const mapApiUser = (user: ApiUser): StudentAccount => ({
  id: user.id,
  fullName: user.fullName,
  email: user.email,
  department: user.department,
  role: user.role,
  ...(user.sellerProfile
    ? {
        sellerProfile:
          user.sellerProfile.kind === "service"
            ? {
                ...user.sellerProfile,
                projects: (user.sellerProfile.projects ?? []).map((project: any) => ({
                  ...project,
                  id: project.id ?? project._id,
                  imageDataUrl: project.imageDataUrl ?? project.image?.url ?? "",
                })),
              }
            : user.sellerProfile,
      }
    : {}),
  ...(user.avatar?.url ? { avatarDataUrl: user.avatar.url } : {}),
  ...(typeof user.isAvailable === "boolean" ? { isAvailable: user.isAvailable } : {}),
});
