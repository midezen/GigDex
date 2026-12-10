import { configureStore } from "@reduxjs/toolkit";
import { useDispatch, useSelector } from "react-redux";
import { authReducer, type StudentAccount } from "./auth-slice";

const storageKey = "gigdex.student-profile";

export function readStoredAccount(): StudentAccount | null {
  if (typeof window === "undefined") return null;

  try {
    const stored = window.localStorage.getItem(storageKey);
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
      (value.role === "buyer" || value.role === "seller")
    ) {
      return value as StudentAccount;
    }
  } catch {
    return null;
  }

  return null;
}

export const makeStore = () => {
  const store = configureStore({
    reducer: { auth: authReducer },
  });

  if (typeof window !== "undefined") {
    store.subscribe(() => {
      const currentAccount = store.getState().auth.account;
      try {
        if (currentAccount) window.localStorage.setItem(storageKey, JSON.stringify(currentAccount));
      } catch {
        return;
      }
    });
  }

  return store;
};

export type AppStore = ReturnType<typeof makeStore>;
export type RootState = ReturnType<AppStore["getState"]>;
export type AppDispatch = AppStore["dispatch"];

export const useAppDispatch = useDispatch.withTypes<AppDispatch>();
export const useAppSelector = useSelector.withTypes<RootState>();
