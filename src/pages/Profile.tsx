import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import {
  ArrowRight,
  BadgeCheck,
  BriefcaseBusiness,
  ExternalLink,
  ShoppingBag,
  Store,
  Pencil,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { SiteShell } from "@/components/gigdex/Shell";
import { PortfolioManager } from "@/components/gigdex/PortfolioManager";
import { ProfileDetailsEditor } from "@/components/gigdex/ProfileDetailsEditor";
import { SellerOnboarding } from "@/components/gigdex/SellerOnboarding";
import { ServiceContactActions } from "@/components/gigdex/ServiceContactActions";
import { setAvailability, setRole, setSellerProfile, updateAccount } from "@/lib/auth-slice";
import { formatNaira } from "@/lib/gigdex-data";
import {
  getPublicProfile,
  updateMyProfile,
  updateRole,
  updateAvailability,
  updateSellerProfile,
} from "@/data/apiCalls/profile";
import { listMyProposals } from "@/data/apiCalls/jobs";
import { showApiError } from "@/data/apiCalls/errors";
import { toast } from "sonner";
import { useAppDispatch, useAppSelector } from "@/lib/store";

function ProfilePage() {
  const { id } = useParams();
  const account = useAppSelector((state) => state.auth.account);
  const [publicProfile, setPublicProfile] = useState<any>(null);
  const [pendingJobs, setPendingJobs] = useState<any[]>([]);
  const [sellerProposals, setSellerProposals] = useState<any[]>([]);
  const dispatch = useAppDispatch();
  const [sellerSetupOpen, setSellerSetupOpen] = useState(false);
  const [profileEditorOpen, setProfileEditorOpen] = useState(false);

  useEffect(() => {
    if (!id || account?.id === id) return;
    void getPublicProfile(id)
      .then((response) => {
        setPublicProfile(response.data.user);
        setPendingJobs(response.data.pendingJobs ?? []);
      })
      .catch((error) => showApiError(error, "Could not load this profile."));
  }, [id, account?.id]);

  useEffect(() => {
    if (account?.role !== "seller") return;
    void listMyProposals()
      .then((response) => setSellerProposals(response.data.proposals ?? []))
      .catch((error) => showApiError(error, "Could not load proposals."));
  }, [account?.role, account?.id]);

  const publicService =
    publicProfile?.sellerProfile?.kind === "service"
      ? {
          id: publicProfile.id,
          title: publicProfile.sellerProfile.title,
          description: publicProfile.sellerProfile.description,
          category: publicProfile.sellerProfile.category,
          price: publicProfile.sellerProfile.startingPrice,
          providerId: publicProfile.id,
          provider: publicProfile.fullName,
          avatar: publicProfile.avatar?.url ?? "",
          department: publicProfile.department,
        }
      : null;
  const publicPendingProposals = pendingJobs;

  if (!account || account.id !== id) {
    if (publicService) {
      return (
        <SiteShell>
          <main className="page-width profile-page">
            <header className="public-seller-head">
              <img src={publicService.avatar} alt="" />
              <div>
                <span className="profile-role-badge is-seller">
                  <Store size={13} aria-hidden="true" /> Student seller
                </span>
                <h1>{publicService.provider}</h1>
                <p>
                  {publicService.department} · {publicService.category}
                </p>
              </div>
              <span className="seller-status is-available">
                <i /> Available
              </span>
            </header>
            <section className="public-seller-layout">
              <article className="profile-mode-panel">
                <span className="eyebrow">SERVICE OFFER</span>
                <h2>{publicService.title}</h2>
                <p>{publicService.description}</p>
                <div className="profile-mode-panel__footer">
                  <span>
                    {publicService.category}
                    <strong>From {formatNaira(publicService.price)}</strong>
                  </span>
                  <span className="profile-mode-panel__state">OAU COMMUNITY</span>
                </div>
              </article>
              <aside className="public-seller-contact">
                <span className="eyebrow">
                  WORK WITH {publicService.provider.split(" ")[0].toUpperCase()}
                </span>
                <h2>Have a project in mind?</h2>
                <p>
                  Share what you need and start a direct conversation about scope, timing, and fit.
                </p>
                <ServiceContactActions
                  serviceId={publicService.id}
                  serviceTitle={publicService.title}
                  providerId={publicService.providerId}
                  providerName={publicService.provider}
                />
              </aside>
            </section>
            {publicPendingProposals.length > 0 && (
              <section className="seller-pending-jobs">
                <header className="seller-pending-jobs__head">
                  <div>
                    <span className="eyebrow">CURRENT PROJECTS</span>
                    <h2>Pending jobs</h2>
                    <p>Projects this seller has proposed on or is currently working on.</p>
                  </div>
                </header>
                <div className="seller-pending-jobs__list">
                  {publicPendingProposals.map((job: any) => (
                    <article key={job.id} className="seller-pending-job">
                      <div>
                        <h3>{job.title}</h3>
                        <p>{job.category}</p>
                      </div>
                      <span className={`job-status is-${job.status}`}>
                        {job.status === "in-progress" ? "In progress" : "Awaiting buyer"}
                      </span>
                    </article>
                  ))}
                </div>
              </section>
            )}
          </main>
        </SiteShell>
      );
    }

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
  const isAvailable = account.isAvailable ?? true;
  const showSellerSetup = sellerSetupOpen || (isSeller && !account.sellerProfile);
  const isServiceSeller = account.sellerProfile?.kind === "service";

  if (showSellerSetup) {
    return (
      <SiteShell>
        <main className="page-width profile-page">
          <SellerOnboarding
            {...(account.sellerProfile ? { initialProfile: account.sellerProfile } : {})}
            onBack={() => {
              setSellerSetupOpen(false);
              if (isSeller) dispatch(setRole("buyer"));
            }}
            onComplete={async (sellerProfile) => {
              try {
                if (account.sellerProfile) {
                  await updateSellerProfile(sellerProfile);
                } else {
                  await updateRole({ role: "seller", sellerProfile });
                }
                dispatch(setSellerProfile(sellerProfile));
                dispatch(setRole("seller"));
                setSellerSetupOpen(false);
                toast.success("Seller profile saved.");
              } catch (error) {
                showApiError(error, "Could not save seller profile.");
              }
            }}
          />
        </main>
      </SiteShell>
    );
  }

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
              {account.avatarDataUrl ? (
                <img src={account.avatarDataUrl} alt="" />
              ) : (
                (account.fullName || "GigDex student")
                  .split(/\s+/)
                  .slice(0, 2)
                  .map((part) => part[0])
                  .join("")
                  .toUpperCase()
              )}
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
            <Button
              type="button"
              variant="outline"
              size="sm"
              className="profile-edit-trigger"
              onClick={() => setProfileEditorOpen((open) => !open)}
            >
              <Pencil aria-hidden="true" /> Edit profile
            </Button>
          </div>

          <div className="profile-role-control">
            <span>Using GigDex as</span>
            <div className="profile-role-switch" role="group" aria-label="Choose your GigDex role">
              <button
                type="button"
                aria-pressed={!isSeller}
                className={!isSeller ? "is-active" : ""}
                onClick={async () => {
                  try {
                    await updateRole({ role: "buyer" });
                    setSellerSetupOpen(false);
                    dispatch(setRole("buyer"));
                    toast.success("Switched to buyer mode.");
                  } catch (error) {
                    showApiError(error, "Could not switch role.");
                  }
                }}
              >
                <ShoppingBag size={15} aria-hidden="true" /> Buyer
              </button>
              <button
                type="button"
                aria-pressed={isSeller}
                className={isSeller ? "is-active" : ""}
                onClick={async () => {
                  if (account.sellerProfile) {
                    try {
                      await updateRole({ role: "seller", sellerProfile: account.sellerProfile });
                      dispatch(setRole("seller"));
                      toast.success("Switched to seller mode.");
                    } catch (error) {
                      showApiError(error, "Could not switch role.");
                    }
                  } else setSellerSetupOpen(true);
                }}
              >
                <Store size={15} aria-hidden="true" /> Seller
              </button>
            </div>
          </div>
          {isSeller && (
            <button
              type="button"
              className={`seller-status-toggle${isAvailable ? " is-available" : " is-unavailable"}`}
              aria-pressed={isAvailable}
              onClick={async () => {
                try {
                  await updateAvailability(!isAvailable);
                  dispatch(setAvailability(!isAvailable));
                  toast.success(
                    !isAvailable ? "Seller is now active." : "Seller is now unavailable.",
                  );
                } catch (error) {
                  showApiError(error, "Could not update availability.");
                }
              }}
            >
              <i /> {isAvailable ? "Active" : "Not active"}
            </button>
          )}
        </section>

        {profileEditorOpen && (
          <ProfileDetailsEditor
            account={account}
            onCancel={() => setProfileEditorOpen(false)}
            onSave={async (details) => {
              try {
                await updateMyProfile({
                  fullName: details.fullName,
                  department: details.department,
                });
                dispatch(updateAccount(details));
                setProfileEditorOpen(false);
                toast.success("Profile updated.");
              } catch (error) {
                showApiError(error, "Could not update profile.");
              }
            }}
          />
        )}

        <section className="profile-mode-grid" aria-live="polite">
          <article className="profile-mode-panel">
            <span className="profile-mode-panel__icon">
              {isSeller ? (
                <BriefcaseBusiness size={19} aria-hidden="true" />
              ) : (
                <ShoppingBag size={19} aria-hidden="true" />
              )}
            </span>
            <span className="eyebrow">
              {isSeller ? (isServiceSeller ? "SERVICE PORTFOLIO" : "ITEM SHOP") : "BUYER SPACE"}
            </span>
            <h2>
              {isSeller
                ? isServiceSeller
                  ? account.sellerProfile?.kind === "service"
                    ? account.sellerProfile.title
                    : "Make your work easy to find."
                  : account.sellerProfile?.kind === "items"
                    ? account.sellerProfile.shopName
                    : "Set up your campus shop."
                : "Find your next campus favorite."}
            </h2>
            <p>
              {isSeller
                ? (account.sellerProfile?.description ??
                  `Your public profile introduces ${account.fullName.split(" ")[0]} as a student seller in ${account.department}.`)
                : "Your profile is tuned for discovering student services and useful finds around Great Ife. Switch to seller mode whenever you want to share what you do."}
            </p>
            {account.sellerProfile?.kind === "service" && account.sellerProfile.portfolioUrl && (
              <a
                className="seller-portfolio-link"
                href={account.sellerProfile.portfolioUrl}
                target="_blank"
                rel="noreferrer"
              >
                View portfolio <ExternalLink size={14} aria-hidden="true" />
              </a>
            )}
            <div className="profile-mode-panel__footer">
              <span>
                {isSeller
                  ? (account.sellerProfile?.category ?? "Seller presence")
                  : "Discovery profile"}
                <strong>
                  {account.sellerProfile?.kind === "service"
                    ? `From ${formatNaira(account.sellerProfile.startingPrice)}`
                    : account.sellerProfile?.kind === "items"
                      ? `Pickup: ${account.sellerProfile.pickupPoint}`
                      : "Ready to explore"}
                </strong>
              </span>
              <span className="profile-mode-panel__state">
                {isSeller ? "SELLER MODE" : "BUYER MODE"}
              </span>
            </div>
          </article>

          <aside className="profile-next-steps">
            <span className="eyebrow">YOUR NEXT STEP</span>
            <h2>
              {isSeller
                ? isServiceSeller
                  ? "Discover more services"
                  : "Browse campus finds"
                : "See what students offer"}
            </h2>
            <p>
              {isSeller
                ? isServiceSeller
                  ? "Explore work by other student providers and see how they present their services."
                  : "Explore products from students around campus and see what the community is sharing."
                : "Browse useful items and services shared by students around campus."}
            </p>
            <Button asChild variant="outline" className="profile-next-steps__action">
              <Link to={isSeller && isServiceSeller ? "/services" : "/marketplace"}>
                {isSeller && isServiceSeller ? "Explore services" : "Browse marketplace"}
                <ArrowRight aria-hidden="true" />
              </Link>
            </Button>
          </aside>
        </section>

        {isSeller && account.sellerProfile?.kind === "service" && (
          <PortfolioManager projects={account.sellerProfile.projects ?? []} />
        )}

        {isSeller && (
          <section className="seller-pending-jobs">
            <header className="seller-pending-jobs__head">
              <div>
                <span className="eyebrow">YOUR OPEN CONVERSATIONS</span>
                <h2>Pending jobs</h2>
                <p>Proposals you have sent and work a buyer has accepted.</p>
              </div>
              <Button asChild variant="outline" size="sm">
                <Link to="/jobs">Browse jobs</Link>
              </Button>
            </header>
            {sellerProposals.length ? (
              <div className="seller-pending-jobs__list">
                {sellerProposals
                  .filter(
                    (proposal: any) =>
                      proposal.status === "pending" || proposal.status === "accepted",
                  )
                  .map((proposal: any) => (
                    <article key={proposal._id} className="seller-pending-job">
                      <div>
                        <h3>{proposal.job?.title ?? "GigDex project"}</h3>
                        <p>Your proposal {formatNaira(proposal.amount)}</p>
                      </div>
                      <span className={`job-status is-${proposal.status}`}>
                        {proposal.status === "accepted" ? "In progress" : "Awaiting buyer"}
                      </span>
                    </article>
                  ))}
              </div>
            ) : (
              <p className="seller-pending-jobs__empty">
                No pending proposals yet. Browse buyer requests to find your next project.
              </p>
            )}
          </section>
        )}

        <p className="profile-preview-note">
          Your profile is stored with GigDex and synchronized with the API.
        </p>
      </main>
    </SiteShell>
  );
}

export default ProfilePage;
