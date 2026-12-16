import { useCallback, useEffect, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import {
  AlertCircle,
  ArrowRight,
  CheckCircle2,
  Clock,
  Loader2,
  Receipt,
  ShieldCheck,
} from "lucide-react";
import { SiteShell } from "@/components/gigdex/Shell";
import { Button } from "@/components/ui/button";
import { verifyJobPayment } from "@/data/apiCalls/payments";
import { showApiError } from "@/data/apiCalls/errors";
import { formatNaira } from "@/lib/gigdex-data";
import { useAppSelector } from "@/lib/store";

type VerificationState = "loading" | "successful" | "pending" | "failed" | "missing";

export default function PaymentSuccess() {
  const [searchParams] = useSearchParams();
  const account = useAppSelector((state) => state.auth.account);
  const rawReference =
    searchParams.get("reference") ??
    searchParams.get("transactionReference") ??
    searchParams.get("trxref") ??
    searchParams.get("paymentReference") ??
    searchParams.get("ref") ??
    "";
  const reference = rawReference.split("?")[0].trim();

  const [state, setState] = useState<VerificationState>(reference ? "loading" : "missing");
  const [rechecking, setRechecking] = useState(false);
  const [payment, setPayment] = useState<any>(null);
  const [errorMessage, setErrorMessage] = useState("");

  const runVerification = useCallback(async () => {
    if (!reference) {
      setState("missing");
      return;
    }
    setState("loading");
    setErrorMessage("");
    try {
      const response = await verifyJobPayment(reference);
      const verified = response.data.payment;
      setPayment(verified);
      if (verified?.status === "successful") {
        setState("successful");
      } else if (
        verified?.status === "pending" ||
        verified?.status === "verification_pending"
      ) {
        setState("pending");
      } else {
        setState("failed");
        setErrorMessage(
          verified?.gatewayMessage || "The transaction was not completed.",
        );
      }
    } catch (error) {
      setState("failed");
      setErrorMessage(showApiError(error, "Could not verify this payment."));
    }
  }, [reference]);

  useEffect(() => {
    if (!account) return;
    void runVerification();
  }, [account, runVerification]);

  return (
    <SiteShell>
      <main className="page-width payment-status-page">
        <section className="payment-status-card" aria-live="polite">
          {!account ? (
            <>
              <span className="payment-status-icon is-pending">
                <ShieldCheck size={28} aria-hidden="true" />
              </span>
              <span className="eyebrow">PAYMENT VERIFICATION</span>
              <h1>Sign in to verify your payment</h1>
              <p>
                We need your GigDex session to confirm this Novac transaction against your
                account.
              </p>
              <div className="payment-status-actions">
                <Button asChild>
                  <Link to="/login">
                    Sign in <ArrowRight aria-hidden="true" />
                  </Link>
                </Button>
              </div>
            </>
          ) : state === "missing" ? (
            <>
              <span className="payment-status-icon is-failed">
                <AlertCircle size={28} aria-hidden="true" />
              </span>
              <span className="eyebrow">MISSING REFERENCE</span>
              <h1>No payment reference found</h1>
              <p>
                Return to your posted jobs to check payment status or start a new Novac
                checkout.
              </p>
              <div className="payment-status-actions">
                <Button asChild>
                  <Link to="/jobs">
                    Go to jobs <ArrowRight aria-hidden="true" />
                  </Link>
                </Button>
              </div>
            </>
          ) : state === "loading" ? (
            <>
              <span className="payment-status-icon is-pending">
                <Loader2 size={28} className="animate-spin" aria-hidden="true" />
              </span>
              <span className="eyebrow">NOVAC VERIFICATION</span>
              <h1>Confirming your payment...</h1>
              <p>
                Please wait while we verify transaction <code>{reference}</code> with Novac.
              </p>
            </>
          ) : state === "successful" ? (
            <>
              <span className="payment-status-icon is-success">
                <CheckCircle2 size={30} aria-hidden="true" />
              </span>
              <span className="eyebrow">PAYMENT SUCCESSFUL</span>
              <h1>Your payment is confirmed</h1>
              <p>
                Novac has verified your payment and your project is officially underway.
              </p>

              <dl className="payment-receipt">
                <div>
                  <dt>Amount paid</dt>
                  <dd>{formatNaira(payment.chargedAmount ?? payment.amount)}</dd>
                </div>
                {payment.job?.title && (
                  <div>
                    <dt>Project</dt>
                    <dd>{payment.job.title}</dd>
                  </div>
                )}
                {payment.seller?.fullName && (
                  <div>
                    <dt>Seller</dt>
                    <dd>{payment.seller.fullName}</dd>
                  </div>
                )}
                <div>
                  <dt>Reference</dt>
                  <dd>
                    <code>{payment.reference}</code>
                  </dd>
                </div>
                {payment.channel && (
                  <div>
                    <dt>Channel</dt>
                    <dd>{payment.channel}</dd>
                  </div>
                )}
                {payment.paidAt && (
                  <div>
                    <dt>Paid on</dt>
                    <dd>{new Date(payment.paidAt).toLocaleString()}</dd>
                  </div>
                )}
              </dl>

              <div className="payment-status-actions">
                <Button asChild>
                  <Link to="/jobs">
                    <Receipt aria-hidden="true" /> View my jobs
                  </Link>
                </Button>
                <Button asChild variant="outline">
                  <Link to={`/profile/${account.id}`}>
                    View profile <ArrowRight aria-hidden="true" />
                  </Link>
                </Button>
              </div>
            </>
          ) : state === "pending" ? (
            <>
              <span className="payment-status-icon is-pending">
                <Clock size={28} aria-hidden="true" />
              </span>
              <span className="eyebrow">VERIFICATION PENDING</span>
              <h1>Payment is still processing</h1>
              <p>
                Novac has not finalized transaction <code>{reference}</code> yet. Check again
                in a moment or return to your jobs.
              </p>
              <div className="payment-status-actions">
                <Button
                  type="button"
                  loading={rechecking}
                  onClick={async () => {
                    setRechecking(true);
                    try {
                      await runVerification();
                    } finally {
                      setRechecking(false);
                    }
                  }}
                >
                  Check status again
                </Button>
                <Button asChild variant="outline">
                  <Link to="/jobs">Back to jobs</Link>
                </Button>
              </div>
            </>
          ) : (
            <>
              <span className="payment-status-icon is-failed">
                <AlertCircle size={28} aria-hidden="true" />
              </span>
              <span className="eyebrow">PAYMENT NOT COMPLETED</span>
              <h1>We could not confirm this payment</h1>
              <p>{errorMessage || "The transaction was cancelled or failed at checkout."}</p>
              <div className="payment-status-actions">
                <Button asChild>
                  <Link to="/jobs">
                    Return to jobs <ArrowRight aria-hidden="true" />
                  </Link>
                </Button>
                <Button
                  type="button"
                  variant="outline"
                  loading={rechecking}
                  onClick={async () => {
                    setRechecking(true);
                    try {
                      await runVerification();
                    } finally {
                      setRechecking(false);
                    }
                  }}
                >
                  Retry verification
                </Button>
              </div>
            </>
          )}
        </section>
      </main>
    </SiteShell>
  );
}
