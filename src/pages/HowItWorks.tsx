import { Link } from "react-router-dom";
import {
  ArrowRight,
  BadgeCheck,
  BriefcaseBusiness,
  CheckCircle2,
  CreditCard,
  MessageCircle,
  ShieldCheck,
  ShoppingBag,
  Sparkles,
  Store,
} from "lucide-react";
import { SiteShell } from "@/components/gigdex/Shell";
import { Button } from "@/components/ui/button";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";

const buyerSteps = [
  {
    step: "01",
    icon: BriefcaseBusiness,
    title: "Post a project or browse listings",
    body: "Share your project scope and budget on the Job Board, or explore student-run services and marketplace items across OAU.",
  },
  {
    step: "02",
    icon: MessageCircle,
    title: "Review proposals & start a chat",
    body: "Compare pitches, timelines, and rates from verified OAU students. Click Hire & start chat to open a direct conversation.",
  },
  {
    step: "03",
    icon: CreditCard,
    title: "Pay securely via Novac",
    body: "When terms are clear, pay with Novac directly from your hiring conversation. Your payment is held as Pending Payment while work is underway.",
  },
  {
    step: "04",
    icon: CheckCircle2,
    title: "Confirm completion",
    body: "Once the work is delivered, both you and the seller mark the job as done—releasing the funds to the seller's Total Received balance.",
  },
];

const sellerSteps = [
  {
    step: "01",
    icon: Store,
    title: "Set up your student profile",
    body: "Switch to Seller mode on your profile, showcase your service or campus shop, and upload portfolio work to build trust.",
  },
  {
    step: "02",
    icon: Sparkles,
    title: "Send tailored proposals",
    body: "Pitch on open buyer projects with your rate and delivery timeline. Each proposal opens a direct thread with the buyer.",
  },
  {
    step: "03",
    icon: ShieldCheck,
    title: "Deliver with payment protection",
    body: "Wait until the buyer completes Novac payment (job status turns In Progress) so your earnings are secured in Pending Payment.",
  },
  {
    step: "04",
    icon: BadgeCheck,
    title: "Mark done & grow your earnings",
    body: "Mark the job complete when delivered. Once the buyer confirms, the payout moves from Pending Payment to your Total Received.",
  },
];

const faqs = [
  {
    q: "Who can join and use GigDex?",
    a: "GigDex is built specifically for the Obafemi Awolowo University (Great Ife) community. Accounts require a valid OAU student email address so buyers and sellers know they are dealing with fellow students.",
  },
  {
    q: "How do job proposals and hiring work?",
    a: "Buyers post a project with a budget on the Jobs page. Service sellers submit proposals with their proposed fee, timeline, and pitch. When a buyer clicks Hire & start chat, a hiring conversation opens so both sides can align before payment.",
  },
  {
    q: "When should work begin on a hired job?",
    a: "Sellers should wait until the buyer pays via Novac inside the hiring conversation. Once Novac verifies the transaction, the job status automatically updates to In Progress and the amount appears in the seller's Pending Payment.",
  },
  {
    q: "What is the difference between Pending Payment and Total Received?",
    a: "Pending Payment shows funds from paid jobs that are still in progress. Once both the buyer and the seller mark the job as done, the funds for that job move into the seller's Total Received.",
  },
  {
    q: "Can I switch between Buyer and Seller modes?",
    a: "Yes. From your Profile page, you can switch between Buyer and Seller modes at any time using the same student account.",
  },
  {
    q: "Are Novac payments supported for marketplace products yet?",
    a: "Novac checkout is currently live for hired job proposals. Marketplace product listings currently support browsing and order previews while direct product checkout is being prepared.",
  },
];

export default function HowItWorks() {
  return (
    <SiteShell>
      <main className="page-width how-page">
        <header className="how-hero">
          <span className="eyebrow">
            <ShieldCheck size={14} aria-hidden="true" /> HOW GIGDEX WORKS
          </span>
          <h1>Built for clear agreements and safe campus trade.</h1>
          <p>
            From posting a project or listing an item to paying through Novac and confirming
            delivery, every step on GigDex is designed to keep OAU students protected.
          </p>
          <div className="hero-actions">
            <Button asChild size="lg">
              <Link to="/jobs">
                Explore open jobs <ArrowRight aria-hidden="true" />
              </Link>
            </Button>
            <Button asChild variant="outline" size="lg">
              <Link to="/marketplace">
                <ShoppingBag aria-hidden="true" /> Browse marketplace
              </Link>
            </Button>
          </div>
        </header>

        <section className="how-track" aria-labelledby="buyer-flow-heading">
          <div className="how-track__head">
            <span className="eyebrow">FOR BUYERS</span>
            <h2 id="buyer-flow-heading">Hire with confidence in four steps</h2>
          </div>
          <div className="how-grid">
            {buyerSteps.map((item) => {
              const Icon = item.icon;
              return (
                <article key={item.step} className="how-card">
                  <div className="how-card__top">
                    <span className="how-card__icon">
                      <Icon size={18} aria-hidden="true" />
                    </span>
                    <span className="how-card__step">{item.step}</span>
                  </div>
                  <h3>{item.title}</h3>
                  <p>{item.body}</p>
                </article>
              );
            })}
          </div>
        </section>

        <section className="how-track" aria-labelledby="seller-flow-heading">
          <div className="how-track__head">
            <span className="eyebrow">FOR SELLERS</span>
            <h2 id="seller-flow-heading">Turn your skills into verified earnings</h2>
          </div>
          <div className="how-grid">
            {sellerSteps.map((item) => {
              const Icon = item.icon;
              return (
                <article key={item.step} className="how-card">
                  <div className="how-card__top">
                    <span className="how-card__icon is-seller">
                      <Icon size={18} aria-hidden="true" />
                    </span>
                    <span className="how-card__step">{item.step}</span>
                  </div>
                  <h3>{item.title}</h3>
                  <p>{item.body}</p>
                </article>
              );
            })}
          </div>
        </section>

        <section className="how-faq" aria-labelledby="faq-heading">
          <div className="how-faq__intro">
            <span className="eyebrow">FREQUENTLY ASKED QUESTIONS</span>
            <h2 id="faq-heading">Everything you need to know</h2>
            <p>
              Clear answers on OAU verification, hiring conversations, Novac payments, and job
              completion.
            </p>
          </div>
          <div className="how-faq__panel">
            <Accordion type="single" collapsible className="w-full">
              {faqs.map((faq, index) => (
                <AccordionItem key={faq.q} value={`faq-${index}`}>
                  <AccordionTrigger className="how-faq__trigger">{faq.q}</AccordionTrigger>
                  <AccordionContent className="how-faq__answer">{faq.a}</AccordionContent>
                </AccordionItem>
              ))}
            </Accordion>
          </div>
        </section>
      </main>
    </SiteShell>
  );
}
