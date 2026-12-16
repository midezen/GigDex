import { useState, type ReactNode } from "react";
import { Link, NavLink, useNavigate } from "react-router-dom";
import {
  Bell,
  BriefcaseBusiness,
  LayoutDashboard,
  LogOut,
  Menu,
  MessageCircle,
  Plus,
  Search,
  ShieldCheck,
  ShoppingBag,
  Sparkles,
  X,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { media } from "@/lib/gigdex-data";
import { clearAccount } from "@/lib/auth-slice";
import { useAppDispatch, useAppSelector } from "@/lib/store";
import { logout } from "@/data/apiCalls/auth";
import { clearToken } from "@/data/axiosInstance";
import { showApiError } from "@/data/apiCalls/errors";
import { toast } from "sonner";

const links = [
  { to: "/", label: "Home" },
  { to: "/services", label: "Services" },
  { to: "/jobs", label: "Jobs" },
  { to: "/marketplace", label: "Marketplace" },
  { to: "/how-it-works", label: "How it works" },
  { to: "/ai-assistant", label: "AI assistant" },
] as const;

export function SiteShell({ children }: { children: ReactNode }) {
  const [menuOpen, setMenuOpen] = useState(false);
  const account = useAppSelector((state) => state.auth.account);
  const dispatch = useAppDispatch();
  const profileId = account?.id ?? "great-ife-student";
  const navigate = useNavigate();

  const handleLogout = async () => {
    try {
      logout();
      toast.success("You have been logged out.");
      navigate("/login");
    } catch (error) {
      showApiError(error, "The local session will be cleared.");
    } finally {
      dispatch(clearAccount());
      setMenuOpen(false);
    }
  };

  return (
    <div className="site-frame">
      <header className="site-header">
        <div className="header-inner">
          <Link to="/" className="brand-lockup" aria-label="GigDex home">
            <span className="brand-mark">
              <Sparkles size={17} aria-hidden="true" />
            </span>
            <span>GigDex</span>
          </Link>
          <nav className="desktop-nav" aria-label="Main navigation">
            {links.map((link) => (
              <NavLink
                key={link.to}
                to={link.to}
                className={({ isActive }) => `nav-link${isActive ? " is-active" : ""}`}
              >
                {link.label}
              </NavLink>
            ))}
          </nav>
          <div className="header-actions">
            <Button
              asChild
              variant="ghost"
              size="icon"
              className="header-icon header-search-link"
              aria-label="Explore listings"
            >
              <Link to="/marketplace">
                <Search aria-hidden="true" />
              </Link>
            </Button>
            <Button
              asChild
              variant="ghost"
              size="icon"
              className="header-icon"
              aria-label="Notifications"
            >
              <Link to="/notifications">
                <Bell aria-hidden="true" />
              </Link>
            </Button>
            <Button
              asChild
              variant="ghost"
              size="icon"
              className="header-icon"
              aria-label="Messages"
            >
              <Link to="/messages">
                <MessageCircle aria-hidden="true" />
              </Link>
            </Button>
            {account ? (
              <Button
                type="button"
                variant="ghost"
                size="sm"
                className="header-logout-link"
                onClick={handleLogout}
              >
                <LogOut aria-hidden="true" /> Log out
              </Button>
            ) : (
              <Button asChild variant="ghost" size="sm" className="header-login-link">
                <Link to="/login">Log in</Link>
              </Button>
            )}
            <Button asChild variant="outline" size="sm" className="post-listing-link">
              {account ? (
                <Link to={`/profile/${profileId}`}>
                  <Plus aria-hidden="true" /> My profile
                </Link>
              ) : (
                <Link to="/register">
                  <Plus aria-hidden="true" /> Join GigDex
                </Link>
              )}
            </Button>
            {account ? (
              <Link to={`/profile/${profileId}`} aria-label="Open profile">
                <img src={account.avatarDataUrl ?? media.ife} alt="" className="header-avatar" />
              </Link>
            ) : (
              <Link to={`/profile/${profileId}`} aria-label="Open profile">
                <img src={media.ife} alt="" className="header-avatar" />
              </Link>
            )}
            <Button
              variant="ghost"
              size="icon"
              className="mobile-menu-trigger hidden max-[760px]:inline-flex"
              aria-label={menuOpen ? "Close menu" : "Open menu"}
              aria-expanded={menuOpen}
              onClick={() => setMenuOpen((open) => !open)}
            >
              {menuOpen ? <X aria-hidden="true" /> : <Menu aria-hidden="true" />}
            </Button>
          </div>
        </div>
        {menuOpen && (
          <nav className="mobile-nav" aria-label="Mobile navigation">
            {links.map((link) => (
              <Link
                key={link.to}
                to={link.to}
                className="nav-link"
                onClick={() => setMenuOpen(false)}
              >
                {link.label}
              </Link>
            ))}
            <Link to="/dashboard" className="nav-link" onClick={() => setMenuOpen(false)}>
              Dashboard
            </Link>
            <Link to="/trust-and-safety" className="nav-link" onClick={() => setMenuOpen(false)}>
              Trust & safety
            </Link>
            {account ? (
              <>
                <Link
                  to={`/profile/${profileId}`}
                  className="nav-link"
                  onClick={() => setMenuOpen(false)}
                >
                  My profile · {account.role}
                </Link>
                <button
                  type="button"
                  className="nav-link mobile-nav__logout"
                  onClick={handleLogout}
                >
                  <LogOut size={15} aria-hidden="true" /> Log out
                </button>
              </>
            ) : (
              <Link to="/login" className="nav-link" onClick={() => setMenuOpen(false)}>
                Log in
              </Link>
            )}
          </nav>
        )}
      </header>
      <div className="demo-banner">
        <ShieldCheck size={14} aria-hidden="true" />
        GigDex student marketplace · Community verification and payments are managed separately
      </div>
      <main>{children}</main>
      <footer className="site-footer">
        <div className="page-width">
          <div className="footer-inner">
            <div>
              <Link to="/" className="brand-lockup">
                <span className="brand-mark">
                  <Sparkles size={17} aria-hidden="true" />
                </span>{" "}
                GigDex
              </Link>
              <p className="footer-copy">
                A student marketplace for discovering talent, finding useful things, and building
                trust across the Great Ife community.
              </p>
            </div>
            <nav className="footer-links" aria-label="Footer navigation">
              <Link to="/services">Explore services</Link>
              <Link to="/jobs">Student jobs</Link>
              <Link to="/marketplace">Marketplace</Link>
              <Link to="/how-it-works">How it works</Link>
              <Link to="/trust-and-safety">Trust & safety</Link>
              <Link to="/dashboard">Dashboard</Link>
            </nav>
          </div>
          <div className="footer-note">
            GigDex marketplace · Listings and accounts are provided through the live API.
          </div>
        </div>
      </footer>
      <nav className="mobile-bottom-nav" aria-label="Quick navigation">
        <NavLink to="/" className={({ isActive }) => (isActive ? "is-active" : undefined)}>
          <LayoutDashboard size={18} aria-hidden="true" />
          Home
        </NavLink>
        <NavLink to="/services" className={({ isActive }) => (isActive ? "is-active" : undefined)}>
          <BriefcaseBusiness size={18} aria-hidden="true" />
          Services
        </NavLink>
        <NavLink to="/jobs" className={({ isActive }) => (isActive ? "is-active" : undefined)}>
          <BriefcaseBusiness size={18} aria-hidden="true" />
          Jobs
        </NavLink>
        <NavLink
          to="/marketplace"
          className={({ isActive }) => (isActive ? "is-active" : undefined)}
        >
          <ShoppingBag size={18} aria-hidden="true" />
          Market
        </NavLink>
      </nav>
    </div>
  );
}
