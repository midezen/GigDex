import { createFileRoute } from "@tanstack/react-router";
import { useState, type FormEvent } from "react";
import { Link } from "@tanstack/react-router";
import { ArrowUpRight, CreditCard, MessageCircle, Send } from "lucide-react";
import { Button } from "@/components/ui/button";
import { SiteShell } from "@/components/gigdex/Shell";
import { replyToServiceContact, type ServiceContact } from "@/lib/marketplace-slice";
import { pageHead } from "@/lib/gigdex-data";
import { useAppDispatch, useAppSelector } from "@/lib/store";

function MessagesPage() {
  const account = useAppSelector((state) => state.auth.account);
  const contacts = useAppSelector((state) => state.marketplace.contacts);
  const [filter, setFilter] = useState<"all" | "message" | "proposal" | "hire">("all");
  const conversations = contacts.filter(
    (contact) => contact.requesterId === account?.id || contact.providerId === account?.id,
  );
  const visibleConversations = conversations.filter(
    (contact) => filter === "all" || contact.kind === filter,
  );
  const filterOptions = [
    { value: "all" as const, label: "All", count: conversations.length },
    {
      value: "message" as const,
      label: "Messages",
      count: conversations.filter((contact) => contact.kind === "message").length,
    },
    {
      value: "proposal" as const,
      label: "Proposals",
      count: conversations.filter((contact) => contact.kind === "proposal").length,
    },
    {
      value: "hire" as const,
      label: "Hires",
      count: conversations.filter((contact) => contact.kind === "hire").length,
    },
  ];

  return (
    <SiteShell>
      <main className="page-width messages-page">
        <header className="messages-page__intro">
          <div>
            <span className="eyebrow">
              <MessageCircle size={14} aria-hidden="true" /> DIRECT CONVERSATIONS
            </span>
            <h1>Messages</h1>
            <p>Keep project details, next steps, and hiring requests in one place.</p>
          </div>
          <Button asChild variant="outline">
            <Link to="/services">
              Explore services <ArrowUpRight aria-hidden="true" />
            </Link>
          </Button>
        </header>
        {!account ? (
          <section className="messages-empty">
            <MessageCircle size={23} aria-hidden="true" />
            <h2>Sign in to see your conversations.</h2>
            <p>Messages and hire requests are saved to your student profile in this browser.</p>
            <Button asChild>
              <Link to="/login">Log in</Link>
            </Button>
          </section>
        ) : conversations.length ? (
          <>
            <div className="message-filters" role="group" aria-label="Filter conversations">
              {filterOptions.map((option) => (
                <button
                  key={option.value}
                  type="button"
                  aria-pressed={filter === option.value}
                  className={filter === option.value ? "is-active" : ""}
                  onClick={() => setFilter(option.value)}
                >
                  {option.label}
                  <span>{option.count}</span>
                </button>
              ))}
            </div>
            {visibleConversations.length ? (
              <div className="conversation-stack">
                {visibleConversations.map((contact) => (
                  <ConversationCard
                    key={contact.id}
                    contact={contact}
                    accountId={account.id}
                    accountName={account.fullName}
                  />
                ))}
              </div>
            ) : (
              <section className="messages-empty messages-empty--filtered">
                <MessageCircle size={23} aria-hidden="true" />
                <h2>No {filter === "message" ? "messages" : `${filter}s`} yet.</h2>
                <p>New conversations in this category will appear here.</p>
              </section>
            )}
          </>
        ) : (
          <section className="messages-empty">
            <MessageCircle size={23} aria-hidden="true" />
            <h2>Your conversations start with a good brief.</h2>
            <p>Message or hire a student service provider and the conversation will appear here.</p>
            <Button asChild>
              <Link to="/services">Browse services</Link>
            </Button>
          </section>
        )}
      </main>
    </SiteShell>
  );
}

function ConversationCard({
  contact,
  accountId,
  accountName,
}: {
  contact: ServiceContact;
  accountId: string;
  accountName: string;
}) {
  const dispatch = useAppDispatch();
  const [reply, setReply] = useState("");
  const [feedback, setFeedback] = useState("");
  const job = useAppSelector((state) =>
    contact.jobId ? state.marketplace.jobs.find((item) => item.id === contact.jobId) : undefined,
  );
  const incoming = contact.providerId === accountId && contact.requesterId !== accountId;
  const otherName = incoming ? contact.requesterName : contact.providerName;

  const handleReply = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (reply.trim().length < 3) {
      setFeedback("Write a short reply before sending.");
      return;
    }
    dispatch(
      replyToServiceContact({
        contactId: contact.id,
        reply: {
          id: `reply-${Date.now().toString(36)}`,
          senderId: accountId,
          senderName: accountName,
          message: reply.trim(),
          createdAt: new Date().toISOString(),
        },
      }),
    );
    setReply("");
    setFeedback("");
  };

  return (
    <article className="conversation-card">
      <header className="conversation-card__head">
        <div className="conversation-card__avatar">
          {otherName
            .split(/\s+/)
            .slice(0, 2)
            .map((part) => part[0])
            .join("")
            .toUpperCase()}
        </div>
        <div>
          <h2>{otherName}</h2>
          <p>{contact.serviceTitle}</p>
        </div>
        <div className="conversation-card__head-actions">
          <span className={`conversation-kind is-${contact.kind}`}>
            {contact.kind === "hire"
              ? "Hire request"
              : contact.kind === "proposal"
                ? "Proposal"
                : "Message"}
          </span>
          <Button
            type="button"
            variant="outline"
            size="sm"
            className="conversation-payment-button"
            disabled
            title="Novac payments are not connected yet"
          >
            <CreditCard aria-hidden="true" /> Make payment
          </Button>
        </div>
      </header>
      {contact.kind === "proposal" && (
        <div className="conversation-proposal-summary">
          <div>
            <span>PROPOSED AMOUNT</span>
            <strong>
              {contact.proposalAmount
                ? `₦${contact.proposalAmount.toLocaleString("en-NG")}`
                : "Not set"}
            </strong>
          </div>
          <div>
            <span>DELIVERY</span>
            <strong>{contact.proposalTimeline ?? "To be agreed"}</strong>
          </div>
          {job && (
            <Link to="/jobs">
              View job details <ArrowUpRight size={13} aria-hidden="true" />
            </Link>
          )}
        </div>
      )}
      <div className="conversation-card__thread">
        <div
          className={`conversation-message${contact.requesterId === accountId ? " is-own" : ""}`}
        >
          <strong>{contact.requesterName}</strong>
          <p>{contact.message}</p>
          <time>{new Date(contact.createdAt).toLocaleString()}</time>
        </div>
        {contact.replies?.map((message) => (
          <div
            key={message.id}
            className={`conversation-message${message.senderId === accountId ? " is-own" : ""}`}
          >
            <strong>{message.senderName}</strong>
            <p>{message.message}</p>
            <time>{new Date(message.createdAt).toLocaleString()}</time>
          </div>
        ))}
      </div>
      <form className="conversation-reply" onSubmit={handleReply}>
        <label className="sr-only" htmlFor={`reply-${contact.id}`}>
          Reply to {otherName}
        </label>
        <input
          id={`reply-${contact.id}`}
          value={reply}
          onChange={(event) => setReply(event.target.value)}
          placeholder={`Reply to ${otherName}...`}
        />
        <Button type="submit" size="icon" aria-label="Send reply">
          <Send aria-hidden="true" />
        </Button>
      </form>
      {feedback && (
        <p className="auth-feedback" role="alert">
          {feedback}
        </p>
      )}
    </article>
  );
}

export const Route = createFileRoute("/messages")({
  head: () =>
    pageHead("Messages | GigDex", "Preview where OAU marketplace conversations will appear."),
  component: MessagesPage,
});
