import { createSlice, type PayloadAction } from "@reduxjs/toolkit";

export type StudentRole = "buyer" | "seller";

export type PortfolioProject = {
  id: string;
  title: string;
  description: string;
  tools: string[];
  image: { url: string; publicId: string };
};

export type SellerProfile =
  | {
      kind: "service";
      title: string;
      category: string;
      description: string;
      startingPrice: number;
      portfolioUrl: string;
      projects?: PortfolioProject[];
    }
  | {
      kind: "items";
      shopName: string;
      category: string;
      description: string;
      pickupPoint: string;
    };

export type StudentAccount = {
  id: string;
  fullName: string;
  email: string;
  department: string;
  role: StudentRole;
  sellerProfile?: SellerProfile;
  avatarDataUrl?: string;
  isAvailable?: boolean;
};

type AuthState = {
  account: StudentAccount | null;
};

const initialState: AuthState = { account: null };

const authSlice = createSlice({
  name: "auth",
  initialState,
  reducers: {
    setAccount(state, action: PayloadAction<StudentAccount>) {
      state.account = action.payload;
    },
    clearAccount(state) {
      state.account = null;
    },
    setRole(state, action: PayloadAction<StudentRole>) {
      if (state.account) state.account.role = action.payload;
    },
    setSellerProfile(state, action: PayloadAction<SellerProfile>) {
      if (state.account) state.account.sellerProfile = action.payload;
    },
    updateAccount(
      state,
      action: PayloadAction<Pick<StudentAccount, "fullName" | "department" | "avatarDataUrl">>,
    ) {
      if (state.account) Object.assign(state.account, action.payload);
    },
    setAvailability(state, action: PayloadAction<boolean>) {
      if (state.account?.role === "seller") state.account.isAvailable = action.payload;
    },
    savePortfolioProject(state, action: PayloadAction<PortfolioProject>) {
      const profile = state.account?.sellerProfile;
      if (profile?.kind !== "service") return;
      profile.projects ??= [];
      const index = profile.projects.findIndex((project) => project.id === action.payload.id);
      if (index === -1) profile.projects.push(action.payload);
      else profile.projects[index] = action.payload;
    },
    deletePortfolioProject(state, action: PayloadAction<string>) {
      const profile = state.account?.sellerProfile;
      if (profile?.kind === "service" && profile.projects) {
        profile.projects = profile.projects.filter((project) => project.id !== action.payload);
      }
    },
  },
});

export const {
  setAccount,
  clearAccount,
  setRole,
  setSellerProfile,
  updateAccount,
  setAvailability,
  savePortfolioProject,
  deletePortfolioProject,
} = authSlice.actions;
export const authReducer = authSlice.reducer;

export function isPortfolioProject(value: unknown): value is PortfolioProject {
  return (
    typeof value === "object" &&
    value !== null &&
    "id" in value &&
    typeof value.id === "string" &&
    "title" in value &&
    typeof value.title === "string" &&
    "description" in value &&
    typeof value.description === "string" &&
    "imageDataUrl" in value &&
    typeof value.imageDataUrl === "string" &&
    "tools" in value &&
    Array.isArray(value.tools) &&
    value.tools.every((tool) => typeof tool === "string")
  );
}

export function isSellerProfile(value: unknown): value is SellerProfile {
  if (typeof value !== "object" || value === null) return false;

  if ("kind" in value && value.kind === "service") {
    return (
      "title" in value &&
      typeof value.title === "string" &&
      "category" in value &&
      typeof value.category === "string" &&
      "description" in value &&
      typeof value.description === "string" &&
      "startingPrice" in value &&
      typeof value.startingPrice === "number" &&
      "portfolioUrl" in value &&
      typeof value.portfolioUrl === "string" &&
      (!("projects" in value) ||
        value.projects === undefined ||
        (Array.isArray(value.projects) && value.projects.every(isPortfolioProject)))
    );
  }

  return (
    "kind" in value &&
    value.kind === "items" &&
    "shopName" in value &&
    typeof value.shopName === "string" &&
    "category" in value &&
    typeof value.category === "string" &&
    "description" in value &&
    typeof value.description === "string" &&
    "pickupPoint" in value &&
    typeof value.pickupPoint === "string"
  );
}

export function isOauStudentEmail(email: string) {
  return /^[^\s@]+@(?:student\.)?oauife\.edu\.ng$/i.test(email.trim());
}
