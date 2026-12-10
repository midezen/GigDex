import { createSlice, type PayloadAction } from "@reduxjs/toolkit";

export type StudentRole = "buyer" | "seller";

export type StudentAccount = {
  id: string;
  fullName: string;
  email: string;
  department: string;
  role: StudentRole;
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
    setRole(state, action: PayloadAction<StudentRole>) {
      if (state.account) state.account.role = action.payload;
    },
  },
});

export const { setAccount, setRole } = authSlice.actions;
export const authReducer = authSlice.reducer;

export function isOauStudentEmail(email: string) {
  return /^[^\s@]+@(?:student\.)?oauife\.edu\.ng$/i.test(email.trim());
}
