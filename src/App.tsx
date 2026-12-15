import { useEffect } from "react";
import { Provider } from "react-redux";
import { BrowserRouter, Navigate, Route, Routes } from "react-router-dom";

import AIAssistant from "./pages/AIAssistant";
import Dashboard from "./pages/Dashboard";
import Home from "./pages/Home";
import HowItWorks from "./pages/HowItWorks";
import Jobs from "./pages/Jobs";
import Login from "./pages/Login";
import Marketplace from "./pages/Marketplace";
import MarketplaceDetail from "./pages/MarketplaceDetail";
import Messages from "./pages/Messages";
import Notifications from "./pages/Notifications";
import Profile from "./pages/Profile";
import Register from "./pages/Register";
import ServiceDetail from "./pages/ServiceDetail";
import Services from "./pages/Services";
import TrustAndSafety from "./pages/TrustAndSafety";
import { setAccount } from "./lib/auth-slice";
import { hydrateMarketplace } from "./lib/marketplace-slice";
import { makeStore, readStoredAccount, readStoredMarketplace } from "./lib/store";
import { Toaster } from "./components/ui/sonner";
import { getToken } from "./data/axiosInstance";
import { getMyProfile } from "./data/apiCalls/profile";
import { mapApiUser } from "./data/apiCalls/auth";

const store = makeStore();

function AppContent() {
  useEffect(() => {
    const account = readStoredAccount();
    if (account) store.dispatch(setAccount(account));

    if (getToken()) {
      void getMyProfile()
        .then((response) => store.dispatch(setAccount(mapApiUser(response.data.user))))
        .catch(() => {});
    }

    const marketplace = readStoredMarketplace();
    if (marketplace) store.dispatch(hydrateMarketplace(marketplace));
  }, []);

  useEffect(() => {
    const account = readStoredAccount();
    if (account) store.dispatch(setAccount(account));

    if (getToken()) {
      void getMyProfile()
        .then((response) => store.dispatch(setAccount(mapApiUser(response.data.user))))
        .catch(() => {});
    }

    const marketplace = readStoredMarketplace();
    if (marketplace) store.dispatch(hydrateMarketplace(marketplace));
  }, []);

  return (
    <BrowserRouter>
      <Toaster richColors position="top-right" />
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/ai-assistant" element={<AIAssistant />} />
        <Route path="/dashboard" element={<Dashboard />} />
        <Route path="/how-it-works" element={<HowItWorks />} />
        <Route path="/jobs" element={<Jobs />} />
        <Route path="/login" element={<Login />} />
        <Route path="/marketplace" element={<Marketplace />} />
        <Route path="/marketplace/:id" element={<MarketplaceDetail />} />
        <Route path="/messages" element={<Messages />} />
        <Route path="/notifications" element={<Notifications />} />
        <Route path="/profile/:id" element={<Profile />} />
        <Route path="/register" element={<Register />} />
        <Route path="/services" element={<Services />} />
        <Route path="/services/:id" element={<ServiceDetail />} />
        <Route path="/trust-and-safety" element={<TrustAndSafety />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  );
}

export default function App() {
  return (
    <Provider store={store}>
      <AppContent />
    </Provider>
  );
}
