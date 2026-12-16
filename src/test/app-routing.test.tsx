import { render, screen } from "@testing-library/react";
import { Provider } from "react-redux";
import { MemoryRouter, Route, Routes } from "react-router-dom";
import { describe, expect, it } from "vitest";

import Home from "@/pages/Home";
import PaymentSuccess from "@/pages/PaymentSuccess";
import { makeStore } from "@/lib/store";

describe("App routing", () => {
  it("renders the home route", () => {
    render(
      <Provider store={makeStore()}>
        <MemoryRouter initialEntries={["/"]}>
          <Routes>
            <Route path="/" element={<Home />} />
          </Routes>
        </MemoryRouter>
      </Provider>,
    );

    expect(screen.getByRole("heading", { name: /Your Skills/i })).toBeTruthy();
  });

  it("renders the payment success route", () => {
    render(
      <Provider store={makeStore()}>
        <MemoryRouter initialEntries={["/payment/success?reference=GDX123"]}>
          <Routes>
            <Route path="/payment/success" element={<PaymentSuccess />} />
          </Routes>
        </MemoryRouter>
      </Provider>,
    );

    expect(
      screen.getByRole("heading", { name: /Sign in to verify your payment/i }),
    ).toBeTruthy();
  });
});
