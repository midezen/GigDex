import { createFileRoute } from "@tanstack/react-router";
import { useState, type FormEvent } from "react";
import { Link } from "@tanstack/react-router";
import { ArrowUpRight, MessageCircle, Send } from "lucide-react";
import { Button } from "@/components/ui/button";
import { SiteShell } from "@/components/gigdex/Shell";
import { replyToServiceContact, type ServiceContact } from "@/lib/marketplace-slice";
import { pageHead } from "@/lib/gigdex-data";
import { useAppDispatch, useAppSelector } from "@/lib/store";

function MessagesPage() {
  const account = useAppSelector((state) => state.auth.account);
  const contacts = useAppSelector((state) => state.marketplace.contacts);
  const conversations = contacts.filter(
    (contact) => contact.requesterId === account?.id || contact.providerId === account?.id,
  );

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
          <div className="conversation-stack">
            {conversations.map((contact) => (
              <ConversationCard
                key={contact.id}
                contact={contact}
                accountId={account.id}
                accountName={account.fullName}
              />
            ))}
          </div>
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
        <span className={`conversation-kind is-${contact.kind}`}>
          {contact.kind === "hire" ? "Hire request" : "Message"}
        </span>
      </header>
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
