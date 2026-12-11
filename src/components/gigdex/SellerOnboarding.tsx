import { useState, type FormEvent } from "react";
import { ArrowLeft, ArrowRight, BriefcaseBusiness, Check, Store } from "lucide-react";
import { Button } from "@/components/ui/button";
import type { SellerProfile } from "@/lib/auth-slice";
import { productCategories, serviceCategories } from "@/lib/gigdex-data";

type SellerKind = SellerProfile["kind"];

type SellerOnboardingProps = {
  initialProfile?: SellerProfile;
  onComplete: (profile: SellerProfile) => void;
  onBack: () => void;
};

export function SellerOnboarding({ initialProfile, onComplete, onBack }: SellerOnboardingProps) {
  const [kind, setKind] = useState<SellerKind>(initialProfile?.kind ?? "service");
  const [serviceTitle, setServiceTitle] = useState(
    initialProfile?.kind === "service" ? initialProfile.title : "",
  );
  const [serviceCategory, setServiceCategory] = useState(
    initialProfile?.kind === "service"
      ? initialProfile.category
      : (serviceCategories[0] ?? "Other services"),
  );
  const [serviceDescription, setServiceDescription] = useState(
    initialProfile?.kind === "service" ? initialProfile.description : "",
  );
  const [startingPrice, setStartingPrice] = useState(
    initialProfile?.kind === "service" ? String(initialProfile.startingPrice) : "",
  );
  const [portfolioUrl, setPortfolioUrl] = useState(
    initialProfile?.kind === "service" ? initialProfile.portfolioUrl : "",
  );
  const [shopName, setShopName] = useState(
    initialProfile?.kind === "items" ? initialProfile.shopName : "",
  );
  const [itemCategory, setItemCategory] = useState(
    initialProfile?.kind === "items" ? initialProfile.category : (productCategories[0] ?? "Other"),
  );
  const [itemDescription, setItemDescription] = useState(
    initialProfile?.kind === "items" ? initialProfile.description : "",
  );
  const [pickupPoint, setPickupPoint] = useState(
    initialProfile?.kind === "items" ? initialProfile.pickupPoint : "",
  );
  const [feedback, setFeedback] = useState("");

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setFeedback("");

    if (kind === "service") {
      const price = Number(startingPrice);
      if (serviceTitle.trim().length < 3 || serviceDescription.trim().length < 30 || price <= 0) {
        setFeedback("Add a clear service title, a short introduction, and a starting rate.");
        return;
      }

      if (portfolioUrl.trim()) {
        try {
          const parsedUrl = new URL(portfolioUrl);
          if (parsedUrl.protocol !== "https:" && parsedUrl.protocol !== "http:") throw new Error();
        } catch {
          setFeedback("Enter a complete portfolio link, including https://, or leave it blank.");
          return;
        }
      }

      onComplete({
        kind,
        title: serviceTitle.trim(),
        category: serviceCategory,
        description: serviceDescription.trim(),
        startingPrice: price,
        portfolioUrl: portfolioUrl.trim(),
      });
      return;
    }

    if (shopName.trim().length < 2 || itemDescription.trim().length < 25 || !pickupPoint.trim()) {
      setFeedback("Add a shop name, tell students what you sell, and set a campus pickup area.");
      return;
    }

    onComplete({
      kind,
      shopName: shopName.trim(),
      category: itemCategory,
      description: itemDescription.trim(),
      pickupPoint: pickupPoint.trim(),
    });
  };

  return (
    <section className="seller-onboarding">
      <header className="seller-onboarding__heading">
        <button type="button" className="seller-back" onClick={onBack}>
          <ArrowLeft size={15} aria-hidden="true" /> Back
        </button>
        <span className="seller-step-count">
          SELLER SETUP <strong>02 / 02</strong>
        </span>
        <h2>Set up your seller profile</h2>
        <p>Give Great Ife students a clear first look at what you offer.</p>
      </header>

      <div className="seller-kind-picker" role="group" aria-label="What do you plan to sell?">
        <button
          type="button"
          aria-pressed={kind === "service"}
          className={kind === "service" ? "is-active" : ""}
          onClick={() => {
            setKind("service");
            setFeedback("");
          }}
        >
          <BriefcaseBusiness size={17} aria-hidden="true" />
          <span>
            <strong>Services</strong>
            <small>Skills, expertise and creative work</small>
          </span>
          {kind === "service" && <Check size={15} aria-hidden="true" />}
        </button>
        <button
          type="button"
          aria-pressed={kind === "items"}
          className={kind === "items" ? "is-active" : ""}
          onClick={() => {
            setKind("items");
            setFeedback("");
          }}
        >
          <Store size={17} aria-hidden="true" />
          <span>
            <strong>Items</strong>
            <small>Physical products for campus life</small>
          </span>
          {kind === "items" && <Check size={15} aria-hidden="true" />}
        </button>
      </div>

      <form className="seller-setup-form" onSubmit={handleSubmit} noValidate>
        {kind === "service" ? (
          <>
            <label className="auth-field">
              <span>Portfolio headline</span>
              <input
                value={serviceTitle}
                onChange={(event) => setServiceTitle(event.target.value)}
                placeholder="e.g. Brand identity for growing businesses"
              />
            </label>
            <label className="auth-field">
              <span>Service category</span>
              <select
                value={serviceCategory}
                onChange={(event) => setServiceCategory(event.target.value)}
              >
                {serviceCategories.map((category) => (
                  <option key={category}>{category}</option>
                ))}
              </select>
            </label>
            <label className="auth-field">
              <span>About your service</span>
              <textarea
                value={serviceDescription}
                onChange={(event) => setServiceDescription(event.target.value)}
                placeholder="Describe your experience, what you deliver, and the kind of projects you enjoy."
                rows={4}
              />
              <small>Tell potential clients what working with you is like.</small>
            </label>
            <div className="seller-setup-form__row">
              <label className="auth-field">
                <span>Starting rate (₦)</span>
                <input
                  type="number"
                  min="1"
                  inputMode="numeric"
                  value={startingPrice}
                  onChange={(event) => setStartingPrice(event.target.value)}
                  placeholder="e.g. 12000"
                />
              </label>
              <label className="auth-field">
                <span>
                  Portfolio link <small>Optional</small>
                </span>
                <input
                  type="url"
                  inputMode="url"
                  value={portfolioUrl}
                  onChange={(event) => setPortfolioUrl(event.target.value)}
                  placeholder="https://..."
                />
              </label>
            </div>
          </>
        ) : (
          <>
            <label className="auth-field">
              <span>Shop name</span>
              <input
                value={shopName}
                onChange={(event) => setShopName(event.target.value)}
                placeholder="e.g. Ada's Campus Finds"
              />
            </label>
            <label className="auth-field">
              <span>What kind of items?</span>
              <select
                value={itemCategory}
                onChange={(event) => setItemCategory(event.target.value)}
              >
                {productCategories.map((category) => (
                  <option key={category}>{category}</option>
                ))}
              </select>
            </label>
            <label className="auth-field">
              <span>About your shop and items</span>
              <textarea
                value={itemDescription}
                onChange={(event) => setItemDescription(event.target.value)}
                placeholder="What do you sell? Share quality, condition, sourcing, or anything buyers should know."
                rows={4}
              />
              <small>Set clear expectations before a buyer reaches out.</small>
            </label>
            <label className="auth-field">
              <span>Preferred campus pickup area</span>
              <input
                value={pickupPoint}
                onChange={(event) => setPickupPoint(event.target.value)}
                placeholder="e.g. OAU Main Gate, daytime meetups"
              />
            </label>
          </>
        )}

        {feedback && (
          <p className="auth-feedback" role="alert">
            {feedback}
          </p>
        )}
        <p className="seller-setup-note">
          You can update these details later. Listings, bookings, and payments are still demo-only.
        </p>
        <Button className="auth-submit" type="submit" size="lg">
          Complete seller profile <ArrowRight size={17} aria-hidden="true" />
        </Button>
      </form>
    </section>
  );
}
