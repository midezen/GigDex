import { useEffect, useState, type FormEvent } from "react";
import { Link } from "react-router-dom";
import { ArrowUpRight, CheckCircle2, CreditCard, Loader2, MessageCircle, Send } from "lucide-react";
import { Button } from "@/components/ui/button";
import { SiteShell } from "@/components/gigdex/Shell";
import { useAppSelector } from "@/lib/store";
import { listConversations, sendMessage } from "@/data/apiCalls/conversations";
import { markJobDone } from "@/data/apiCalls/jobs";
import { createJobPaymentCheckout } from "@/data/apiCalls/payments";
import { showApiError } from "@/data/apiCalls/errors";
import { toast } from "sonner";

function MessagesPage() {
  const account = useAppSelector((state) => state.auth.account);
  const [conversations, setConversations] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState<"all" | "message" | "proposal" | "hire">("all");
  useEffect(() => {
    if (!account) {
      setLoading(false);
      return;
    }
    setLoading(true);
    void listConversations(filter === "all" ? undefined : filter)
      .then((response) => setConversations(response.data.conversations))
      .catch((error) => showApiError(error, "Could not load conversations."))
      .finally(() => setLoading(false));
  }, [account, filter]);

  const visibleConversations = conversations;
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
                    key={contact._id}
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
}: {
  contact: any;
  accountId: string;
  accountName: string;
}) {
  const [reply, setReply] = useState("");
  const [feedback, setFeedback] = useState("");
  const [conversation, setConversation] = useState(contact);
  const [replying, setReplying] = useState(false);
  const [paymentBusy, setPaymentBusy] = useState(false);
  const [completionBusy, setCompletionBusy] = useState(false);
  const other = conversation.participants?.find(
    (participant: any) => participant._id !== accountId,
  );
  const otherName = other?.fullName ?? "GigDex student";
  const title = conversation.service?.title ?? conversation.job?.title ?? "GigDex conversation";

  const job = conversation.job;
  const proposal = conversation.proposal;
  const payment = conversation.payment;
  const isBuyer = job && String(job.buyer?._id ?? job.buyer) === accountId;
  const isSeller = proposal && String(proposal.seller?._id ?? proposal.seller) === accountId;
  const isAcceptedProposal =
    proposal?.status === "accepted" &&
    job &&
    String(job.assignedProposal ?? "") === String(proposal._id ?? "");
  const isPaid = payment?.status === "successful";
  const canPayWithNovac = Boolean(
    isBuyer && isAcceptedProposal && !isPaid && ["open", "in-progress"].includes(job?.status),
  );
  const canMarkDone = Boolean(
    isPaid &&
      job?.status === "in-progress" &&
      ((isBuyer && !job?.buyerMarkedDone) || (isSeller && !job?.sellerMarkedDone)),
  );
  const waitingOnOther = Boolean(
    isPaid &&
      job?.status === "in-progress" &&
      ((isBuyer && job?.buyerMarkedDone) || (isSeller && job?.sellerMarkedDone)),
  );

  const handleReply = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (reply.trim().length < 3) {
      setFeedback("Write a short reply before sending.");
      return;
    }
    setReplying(true);
    try {
      const response = await sendMessage(conversation._id, reply.trim());
      setConversation(response.data.conversation);
      setReply("");
      setFeedback("");
    } catch (error) {
      setFeedback(showApiError(error, "Could not send this reply."));
    } finally {
      setReplying(false);
    }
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
          <p>{title}</p>
        </div>
        <div className="conversation-card__head-actions">
          <span className={`conversation-kind is-${conversation.kind}`}>
            {conversation.kind === "hire"
              ? "Hire request"
              : conversation.kind === "proposal"
                ? "Proposal"
                : "Message"}
          </span>
          {isPaid ? (
            <span className="proposal-paid-badge">
              <CheckCircle2 size={14} aria-hidden="true" />
              {job?.status === "complete" ? "Completed & Paid" : "Paid"}
            </span>
          ) : canPayWithNovac ? (
            <Button
              type="button"
              size="sm"
              className="conversation-payment-button"
              loading={paymentBusy}
              onClick={async () => {
                setPaymentBusy(true);
                try {
                  const res = await createJobPaymentCheckout(job._id, proposal._id);
                  const url = res.data.paymentRedirectUrl;
                  if (!url) throw new Error("Novac checkout URL was not returned.");
                  window.location.assign(url);
                } catch (error) {
                  showApiError(error, "Could not start Novac checkout.");
                  setPaymentBusy(false);
                }
              }}
            >
              {!paymentBusy && <CreditCard aria-hidden="true" />}
              Pay with Novac
            </Button>
          ) : (
            <Button
              type="button"
              variant="outline"
              size="sm"
              className="conversation-payment-button"
              disabled
              title={
                proposal
                  ? "Hire the seller from the proposal first to pay with Novac"
                  : "Payments are available on hired job proposals"
              }
            >
              <CreditCard aria-hidden="true" /> Make payment
            </Button>
          )}
          {canMarkDone && (
            <Button
              type="button"
              size="sm"
              variant="outline"
              loading={completionBusy}
              onClick={async () => {
                setCompletionBusy(true);
                try {
                  const res = await markJobDone(job._id);
                  setConversation((current: any) => ({
                    ...current,
                    job: { ...current.job, ...res.data.job },
                  }));
                  toast.success(
                    res.data.released
                      ? "Job completed! Payment released to seller's Total Received."
                      : "Marked as done. Waiting on the other party to confirm.",
                  );
                } catch (error) {
                  showApiError(error, "Could not mark job as done.");
                } finally {
                  setCompletionBusy(false);
                }
              }}
            >
              <CheckCircle2 aria-hidden="true" /> Mark as done
            </Button>
          )}
          {waitingOnOther && (
            <span className="proposal-status-badge is-accepted">
              Waiting on {isBuyer ? "seller" : "buyer"}
            </span>
          )}
        </div>
      </header>
      {(conversation.kind === "proposal" || conversation.kind === "hire") && conversation.proposal && (
        <div className="conversation-proposal-summary">
          <div>
            <span>PROPOSED AMOUNT</span>
            <strong>
              {conversation.proposal?.amount
                ? `₦${conversation.proposal.amount.toLocaleString("en-NG")}`
                : "Not set"}
            </strong>
          </div>
          <div>
            <span>DELIVERY</span>
            <strong>{conversation.proposal?.timeline ?? "To be agreed"}</strong>
          </div>
          {conversation.job && (
            <Link to="/jobs">
              View job details <ArrowUpRight size={13} aria-hidden="true" />
            </Link>
          )}
        </div>
      )}
      <div className="conversation-card__thread">
        {conversation.messages?.map((message: any) => {
          const senderId = message.sender?._id ?? message.sender;
          const senderName =
            typeof message.sender === "object" ? message.sender.fullName : "GigDex student";
          return (
            <div
              key={message._id}
              className={`conversation-message${senderId === accountId ? " is-own" : ""}`}
            >
              <strong>{senderName}</strong>
              <p>{message.body}</p>
              <time>{new Date(message.createdAt).toLocaleString()}</time>
            </div>
          );
        })}
      </div>
      <form className="conversation-reply" onSubmit={handleReply}>
        <label className="sr-only" htmlFor={`reply-${conversation._id}`}>
          Reply to {otherName}
        </label>
        <input
          id={`reply-${conversation._id}`}
          value={reply}
          onChange={(event) => setReply(event.target.value)}
          placeholder={`Reply to ${otherName}...`}
        />
        <Button type="submit" size="icon" loading={replying} aria-label="Send reply">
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

export default MessagesPage;
