import { fireEvent, render, screen } from "@testing-library/react";
import { createElement } from "react";
import { describe, expect, it } from "vitest";
import { vi } from "vitest";

import { SellerOnboarding } from "@/components/gigdex/SellerOnboarding";
import {
  authReducer,
  clearAccount,
  deletePortfolioProject,
  isOauStudentEmail,
  savePortfolioProject,
  setAvailability,
  setAccount,
  setRole,
  setSellerProfile,
  updateAccount,
} from "@/lib/auth-slice";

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

  it("clears the signed-in account on logout", () => {
    const account = {
      id: "ada-oluwaseun",
      fullName: "Ada Oluwaseun",
      email: "ada@oauife.edu.ng",
      department: "Fine Arts",
      role: "buyer" as const,
    };

    const signedIn = authReducer(undefined, setAccount(account));
    const signedOut = authReducer(signedIn, clearAccount());

    expect(signedOut.account).toBeNull();
  });

  it("keeps service and item seller onboarding data distinct", () => {
    const account = {
      id: "ada-oluwaseun",
      fullName: "Ada Oluwaseun",
      email: "ada@oauife.edu.ng",
      department: "Fine Arts",
      role: "seller" as const,
    };
    const serviceProfile = {
      kind: "service" as const,
      title: "Brand identity design",
      category: "Graphics & UI/UX Design",
      description: "I make thoughtful visual identities for small campus businesses.",
      startingPrice: 12000,
      portfolioUrl: "https://example.com/ada",
    };

    const signedIn = authReducer(undefined, setAccount(account));
    const onboarded = authReducer(signedIn, setSellerProfile(serviceProfile));

    expect(onboarded.account?.sellerProfile).toEqual(serviceProfile);
  });

  it("updates profile details, availability, and portfolio projects", () => {
    const account = {
      id: "ada-oluwaseun",
      fullName: "Ada Oluwaseun",
      email: "ada@oauife.edu.ng",
      department: "Fine Arts",
      role: "seller" as const,
      sellerProfile: {
        kind: "service" as const,
        title: "Brand identity design",
        category: "Graphics & UI/UX Design",
        description: "I make thoughtful visual identities for small campus businesses.",
        startingPrice: 12000,
        portfolioUrl: "",
        projects: [],
      },
    };
    const project = {
      id: "project-1",
      title: "Campus café identity",
      description: "A complete visual identity for a new campus café.",
      tools: ["Figma", "Illustrator"],
      imageDataUrl: "data:image/webp;base64,abc",
    };

    let state = authReducer(undefined, setAccount(account));
    state = authReducer(
      state,
      updateAccount({
        fullName: "Ada A.",
        department: "Fine Arts",
        avatarDataUrl: project.imageDataUrl,
      }),
    );
    state = authReducer(state, setAvailability(false));
    state = authReducer(state, savePortfolioProject(project));
    state = authReducer(state, deletePortfolioProject(project.id));

    expect(state.account?.fullName).toBe("Ada A.");
    expect(state.account?.avatarDataUrl).toBe(project.imageDataUrl);
    expect(state.account?.isAvailable).toBe(false);
    expect(
      state.account?.sellerProfile?.kind === "service" && state.account.sellerProfile.projects,
    ).toEqual([]);
  });

  it("collects a portfolio and service offer for service sellers", () => {
    const onComplete = vi.fn();
    render(createElement(SellerOnboarding, { onBack: vi.fn(), onComplete }));

    fireEvent.change(screen.getByLabelText("Portfolio headline"), {
      target: { value: "Brand identity for student businesses" },
    });
    fireEvent.change(screen.getByLabelText("Service category"), {
      target: { value: "Graphics & UI/UX Design" },
    });
    fireEvent.change(
      screen.getByPlaceholderText(
        "Describe your experience, what you deliver, and the kind of projects you enjoy.",
      ),
      {
        target: { value: "I create clear visual identities for growing campus businesses." },
      },
    );
    fireEvent.change(screen.getByLabelText(/Starting rate/), { target: { value: "15000" } });
    fireEvent.change(screen.getByLabelText(/Portfolio link/), {
      target: { value: "https://example.com/portfolio" },
    });
    fireEvent.click(screen.getByRole("button", { name: /Complete seller profile/ }));

    expect(onComplete).toHaveBeenCalledWith({
      kind: "service",
      title: "Brand identity for student businesses",
      category: "Graphics & UI/UX Design",
      description: "I create clear visual identities for growing campus businesses.",
      startingPrice: 15000,
      portfolioUrl: "https://example.com/portfolio",
    });
  });

  it("collects shop and pickup details for item sellers", () => {
    const onComplete = vi.fn();
    render(createElement(SellerOnboarding, { onBack: vi.fn(), onComplete }));

    fireEvent.click(screen.getByRole("button", { name: /Items/ }));
    fireEvent.change(screen.getByLabelText("Shop name"), {
      target: { value: "Ada's Campus Finds" },
    });
    fireEvent.change(
      screen.getByPlaceholderText(
        "What do you sell? Share quality, condition, sourcing, or anything buyers should know.",
      ),
      { target: { value: "I curate useful, affordable essentials for student rooms." } },
    );
    fireEvent.change(screen.getByLabelText("Preferred campus pickup area"), {
      target: { value: "OAU Main Gate" },
    });
    fireEvent.click(screen.getByRole("button", { name: /Complete seller profile/ }));

    expect(onComplete).toHaveBeenCalledWith({
      kind: "items",
      shopName: "Ada's Campus Finds",
      category: "Electronics",
      description: "I curate useful, affordable essentials for student rooms.",
      pickupPoint: "OAU Main Gate",
    });
  });
});
