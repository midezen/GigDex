import { useState, type FormEvent } from "react";
import { Link } from "@tanstack/react-router";
import { ArrowRight, BriefcaseBusiness, Plus, Send } from "lucide-react";
import { Button } from "@/components/ui/button";
import { SiteShell } from "@/components/gigdex/Shell";
import {
  createJob,
  createServiceContact,
  sendProposal,
  updateJobStatus,
  updateProposalStatus,
} from "@/lib/marketplace-slice";
import { formatNaira, serviceCategories } from "@/lib/gigdex-data";
import { useAppDispatch, useAppSelector } from "@/lib/store";

export function JobBoard() {
  const account = useAppSelector((state) => state.auth.account);
  const jobs = useAppSelector((state) => state.marketplace.jobs);
  const proposals = useAppSelector((state) => state.marketplace.proposals);
  const dispatch = useAppDispatch();
  const [composerOpen, setComposerOpen] = useState(false);
  const [title, setTitle] = useState("");
  const [category, setCategory] = useState(serviceCategories[0] ?? "Other services");
  const [description, setDescription] = useState("");
  const [budget, setBudget] = useState("");
  const [feedback, setFeedback] = useState("");

  const handleCreateJob = (event: FormEvent<HTMLFormElement>) => {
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
    dispatch(
      createJob({
        id: `job-${Date.now().toString(36)}`,
        title: title.trim(),
        category,
        description: description.trim(),
        budget: budgetAmount,
        buyerId: account.id,
        buyerName: account.fullName,
        createdAt: new Date().toISOString(),
        status: "open",
      }),
    );
    setTitle("");
    setDescription("");
    setBudget("");
    setFeedback("");
    setComposerOpen(false);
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
          {account?.role === "buyer" && (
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
              <Link to="/profile/$id" params={{ id: account.id }}>
                Open profile
              </Link>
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
          <span>{jobs.filter((job) => job.status === "open").length} open</span>
        </div>

        {jobs.length === 0 ? (
          <section className="job-empty">
            <span>
              <BriefcaseBusiness size={22} aria-hidden="true" />
            </span>
            <h2>Good work starts with a clear brief.</h2>
            <p>Buyer project requests will appear here with scope and budget.</p>
            {account?.role === "buyer" && (
              <Button onClick={() => setComposerOpen(true)}>
                Post the first job <Plus aria-hidden="true" />
              </Button>
            )}
          </section>
        ) : (
          <div className="job-list">
            {jobs.map((job) => {
              const isOwner = account?.id === job.buyerId;
              const jobProposals = proposals.filter((proposal) => proposal.jobId === job.id);
              const myProposal = jobProposals.find((proposal) => proposal.sellerId === account?.id);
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
                        {jobProposals.map((proposal) => (
                          <div key={proposal.id} className="job-proposal">
                            <span>
                              <b>{proposal.sellerName}</b>
                              <small>
                                {proposal.timeline} · {formatNaira(proposal.amount)}
                              </small>
                              <small>{proposal.pitch}</small>
                            </span>
                            {proposal.status === "pending" && job.status === "open" && (
                              <div className="job-proposal__actions">
                                <Button
                                  size="sm"
                                  onClick={() => {
                                    dispatch(
                                      updateProposalStatus({
                                        proposalId: proposal.id,
                                        status: "accepted",
                                      }),
                                    );
                                    dispatch(
                                      updateJobStatus({ jobId: job.id, status: "in-progress" }),
                                    );
                                  }}
                                >
                                  Accept
                                </Button>
                                <Button
                                  size="sm"
                                  variant="outline"
                                  onClick={() =>
                                    dispatch(
                                      updateProposalStatus({
                                        proposalId: proposal.id,
                                        status: "declined",
                                      }),
                                    )
                                  }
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
                          sellerId={account.id}
                          sellerName={account.fullName}
                          onSubmit={(proposal) => {
                            dispatch(sendProposal(proposal));
                            dispatch(
                              createServiceContact({
                                id: `proposal-thread-${proposal.id}`,
                                serviceId: job.id,
                                serviceTitle: job.title,
                                providerId: job.buyerId,
                                providerName: job.buyerName,
                                requesterId: proposal.sellerId,
                                requesterName: proposal.sellerName,
                                requesterEmail: account.email,
                                kind: "proposal",
                                message: proposal.pitch,
                                createdAt: proposal.createdAt,
                                jobId: job.id,
                                proposalAmount: proposal.amount,
                                proposalTimeline: proposal.timeline,
                              }),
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
  jobId,
  budget,
  sellerId,
  sellerName,
  onSubmit,
}: {
  jobId: string;
  budget: number;
  sellerId: string;
  sellerName: string;
  onSubmit: (proposal: {
    id: string;
    jobId: string;
    sellerId: string;
    sellerName: string;
    amount: number;
    timeline: string;
    pitch: string;
    status: "pending";
    createdAt: string;
  }) => void;
}) {
  const [open, setOpen] = useState(false);
  const [amount, setAmount] = useState(String(budget));
  const [timeline, setTimeline] = useState("");
  const [pitch, setPitch] = useState("");
  const [feedback, setFeedback] = useState("");

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (Number(amount) <= 0 || !timeline.trim() || pitch.trim().length < 20) {
      setFeedback("Add your rate, a realistic timeline, and a short introduction.");
      return;
    }
    onSubmit({
      id: `proposal-${Date.now().toString(36)}`,
      jobId,
      sellerId,
      sellerName,
      amount: Number(amount),
      timeline: timeline.trim(),
      pitch: pitch.trim(),
      status: "pending",
      createdAt: new Date().toISOString(),
    });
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
