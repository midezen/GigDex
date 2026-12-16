import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowRight, BadgeCheck, ShieldCheck, Sparkles, Star } from "lucide-react";
import { Button } from "@/components/ui/button";
import { ProductCard, ServiceCard } from "@/components/gigdex/Cards";
import { SiteShell } from "@/components/gigdex/Shell";
import { UserAvatar } from "@/components/gigdex/UserAvatar";
import { formatNaira, media, products as demoProducts } from "@/lib/gigdex-data";
import { useAppSelector } from "@/lib/store";
import { listProducts, getProduct } from "@/data/apiCalls/products";
import { listServices, getService } from "@/data/apiCalls/services";
import type { Product, Service } from "@/lib/gigdex-data";

function normalizeProduct(item: Record<string, any>): Product {
  return {
    id: item._id ?? item.id,
    title: item.title,
    price: item.price,
    category: item.category,
    condition: item.condition,
    sellerId: item.owner?._id ?? item.owner?.id ?? "",
    seller: item.owner?.fullName ?? "Student seller",
    avatar: item.owner?.avatar?.url ?? "",
    department: item.owner?.department ?? "",
    location: item.location,
    rating: 0,
    posted: "",
    image: item.image?.url ?? "",
    description: item.description,
    verified: false,
  };
}

function normalizeService(item: Record<string, any>): Service {
  return {
    id: item._id ?? item.id,
    title: item.title,
    category: item.category,
    price: item.price,
    providerId: item.owner?._id ?? item.owner?.id ?? "",
    provider: item.owner?.fullName ?? "Student provider",
    avatar: item.owner?.avatar?.url ?? "",
    department: item.owner?.department ?? "",
    rating: 0,
    reviews: 0,
    jobs: 0,
    delivery: item.delivery ?? "To be agreed",
    description: item.description,
    image: item.image?.url ?? "",
    verified: false,
  };
}

export function HomePage() {
  // const [query, setQuery] = useState("");
  // const [searched, setSearched] = useState(false);
  const [products, setProducts] = useState<Product[]>([]);
  const [services, setServices] = useState<Service[]>([]);

  useEffect(() => {
    void Promise.all([listProducts({ limit: 4 }), listServices({ limit: 4 })])
      .then(([productResponse, serviceResponse]) => {
        const apiProducts = productResponse.data.products.map(normalizeProduct);
        setProducts(apiProducts.length > 0 ? apiProducts : demoProducts.slice(0, 4));
        setServices(serviceResponse.data.services.map(normalizeService));
      })
      .catch(() => {
        setProducts(demoProducts.slice(0, 4));
        setServices([]);
      });
  }, []);

  // const results = [...products, ...services].filter((listing) =>
  //   `${listing.title} ${listing.category} ${"seller" in listing ? listing.seller : listing.provider}`
  //     .toLowerCase()
  //     .includes(query.trim().toLowerCase()),
  // );

  return (
    <SiteShell>
      <section className="home-hero">
        <img
          src={media.campus}
          alt="Students sharing ideas around a laptop"
          className="home-hero__image"
        />
        <div className="home-hero__content">
          <span className="eyebrow hero-eyebrow">
            <Sparkles size={14} aria-hidden="true" /> Built for the Great Ife community
          </span>
          <h1>Your Skills. Your Finds. Your Marketplace.</h1>
          <p className="home-hero__copy">
            Discover talented students, find great deals, and turn your skills into income — all
            within the Great Ife community.
          </p>
          <div className="hero-actions">
            <Button asChild size="lg">
              <Link to="/marketplace">
                Explore marketplace <ArrowRight aria-hidden="true" />
              </Link>
            </Button>
            <Button asChild variant="outline" size="lg">
              <Link to="/register">Start selling</Link>
            </Button>
          </div>
          {/* AI search bar (commented out until AI feature is ready)
          <form
            className="hero-search"
            onSubmit={(event) => {
              event.preventDefault();
              setSearched(true);
            }}
          >
            <Sparkles className="hero-search__icon" size={17} aria-hidden="true" />
            <input
              value={query}
              onChange={(event) => {
                setQuery(event.target.value);
                setSearched(false);
              }}
              aria-label="Search demo listings"
              placeholder="Describe what you're looking for..."
            />
            <Button type="submit" size="sm">
              Search
            </Button>
          </form>
          {searched && (
            <div className="search-results" role="status">
              {query.trim() && results.length > 0 ? (
                results.slice(0, 3).map((listing) => (
                  <Link
                    key={listing.id}
                    to={
                      "seller" in listing ? `/marketplace/${listing.id}` : `/services/${listing.id}`
                    }
                  >
                    <span>{listing.title}</span>
                    <strong>{formatNaira(listing.price)}</strong>
                  </Link>
                ))
              ) : (
                <span>
                  {query.trim()
                    ? "No matching sample listings. Try a broader search."
                    : "Enter a product or service to search sample listings."}
                </span>
              )}
            </div>
          )}
          */}
          <div className="hero-meta">
            <span>
              <ShieldCheck size={15} aria-hidden="true" /> Student-first community
            </span>
            <span>
              <BadgeCheck size={15} aria-hidden="true" /> Trust built into every profile
            </span>
            <span>
              <Star size={15} aria-hidden="true" /> One account, every side hustle
            </span>
          </div>
        </div>
      </section>

      <section className="page-width page-section">
        <div className="section-heading">
          <div>
            <h2>Find your next opportunity</h2>
            <p>Browse what Great Ife students are offering and looking for.</p>
          </div>
          <Link className="text-link" to="/services">
            Explore services <ArrowRight size={15} aria-hidden="true" />
          </Link>
        </div>
        <div className="category-grid">
          {[
            ["Design & creative", "Graphics, UI/UX and branding", "/services"],
            ["Tech & development", "Websites, code and support", "/services"],
            ["Electronics", "Find campus-ready essentials", "/marketplace"],
            ["Books & materials", "Useful finds for your studies", "/marketplace"],
          ].map(([title, detail, to]) => (
            <Link key={title} to={to} className="category-tile">
              <span className="category-icon">
                <Sparkles size={18} aria-hidden="true" />
              </span>
              <span>
                <strong>{title}</strong>
                <small>{detail}</small>
              </span>
            </Link>
          ))}
        </div>
      </section>

      <section className="page-width page-section">
        <div className="section-heading">
          <div>
            <h2>Services students recommend</h2>
            <p>Discover current student providers and their offers.</p>
          </div>
          <Link className="text-link" to="/services">
            Browse services <ArrowRight size={15} aria-hidden="true" />
          </Link>
        </div>
        <div className="listing-grid">
          {services.slice(0, 4).map((service) => (
            <ServiceCard key={service.id} service={service} />
          ))}
        </div>
      </section>

      <section className="page-width page-section">
        <div className="section-heading">
          <div>
            <h2>Good finds, close to campus</h2>
            <p>Pre-loved and new items shared by the student community.</p>
          </div>
          <Link className="text-link" to="/marketplace">
            Open marketplace <ArrowRight size={15} aria-hidden="true" />
          </Link>
        </div>
        <div className="listing-grid">
          {products.slice(0, 4).map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      </section>

      <section className="trust-band">
        <div className="page-width trust-band__inner">
          <div>
            <h2>Good deals start with trust.</h2>
            <p>
              GigDex is designed to make it easier to meet, transact, and build a reputation within
              the OAU community.
            </p>
          </div>
          <div className="trust-points">
            <div className="trust-point">
              <ShieldCheck size={17} aria-hidden="true" />
              <span>Clear verification steps — not just an email address</span>
            </div>
            <div className="trust-point">
              <BadgeCheck size={17} aria-hidden="true" />
              <span>Ratings and order history help build confidence</span>
            </div>
            <div className="trust-point">
              <Sparkles size={17} aria-hidden="true" />
              <span>Suggested public, well-lit exchange guidance</span>
            </div>
          </div>
        </div>
      </section>
      <section className="page-width page-section">
        <div className="section-heading">
          <div>
            <h2>One community. Many ways to grow.</h2>
            <p>Start with a service, find a product, or create a listing when you are ready.</p>
          </div>
          <Button asChild>
            <Link to="/how-it-works">
              See how GigDex works <ArrowRight aria-hidden="true" />
            </Link>
          </Button>
        </div>
        <div className="how-grid">
          {[
            [
              "01",
              "Discover",
              "Search student services and listings for something that fits your needs.",
            ],
            [
              "02",
              "Agree clearly",
              "Confirm the scope, price, deadline, and exchange details before proceeding.",
            ],
            [
              "03",
              "Build your reputation",
              "Keep a clear history and ask for reviews after completed transactions.",
            ],
          ].map(([number, title, copy]) => (
            <article key={number} className="how-step">
              <span className="how-step__num">{number}</span>
              <h3>{title}</h3>
              <p>{copy}</p>
            </article>
          ))}
        </div>
      </section>
    </SiteShell>
  );
}

export function BrowsePage({ kind }: { kind: "product" | "service" }) {
  const account = useAppSelector((state) => state.auth.account);
  const [query, setQuery] = useState("");
  const [products, setProducts] = useState<Product[]>([]);
  const [services, setServices] = useState<Service[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLoading(true);
    const request =
      kind === "product"
        ? listProducts({ search: query || undefined, limit: 50 })
        : listServices({ search: query || undefined, limit: 50 });

    void request
      .then((response) => {
        if (kind === "product") {
          const apiProducts = response.data.products.map(normalizeProduct);
          setProducts(apiProducts.length > 0 ? apiProducts : demoProducts);
        } else {
          const allServices = response.data.services.map(normalizeService);
          setServices(
            account?.id
              ? allServices.filter((item: Service) => item.providerId !== account.id)
              : allServices,
          );
        }
      })
      .catch(() => {
        if (kind === "product") setProducts(demoProducts);
        else setServices([]);
      })
      .finally(() => setLoading(false));
  }, [kind, query, account?.id]);
  const title = kind === "product" ? "The student marketplace" : "Services by Great Ife students";
  const subtitle =
    kind === "product"
      ? "Find useful items from students around campus, from electronics to hostel essentials."
      : "Discover skilled students for creative, academic, and professional work.";

  return (
    <SiteShell>
      <div className="page-width">
        <header className="page-intro">
          <span className="eyebrow">
            {kind === "product" ? "GigDex Market" : "GigDex Services"}
          </span>
          <h1>{title}</h1>
          <p>{subtitle}</p>
        </header>
        <div className="browse-toolbar">
          <input
            className="field-control"
            aria-label="Search listings"
            placeholder={`Search ${kind === "product" ? "products" : "services"}`}
            value={query}
            onChange={(event) => setQuery(event.target.value)}
          />
          <select className="filter-select" aria-label="Sort listings">
            <option>Most relevant</option>
            <option>Price: low to high</option>
            <option>Top rated</option>
          </select>
          <select className="filter-select" aria-label="Filter by price">
            <option>Any price</option>
            <option>Under ₦10,000</option>
            <option>Under ₦50,000</option>
          </select>
          {kind === "product" && (
            <select className="filter-select" aria-label="Filter by condition">
              <option>Any condition</option>
              <option>New</option>
              <option>Like New</option>
              <option>Good</option>
              <option>Fair</option>
            </select>
          )}
        </div>
        <div className="category-filters">
          <button className="category-filter is-active">All categories</button>
          <button className="category-filter">
            {kind === "product" ? "Electronics" : "Design"}
          </button>
          <button className="category-filter">
            {kind === "product" ? "Books & materials" : "Tutoring"}
          </button>
          <button className="category-filter">
            {kind === "product" ? "Fashion" : "Photography"}
          </button>
        </div>
        <p className="results-caption">
          {loading
            ? "Loading listings..."
            : `${kind === "product" ? products.length : services.length} listings`}
        </p>
        <div className="listing-grid">
          {kind === "product"
            ? products
                .filter((item) =>
                  `${item.title} ${item.category}`.toLowerCase().includes(query.toLowerCase()),
                )
                .map((item) => <ProductCard key={item.id} product={item} />)
            : services
                .filter((item) =>
                  `${item.title} ${item.category}`.toLowerCase().includes(query.toLowerCase()),
                )
                .map((item) => <ServiceCard key={item.id} service={item} />)}
        </div>
      </div>
    </SiteShell>
  );
}

export function ListingDetailPage({ kind, id }: { kind: "product" | "service"; id: string }) {
  const [checkoutOpen, setCheckoutOpen] = useState(false);
  const [product, setProduct] = useState<Product | null>(null);
  const [service, setService] = useState<Service | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (kind === "product") {
      const demoMatch = demoProducts.find((item) => item.id === id);
      if (demoMatch) {
        setProduct(demoMatch);
        setLoading(false);
        return;
      }
    }
    setLoading(true);
    const request = kind === "product" ? getProduct(id) : getService(id);
    void request
      .then((response) => {
        if (kind === "product") setProduct(normalizeProduct(response.data.product));
        else setService(normalizeService(response.data.service));
      })
      .catch(() => {
        if (kind === "product") {
          setProduct(demoProducts.find((item) => item.id === id) ?? null);
        } else {
          setService(null);
        }
      })
      .finally(() => setLoading(false));
  }, [kind, id]);

  const listing = kind === "product" ? product : service;
  if (loading)
    return (
      <SiteShell>
        <div className="page-width page-section">Loading listing...</div>
      </SiteShell>
    );
  if (!listing)
    return (
      <SiteShell>
        <div className="page-width page-section">
          <h1>Listing not found</h1>
        </div>
      </SiteShell>
    );
  const seller = kind === "product" ? product?.seller : service?.provider;
  const avatar = kind === "product" ? product?.avatar : service?.avatar;
  const price = listing.price;

  return (
    <SiteShell>
      <div className="page-width">
        <header className="page-intro">
          <span className="eyebrow">
            {kind === "product" ? "Marketplace listing" : "Service details"}
          </span>
          <h1>{listing.title}</h1>
          <p>Live listing · Contact the seller before arranging an exchange.</p>
        </header>
        <div className="detail-grid">
          <div>
            <img
              className="detail-image"
              src={kind === "product" ? product?.image : service?.image}
              alt={listing.title}
            />
            <div className="detail-meta">
              <span>{kind === "product" ? product?.category : service?.category}</span>
              <span>{kind === "product" ? product?.location : service?.delivery}</span>
            </div>
            <p className="detail-description">{listing.description}</p>
            <div className="detail-copy-block">
              <h2>Before you agree</h2>
              <p>
                Confirm the price, scope, timing, and any collection or delivery details directly
                before moving forward.
              </p>
            </div>
          </div>
          <aside className="detail-side">
            <span className="eyebrow">
              {kind === "product" ? product?.condition : "Student service"}
            </span>
            <div className="detail-price">
              {kind === "service" ? "From " : ""}
              {formatNaira(price)}
            </div>
            <div className="seller-line">
              <UserAvatar src={avatar} name={seller} />
              <span>
                <strong>{seller}</strong>
                <small>{kind === "product" ? product?.department : service?.department}</small>
              </span>
              <BadgeCheck className="seller-verified" size={16} aria-label="Demo verification" />
            </div>
            <div className="detail-action-stack">
              <Button onClick={() => setCheckoutOpen((open) => !open)}>
                {kind === "product" ? "Buy now" : "Book service"}
              </Button>
              <Button variant="outline" onClick={() => setCheckoutOpen((open) => !open)}>
                Contact {kind === "product" ? "seller" : "provider"}
              </Button>
            </div>
            <div className="demo-note">
              Messaging and hire requests are sent through GigDex. Payments are not initiated here.
            </div>
            {checkoutOpen && (
              <div className="checkout-preview">
                <h3>Order preview</h3>
                <p>Item: {listing.title}</p>
                <p>Amount: {formatNaira(price)}</p>
                <p>
                  Payment status: <strong>Not initiated</strong>
                </p>
                <Button variant="outline" size="sm" onClick={() => setCheckoutOpen(false)}>
                  Close preview
                </Button>
              </div>
            )}
          </aside>
        </div>
      </div>
    </SiteShell>
  );
}

export function BasicPage({ title, description }: { title: string; description: string }) {
  return (
    <SiteShell>
      <section className="page-width page-section">
        <span className="eyebrow">GigDex · Demo preview</span>
        <h1 className="font-display">{title}</h1>
        <p className="detail-description">{description}</p>
        <div className="detail-copy-block">
          <h2>Live marketplace status</h2>
          <p>
            Marketplace accounts and listings are connected to the GigDex API. Payments and AI
            discovery may use separate integrations.
          </p>
        </div>
        <div className="hero-actions">
          <Button asChild>
            <Link to="/marketplace">Browse marketplace</Link>
          </Button>
          <Button asChild variant="outline">
            <Link to="/services">Explore services</Link>
          </Button>
        </div>
      </section>
    </SiteShell>
  );
}
