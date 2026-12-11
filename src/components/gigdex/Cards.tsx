import { useState } from "react";
import { Link } from "@tanstack/react-router";
import { BadgeCheck, Heart, MapPin, Star } from "lucide-react";
import { Button } from "@/components/ui/button";
import { ServiceContactActions } from "@/components/gigdex/ServiceContactActions";
import { formatNaira, type Product, type Service } from "@/lib/gigdex-data";

const conditionClass = (condition: Product["condition"]) =>
  `condition-pill condition-${condition.toLowerCase().replaceAll(" ", "-")}`;

export function ProductCard({ product }: { product: Product }) {
  const [saved, setSaved] = useState(false);

  return (
    <article className="product-card">
      <div className="product-card__media">
        <Link
          to="/marketplace/$id"
          params={{ id: product.id }}
          aria-label={`View ${product.title}`}
        >
          <img src={product.image} alt={product.title} loading="lazy" />
        </Link>
        <span className={conditionClass(product.condition)}>{product.condition}</span>
        <Button
          variant="ghost"
          size="icon"
          className={`favorite-button${saved ? " is-saved" : ""}`}
          aria-label={saved ? "Remove from saved items" : "Save listing"}
          aria-pressed={saved}
          onClick={() => setSaved((value) => !value)}
        >
          <Heart size={16} fill={saved ? "currentColor" : "none"} aria-hidden="true" />
        </Button>
      </div>
      <div className="product-card__body">
        <Link to="/marketplace/$id" params={{ id: product.id }} className="product-card__title">
          {product.title}
        </Link>
        <div className="product-card__price">{formatNaira(product.price)}</div>
        <div className="product-card__meta">
          <span>{product.category}</span>
          <span>
            <MapPin size={11} aria-hidden="true" /> {product.location}
          </span>
        </div>
        <div className="seller-line">
          <img src={product.avatar} alt="" loading="lazy" />
          <span>
            <strong>{product.seller}</strong>
            <small>{product.department}</small>
          </span>
          {product.verified && (
            <BadgeCheck className="seller-verified" size={15} aria-label="Demo verified seller" />
          )}
        </div>
      </div>
    </article>
  );
}

export function ServiceCard({ service }: { service: Service }) {
  return (
    <article className="service-card">
      <div className="service-card__media">
        <Link
          to="/profile/$id"
          params={{ id: service.providerId }}
          className="service-card__provider"
        >
          <img src={service.avatar} alt="" className="provider-avatar" loading="lazy" />
          <span>
            <span className="seller-line__name">
              <strong>{service.provider}</strong>
              {service.verified && (
                <BadgeCheck
                  size={13}
                  className="seller-verified"
                  aria-label="Demo verified provider"
                />
              )}
            </span>
            <span className="service-card__category">{service.category}</span>
          </span>
        </Link>
      </div>
      <div className="service-card__body">
        <Link to="/services/$id" params={{ id: service.id }} className="service-card__title">
          {service.title}
        </Link>
        <div className="service-card__rating">
          <Star size={13} fill="currentColor" aria-hidden="true" /> {service.rating.toFixed(1)}{" "}
          <span>({service.reviews} reviews)</span>
        </div>
        <div className="service-card__price-row">
          <span className="service-card__price">From {formatNaira(service.price)}</span>
          <span className="service-card__jobs">{service.jobs} jobs</span>
        </div>
        <div className="service-card__jobs">{service.delivery}</div>
        <ServiceContactActions
          compact
          serviceId={service.id}
          serviceTitle={service.title}
          providerId={service.providerId}
          providerName={service.provider}
        />
      </div>
    </article>
  );
}
