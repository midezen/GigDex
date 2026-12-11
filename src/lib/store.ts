import { configureStore } from "@reduxjs/toolkit";
import { useDispatch, useSelector } from "react-redux";
import { authReducer, isSellerProfile, type StudentAccount } from "./auth-slice";
import { isMarketplaceData, marketplaceReducer, type MarketplaceData } from "./marketplace-slice";

const accountStorageKey = "gigdex.student-profile";
const marketplaceStorageKey = "gigdex.marketplace";

export function readStoredAccount(): StudentAccount | null {
  if (typeof window === "undefined") return null;

  try {
    const stored = window.localStorage.getItem(accountStorageKey);
    if (!stored) return null;

    const value: unknown = JSON.parse(stored);
    if (
      typeof value === "object" &&
      value !== null &&
      "id" in value &&
      "fullName" in value &&
      "email" in value &&
      "department" in value &&
      "role" in value &&
      typeof value.id === "string" &&
      typeof value.fullName === "string" &&
      typeof value.email === "string" &&
      typeof value.department === "string" &&
      (value.role === "buyer" || value.role === "seller") &&
      (!("avatarDataUrl" in value) ||
        value.avatarDataUrl === undefined ||
        typeof value.avatarDataUrl === "string") &&
      (!("isAvailable" in value) ||
        value.isAvailable === undefined ||
        typeof value.isAvailable === "boolean") &&
      (!("sellerProfile" in value) ||
        value.sellerProfile === undefined ||
        isSellerProfile(value.sellerProfile))
    ) {
      return value as StudentAccount;
    }
  } catch {
    return null;
  }

  return null;
}

export function readStoredMarketplace(): MarketplaceData | null {
  if (typeof window === "undefined") return null;

  try {
    const stored = window.localStorage.getItem(marketplaceStorageKey);
    if (!stored) return null;
    const value: unknown = JSON.parse(stored);
    return isMarketplaceData(value) ? value : null;
  } catch {
    return null;
  }
}

function persistValue(key: string, value: unknown) {
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
    return true;
  } catch {
    return false;
  }
}

export const makeStore = () => {
  const store = configureStore({
    reducer: { auth: authReducer, marketplace: marketplaceReducer },
  });

  if (typeof window !== "undefined") {
    store.subscribe(() => {
      const currentAccount = store.getState().auth.account;
      if (currentAccount) persistValue(accountStorageKey, currentAccount);
      else {
        try {
          window.localStorage.removeItem(accountStorageKey);
        } catch {
          return;
        }
      }
      persistValue(marketplaceStorageKey, store.getState().marketplace);
    });
  }

  return store;
};

export type AppStore = ReturnType<typeof makeStore>;
export type RootState = ReturnType<AppStore["getState"]>;
export type AppDispatch = AppStore["dispatch"];

export const useAppDispatch = useDispatch.withTypes<AppDispatch>();
export const useAppSelector = useSelector.withTypes<RootState>();
