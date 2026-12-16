import { useState, type FormEvent } from "react";
import { Link } from "react-router-dom";
import { Check, MessageCircle, Send, UserRoundCheck } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useAppSelector } from "@/lib/store";
import { startServiceConversation } from "@/data/apiCalls/conversations";
import { showApiError } from "@/data/apiCalls/errors";
import { toast } from "sonner";

type ServiceContactActionsProps = {
  serviceId: string;
  serviceTitle: string;
  providerId: string;
  providerName: string;
  compact?: boolean;
};

export function ServiceContactActions({
  serviceId,
  serviceTitle,
  providerId,
  providerName,
  compact = false,
}: ServiceContactActionsProps) {
  const account = useAppSelector((state) => state.auth.account);
  const [mode, setMode] = useState<"message" | "hire" | null>(null);
  const [message, setMessage] = useState("");
  const [submitted, setSubmitted] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [feedback, setFeedback] = useState("");

  if (account?.id === providerId) return null;

  const chooseMode = (nextMode: "message" | "hire") => {
    setMode(nextMode);
    setSubmitted(false);
    setFeedback("");
    setMessage(nextMode === "hire" ? `I'd like to talk about hiring you for ${serviceTitle}.` : "");
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!account) return;
    if (message.trim().length < 8) {
      setFeedback("Add a little more detail so the provider knows what you need.");
      return;
    }

    setSubmitting(true);
    try {
      await startServiceConversation(serviceId, {
        kind: mode ?? "message",
        message: message.trim(),
      });
      setSubmitted(true);
      setFeedback("");
      toast.success(mode === "hire" ? "Hire request sent." : "Message sent.");
    } catch (error) {
      setFeedback(showApiError(error, "Could not start this conversation."));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className={`service-contact${compact ? " is-compact" : ""}`}>
      <div className="service-contact__buttons">
        <Button
          type="button"
          size={compact ? "sm" : "default"}
          variant="outline"
          onClick={() => chooseMode("message")}
        >
          <MessageCircle aria-hidden="true" /> Message
        </Button>
        <Button type="button" size={compact ? "sm" : "default"} onClick={() => chooseMode("hire")}>
          <UserRoundCheck aria-hidden="true" /> Hire
        </Button>
      </div>
      {mode && (
        <div className="service-contact__panel">
          {submitted ? (
            <div className="service-contact__success" role="status">
              <span>
                <Check size={15} aria-hidden="true" />
              </span>
              <p>
                {mode === "hire" ? "Hire request sent." : "Message sent."} Find it in your messages.
              </p>
              <Link to="/messages">Open messages</Link>
            </div>
          ) : !account ? (
            <p className="service-contact__signin">
              Log in with your OAU student account to contact {providerName}.{" "}
              <Link to="/login">Log in</Link>
            </p>
          ) : (
            <form onSubmit={handleSubmit}>
              <div className="service-contact__panel-head">
                <strong>
                  {mode === "hire" ? `Hire ${providerName}` : `Message ${providerName}`}
                </strong>
                <button type="button" aria-label="Close contact form" onClick={() => setMode(null)}>
                  ×
                </button>
              </div>
              <label className="auth-field">
                <span>{mode === "hire" ? "Tell them about the work" : "Your message"}</span>
                <textarea
                  value={message}
                  onChange={(event) => setMessage(event.target.value)}
                  rows={3}
                  placeholder="Share your goals, timing, and any useful context."
                />
              </label>
              {feedback && (
                <p className="auth-feedback" role="alert">
                  {feedback}
                </p>
              )}
              <Button type="submit" size="sm" loading={submitting}>
                <Send aria-hidden="true" /> Send {mode === "hire" ? "hire request" : "message"}
              </Button>
            </form>
          )}
        </div>
      )}
    </div>
  );
}
