import { Link } from "react-router-dom";
import { ArrowRight, BriefcaseBusiness, Search, ShoppingBag, Sparkles, Wand2 } from "lucide-react";
import { SiteShell } from "@/components/gigdex/Shell";
import { Button } from "@/components/ui/button";

const upcomingFeatures = [
  {
    icon: Search,
    title: "Smart listing discovery",
    description:
      "Describe what you need in plain language and get matched with real student services and campus finds.",
  },
  {
    icon: Wand2,
    title: "Instant project briefs",
    description:
      "Turn a rough idea into a clear job post with realistic campus budget suggestions and scope.",
  },
  {
    icon: Sparkles,
    title: "Verified recommendations",
    description:
      "Every suggestion is grounded strictly in live GigDex listings and active Great Ife sellers.",
  },
];

export default function AIAssistant() {
  return (
    <SiteShell>
      <main className="page-width ai-coming-page">
        <section className="ai-coming-card">
          <span className="ai-coming-badge">
            <Sparkles size={14} aria-hidden="true" /> AI FEATURE COMING SOON
          </span>
          <h1>Meet your upcoming GigDex AI Assistant.</h1>
          <p className="ai-coming-copy">
            We&apos;re building an intelligent campus discovery assistant to help you find trusted
            student services, compare marketplace items, and draft clear project briefs faster.
          </p>

          <div className="ai-coming-features">
            {upcomingFeatures.map((feature) => {
              const Icon = feature.icon;
              return (
                <article key={feature.title} className="ai-coming-feature">
                  <span className="ai-coming-feature__icon">
                    <Icon size={18} aria-hidden="true" />
                  </span>
                  <h2>{feature.title}</h2>
                  <p>{feature.description}</p>
                </article>
              );
            })}
          </div>

          <div className="ai-coming-actions">
            <Button asChild size="lg">
              <Link to="/marketplace">
                <ShoppingBag aria-hidden="true" /> Browse marketplace
              </Link>
            </Button>
            <Button asChild variant="outline" size="lg">
              <Link to="/services">
                Explore services <ArrowRight aria-hidden="true" />
              </Link>
            </Button>
            <Button asChild variant="outline" size="lg">
              <Link to="/jobs">
                <BriefcaseBusiness aria-hidden="true" /> View open jobs
              </Link>
            </Button>
          </div>
        </section>
      </main>
    </SiteShell>
  );
}
