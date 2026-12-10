import { describe, expect, it } from "vitest";

import { authReducer, setAccount, setRole, isOauStudentEmail } from "@/lib/auth-slice";

describe("student account state", () => {
  it("accepts OAU-issued email domains and rejects personal email providers", () => {
    expect(isOauStudentEmail("student@oauife.edu.ng")).toBe(true);
    expect(isOauStudentEmail("student@student.oauife.edu.ng")).toBe(true);
    expect(isOauStudentEmail("student@gmail.com")).toBe(false);
  });

  it("changes the active profile role without losing account details", () => {
    const account = {
      id: "ada-oluwaseun",
      fullName: "Ada Oluwaseun",
      email: "ada@oauife.edu.ng",
      department: "Fine Arts",
      role: "buyer" as const,
    };

    const signedIn = authReducer(undefined, setAccount(account));
    const switched = authReducer(signedIn, setRole("seller"));

    expect(switched.account).toEqual({ ...account, role: "seller" });
  });
});
