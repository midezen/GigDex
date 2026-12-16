import { useEffect, useState, type FormEvent } from "react";
import { Link } from "react-router-dom";
import { ArrowRight, BriefcaseBusiness, Plus, Send } from "lucide-react";
import { Button } from "@/components/ui/button";
import { SiteShell } from "@/components/gigdex/Shell";
import {
  createJob as createApiJob,
  listJobs,
  getJob,
  listMyProposals,
  createProposal,
  updateProposalStatus as updateApiProposalStatus,
} from "@/data/apiCalls/jobs";
import { showApiError } from "@/data/apiCalls/errors";
import { toast } from "sonner";
import { formatNaira, serviceCategories } from "@/lib/gigdex-data";
import { useAppSelector } from "@/lib/store";

export function JobBoard() {
  const account = useAppSelector((state) => state.auth.account);
  const [jobs, setJobs] = useState<any[]>([]);
  const [loadingJobs, setLoadingJobs] = useState(true);
  const [composerOpen, setComposerOpen] = useState(false);
  const [title, setTitle] = useState("");
  const [category, setCategory] = useState(serviceCategories[0] ?? "Other services");
  const [description, setDescription] = useState("");
  const [budget, setBudget] = useState("");
  const [feedback, setFeedback] = useState("");

  useEffect(() => {
    void (async () => {
      try {
        const [jobsResponse, proposalsResponse] = await Promise.all([
          listJobs({ limit: 50 }),
          account?.role === "seller"
            ? listMyProposals()
            : Promise.resolve({ data: { proposals: [] } }),
        ]);
        const baseJobs = jobsResponse.data.jobs.map((job: any) => ({
          id: job._id,
          title: job.title,
          category: job.category,
          description: job.description,
          budget: job.budget,
          buyerId: job.buyer?._id,
          buyerName: job.buyer?.fullName ?? "Student buyer",
          createdAt: job.createdAt,
          status: job.status,
          proposals: [],
        }));
        const mine = proposalsResponse.data.proposals ?? [];
        const enriched = await Promise.all(
          baseJobs.map(async (job: any) => {
            if (account?.id === job.buyerId) {
              try {
                const detail = await getJob(job.id);
                return {
                  ...job,
                  proposals: detail.data.proposals ?? [],
                  status: detail.data.job.status,
                };
              } catch {
                return job;
              }
            }
            const own = mine.find((proposal: any) => proposal.job?._id === job.id);
            return own ? { ...job, myProposal: own } : job;
          }),
        );
        setJobs(enriched);
      } catch (error) {
        showApiError(error, "Could not load jobs.");
      } finally {
        setLoadingJobs(false);
      }
    })();
  }, [account?.id, account?.role]);

  const handleCreateJob = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const budgetAmount = Number(budget);
    if (
      !account ||
      title.trim().length < 5 ||
      description.trim().length < 25 ||
      budgetAmount <= 0
    ) {
      setFeedback("Add a clear title, enough detail, and a budget above ₦0.");
      return;
    }
    try {
      const response = await createApiJob({
        title: title.trim(),
        category,
        description: description.trim(),
        budget: budgetAmount,
      });
      const job = response.data.job;
      setJobs((current) => [
        {
          id: job._id,
          title: job.title,
          category: job.category,
          description: job.description,
          budget: job.budget,
          buyerId: account.id,
          buyerName: account.fullName,
          createdAt: job.createdAt,
          status: job.status,
        },
        ...current,
      ]);
      toast.success("Job posted successfully.");
      setTitle("");
      setDescription("");
      setBudget("");
      setFeedback("");
      setComposerOpen(false);
    } catch (error) {
      setFeedback(showApiError(error, "Could not post this job."));
    }
  };

  return (
    <SiteShell>
      <main className="page-width job-board">
        <header className="job-board__intro">
          <div>
            <span className="eyebrow">
              <BriefcaseBusiness size={14} aria-hidden="true" /> GREAT IFE PROJECTS
            </span>
            <h1>Find the right person for the work.</h1>
            <p>
              Buyers share a project and budget. Sellers send a proposal with their plan and rate.
            </p>
          </div>
          {account?.role === "buyer" && !composerOpen && (
            <Button onClick={() => setComposerOpen((open) => !open)}>
              <Plus aria-hidden="true" /> Post a job
            </Button>
          )}
        </header>

        {!account && (
          <div className="job-signin-note">
            <p>Create a student profile to post work or send a proposal.</p>
            <Button asChild size="sm">
              <Link to="/register">
                Join GigDex <ArrowRight aria-hidden="true" />
              </Link>
            </Button>
          </div>
        )}
        {account?.role === "seller" && (
          <div className="job-signin-note">
            <p>Switch to buyer mode in your profile to post a job. You can send proposals below.</p>
            <Button asChild size="sm" variant="outline">
              <Link to={`/profile/${account.id}`}>Open profile</Link>
            </Button>
          </div>
        )}

        {composerOpen && account?.role === "buyer" && (
          <form className="job-composer" onSubmit={handleCreateJob}>
            <div className="job-composer__head">
              <div>
                <span className="eyebrow">NEW PROJECT</span>
                <h2>Tell the community what you need</h2>
              </div>
              <button
                type="button"
                aria-label="Close job form"
                onClick={() => setComposerOpen(false)}
              >
                ×
              </button>
            </div>
            <label className="auth-field">
              <span>Project title</span>
              <input
                value={title}
                onChange={(event) => setTitle(event.target.value)}
                placeholder="e.g. Design a clean portfolio website"
              />
            </label>
            <div className="job-composer__row">
              <label className="auth-field">
                <span>Category</span>
                <select value={category} onChange={(event) => setCategory(event.target.value)}>
                  {serviceCategories.map((item) => (
                    <option key={item}>{item}</option>
                  ))}
                </select>
              </label>
              <label className="auth-field">
                <span>Budget (₦)</span>
                <input
                  type="number"
                  min="1"
                  inputMode="numeric"
                  value={budget}
                  onChange={(event) => setBudget(event.target.value)}
                  placeholder="e.g. 25000"
                />
              </label>
            </div>
            <label className="auth-field">
              <span>Project details</span>
              <textarea
                rows={5}
                value={description}
                onChange={(event) => setDescription(event.target.value)}
                placeholder="Describe the outcome you need, relevant requirements, and timing."
              />
            </label>
            {feedback && (
              <p className="auth-feedback" role="alert">
                {feedback}
              </p>
            )}
            <div className="job-composer__actions">
              <Button type="button" variant="outline" onClick={() => setComposerOpen(false)}>
                Cancel
              </Button>
              <Button type="submit">
                Publish job <ArrowRight aria-hidden="true" />
              </Button>
            </div>
          </form>
        )}

        <div className="job-board__list-head">
          <div>
            <span className="eyebrow">OPEN CALLS</span>
            <h2>Projects from students</h2>
          </div>
          <span>
            {loadingJobs
              ? "Loading..."
              : `${jobs.filter((job) => job.status === "open").length} open`}
          </span>
        </div>

        {jobs.length === 0 ? (
          <section className="job-empty">
            <span>
              <BriefcaseBusiness size={22} aria-hidden="true" />
            </span>
            <h2>Good work starts with a clear brief.</h2>
            <p>Buyer project requests will appear here with scope and budget.</p>
            {account?.role === "buyer" && !composerOpen && (
              <Button onClick={() => setComposerOpen(true)}>
                Post the first job <Plus aria-hidden="true" />
              </Button>
            )}
          </section>
        ) : (
          <div className="job-list">
            {jobs.map((job) => {
              const isOwner = account?.id === job.buyerId;
              const jobProposals = job.proposals ?? [];
              const myProposal = job.myProposal;
              return (
                <article key={job.id} className="job-card">
                  <div className="job-card__main">
                    <div className="job-card__meta">
                      <span>{job.category}</span>
                      <span>{new Date(job.createdAt).toLocaleDateString()}</span>
                    </div>
                    <h2>{job.title}</h2>
                    <p>{job.description}</p>
                    <div className="job-card__footer">
                      <span>
                        Posted by <strong>{job.buyerName}</strong>
                      </span>
                      <span className={`job-status is-${job.status}`}>
                        {job.status.replace("-", " ")}
                      </span>
                    </div>
                  </div>
                  <aside className="job-card__aside">
                    <span className="job-budget-label">BUYER BUDGET</span>
                    <strong className="job-budget">{formatNaira(job.budget)}</strong>
                    {isOwner ? (
                      <div className="job-proposals">
                        <strong>
                          {jobProposals.length}{" "}
                          {jobProposals.length === 1 ? "proposal" : "proposals"}
                        </strong>
                        {jobProposals.map((proposal: any) => (
                          <div key={proposal._id} className="job-proposal">
                            <span>
                              <b>{proposal.seller?.fullName ?? "Student seller"}</b>
                              <small>
                                {proposal.timeline} · {formatNaira(proposal.amount)}
                              </small>
                              <small>{proposal.pitch}</small>
                            </span>
                            {proposal.status === "pending" && job.status === "open" && (
                              <div className="job-proposal__actions">
                                <Button
                                  size="sm"
                                  onClick={async () => {
                                    try {
                                      await updateApiProposalStatus(
                                        job.id,
                                        proposal._id,
                                        "accepted",
                                      );
                                      setJobs((current) =>
                                        current.map((item) =>
                                          item.id === job.id
                                            ? { ...item, status: "in-progress" }
                                            : item,
                                        ),
                                      );
                                      toast.success("Proposal accepted.");
                                    } catch (error) {
                                      showApiError(error, "Could not accept this proposal.");
                                    }
                                  }}
                                >
                                  Accept
                                </Button>
                                <Button
                                  size="sm"
                                  variant="outline"
                                  onClick={async () => {
                                    try {
                                      await updateApiProposalStatus(
                                        job.id,
                                        proposal._id,
                                        "declined",
                                      );
                                      setJobs((current) =>
                                        current.map((item) =>
                                          item.id === job.id
                                            ? {
                                                ...item,
                                                proposals: item.proposals.map((entry: any) =>
                                                  entry._id === proposal._id
                                                    ? { ...entry, status: "declined" }
                                                    : entry,
                                                ),
                                              }
                                            : item,
                                        ),
                                      );
                                      toast.success("Proposal declined.");
                                    } catch (error) {
                                      showApiError(error, "Could not decline this proposal.");
                                    }
                                  }}
                                >
                                  Decline
                                </Button>
                              </div>
                            )}
                          </div>
                        ))}
                      </div>
                    ) : account?.role === "seller" && job.status === "open" ? (
                      myProposal ? (
                        <span className="proposal-sent">Proposal {myProposal.status}</span>
                      ) : (
                        <JobProposalForm
                          jobId={job.id}
                          budget={job.budget}
                          onSubmit={async (proposal) => {
                            await createProposal(job.id, {
                              amount: proposal.amount,
                              timeline: proposal.timeline,
                              pitch: proposal.pitch,
                            });
                            toast.success("Proposal submitted.");
                            setJobs((current) =>
                              current.map((item) =>
                                item.id === job.id
                                  ? { ...item, myProposal: { status: "pending" } }
                                  : item,
                              ),
                            );
                          }}
                        />
                      )
                    ) : null}
                  </aside>
                </article>
              );
            })}
          </div>
        )}
      </main>
    </SiteShell>
  );
}

function JobProposalForm({
  budget,
  onSubmit,
}: {
  jobId: string;
  budget: number;
  onSubmit: (proposal: { amount: number; timeline: string; pitch: string }) => Promise<void>;
}) {
  const [open, setOpen] = useState(false);
  const [amount, setAmount] = useState(String(budget));
  const [timeline, setTimeline] = useState("");
  const [pitch, setPitch] = useState("");
  const [feedback, setFeedback] = useState("");

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (Number(amount) <= 0 || !timeline.trim() || pitch.trim().length < 20) {
      setFeedback("Add your rate, a realistic timeline, and a short introduction.");
      return;
    }
    try {
      await onSubmit({
        amount: Number(amount),
        timeline: timeline.trim(),
        pitch: pitch.trim(),
      });
    } catch (error) {
      setFeedback(showApiError(error, "Could not submit this proposal."));
      return;
    }
    setOpen(false);
  };

  return open ? (
    <form className="job-proposal-form" onSubmit={handleSubmit}>
      <label className="auth-field">
        <span>Your proposal (₦)</span>
        <input
          type="number"
          min="1"
          value={amount}
          onChange={(event) => setAmount(event.target.value)}
        />
      </label>
      <label className="auth-field">
        <span>Delivery timeline</span>
        <input
          value={timeline}
          onChange={(event) => setTimeline(event.target.value)}
          placeholder="e.g. 5 days"
        />
      </label>
      <label className="auth-field">
        <span>Why you're a good fit</span>
        <textarea
          rows={3}
          value={pitch}
          onChange={(event) => setPitch(event.target.value)}
          placeholder="Introduce your approach and relevant experience."
        />
      </label>
      {feedback && (
        <p className="auth-feedback" role="alert">
          {feedback}
        </p>
      )}
      <div className="job-composer__actions">
        <Button type="button" size="sm" variant="outline" onClick={() => setOpen(false)}>
          Cancel
        </Button>
        <Button type="submit" size="sm">
          <Send aria-hidden="true" /> Send proposal
        </Button>
      </div>
    </form>
  ) : (
    <Button size="sm" onClick={() => setOpen(true)}>
      <Send aria-hidden="true" /> Send a proposal
    </Button>
  );
}
