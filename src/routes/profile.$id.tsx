import { createFileRoute } from "@tanstack/react-router";
import { ArrowRight, BadgeCheck, BriefcaseBusiness, ShoppingBag, Store } from "lucide-react";
import { Link } from "@tanstack/react-router";
import { Button } from "@/components/ui/button";
import { SiteShell } from "@/components/gigdex/Shell";
import { setRole } from "@/lib/auth-slice";
import { pageHead } from "@/lib/gigdex-data";
import { useAppDispatch, useAppSelector } from "@/lib/store";

function ProfilePage() {
  const { id } = Route.useParams();
  const account = useAppSelector((state) => state.auth.account);
  const dispatch = useAppDispatch();

  if (!account || account.id !== id) {
    return (
      <SiteShell>
        <section className="page-width profile-empty">
          <span className="profile-empty__mark">
            <ShoppingBag size={21} aria-hidden="true" />
          </span>
          <span className="eyebrow">YOUR GIGDEX PROFILE</span>
          <h1>Make this space yours.</h1>
          <p>
            Create a student profile with your OAU email to choose your role and personalize your
            GigDex experience.
          </p>
          <div className="profile-empty__actions">
            <Button asChild>
              <Link to="/register">
                Create a profile <ArrowRight aria-hidden="true" />
              </Link>
            </Button>
            <Button asChild variant="outline">
              <Link to="/login">Log in</Link>
            </Button>
          </div>
        </section>
      </SiteShell>
    );
  }

  const isSeller = account.role === "seller";

  return (
    <SiteShell>
      <main className="page-width profile-page">
        <header className="profile-page__intro">
          <div>
            <span className="eyebrow">YOUR GIGDEX PROFILE</span>
            <h1>Your profile, your pace.</h1>
            <p>Switch how you use GigDex at any time. Your student details stay the same.</p>
          </div>
          <span className="profile-domain-check">
            <BadgeCheck size={16} aria-hidden="true" /> OAU email domain
          </span>
        </header>

        <section className="profile-card">
          <div className="profile-card__identity">
            <div className="profile-avatar" aria-hidden="true">
              {account.fullName
                .split(/\s+/)
                .slice(0, 2)
                .map((part) => part[0])
                .join("")
                .toUpperCase()}
            </div>
            <div className="profile-card__details">
              <span className={`profile-role-badge${isSeller ? " is-seller" : ""}`}>
                {isSeller ? (
                  <Store size={13} aria-hidden="true" />
                ) : (
                  <ShoppingBag size={13} aria-hidden="true" />
                )}
                {isSeller ? "Seller profile" : "Buyer profile"}
              </span>
              <h2>{account.fullName}</h2>
              <p>
                {account.department} <span aria-hidden="true">·</span> {account.email}
              </p>
            </div>
          </div>

          <div className="profile-role-control">
            <span>Using GigDex as</span>
            <div className="profile-role-switch" role="group" aria-label="Choose your GigDex role">
              <button
                type="button"
                aria-pressed={!isSeller}
                className={!isSeller ? "is-active" : ""}
                onClick={() => dispatch(setRole("buyer"))}
              >
                <ShoppingBag size={15} aria-hidden="true" /> Buyer
              </button>
              <button
                type="button"
                aria-pressed={isSeller}
                className={isSeller ? "is-active" : ""}
                onClick={() => dispatch(setRole("seller"))}
              >
                <Store size={15} aria-hidden="true" /> Seller
              </button>
            </div>
          </div>
        </section>

        <section className="profile-mode-grid" aria-live="polite">
          <article className="profile-mode-panel">
            <span className="profile-mode-panel__icon">
              {isSeller ? (
                <BriefcaseBusiness size={19} aria-hidden="true" />
              ) : (
                <ShoppingBag size={19} aria-hidden="true" />
              )}
            </span>
            <span className="eyebrow">{isSeller ? "SELLER WORKSPACE" : "BUYER SPACE"}</span>
            <h2>{isSeller ? "Make your work easy to find." : "Find your next campus favorite."}</h2>
            <p>
              {isSeller
                ? `Your public profile introduces ${account.fullName.split(" ")[0]} as a student seller in ${account.department}. Add services and listings when those tools are connected.`
                : "Your profile is tuned for discovering student services and useful finds around Great Ife. Switch to seller mode whenever you want to share what you do."}
            </p>
            <div className="profile-mode-panel__footer">
              <span>
                {isSeller ? "Seller presence" : "Discovery profile"}
                <strong>{isSeller ? "Ready to build" : "Ready to explore"}</strong>
              </span>
              <span className="profile-mode-panel__state">
                {isSeller ? "SELLER MODE" : "BUYER MODE"}
              </span>
            </div>
          </article>

          <aside className="profile-next-steps">
            <span className="eyebrow">YOUR NEXT STEP</span>
            <h2>{isSeller ? "Explore the marketplace" : "See what students offer"}</h2>
            <p>
              {isSeller
                ? "Browse other student listings for a sense of how the community presents products and services."
                : "Browse useful items and services shared by students around campus."}
            </p>
            <Button asChild variant="outline" className="profile-next-steps__action">
              <Link to={isSeller ? "/services" : "/marketplace"}>
                {isSeller ? "Explore services" : "Browse marketplace"}
                <ArrowRight aria-hidden="true" />
              </Link>
            </Button>
          </aside>
        </section>

        <p className="profile-preview-note">
          Your profile is stored in this browser preview. Email-domain matching does not verify
          student identity.
        </p>
      </main>
    </SiteShell>
  );
}

export const Route = createFileRoute("/profile/$id")({
  head: () =>
    pageHead(
      "Student profile | GigDex",
      "Review a student profile, skills, services, and listings in the GigDex prototype.",
    ),
  component: ProfilePage,
});
