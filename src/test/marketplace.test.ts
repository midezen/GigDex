import { describe, expect, it } from "vitest";

import {
  createJob,
  createServiceContact,
  marketplaceReducer,
  replyToServiceContact,
  sendProposal,
  updateJobStatus,
  updateProposalStatus,
} from "@/lib/marketplace-slice";

describe("student marketplace workflows", () => {
  it("stores a buyer job, seller proposal, and accepted work status", () => {
    const job = {
      id: "job-1",
      title: "Build a portfolio website",
      category: "Technology & Development",
      description: "I need a responsive portfolio for my photography work.",
      budget: 50000,
      buyerId: "buyer-1",
      buyerName: "Ife Balogun",
      createdAt: "2026-12-11T00:00:00.000Z",
      status: "open" as const,
    };
    const proposal = {
      id: "proposal-1",
      jobId: job.id,
      sellerId: "seller-1",
      sellerName: "Ada Oluwaseun",
      amount: 45000,
      timeline: "One week",
      pitch: "I have built portfolio sites for creative student businesses.",
      status: "pending" as const,
      createdAt: "2026-12-11T00:05:00.000Z",
    };

    let state = marketplaceReducer(undefined, createJob(job));
    state = marketplaceReducer(state, sendProposal(proposal));
    state = marketplaceReducer(
      state,
      updateProposalStatus({ proposalId: proposal.id, status: "accepted" }),
    );
    state = marketplaceReducer(state, updateJobStatus({ jobId: job.id, status: "in-progress" }));

    expect(state.jobs[0]?.status).toBe("in-progress");
    expect(state.proposals[0]?.status).toBe("accepted");
  });

  it("keeps direct service messages and replies together", () => {
    const contact = {
      id: "contact-1",
      serviceId: "design-1",
      serviceTitle: "Brand identity design",
      providerId: "seller-1",
      providerName: "Ada Oluwaseun",
      requesterId: "buyer-1",
      requesterName: "Ife Balogun",
      requesterEmail: "ife@oauife.edu.ng",
      kind: "hire" as const,
      message: "I would like to discuss a logo and visual identity.",
      createdAt: "2026-12-11T00:00:00.000Z",
    };

    const state = marketplaceReducer(
      marketplaceReducer(undefined, createServiceContact(contact)),
      replyToServiceContact({
        contactId: contact.id,
        reply: {
          id: "reply-1",
          senderId: contact.providerId,
          senderName: contact.providerName,
          message: "Happy to discuss the brief and timeline.",
          createdAt: "2026-12-11T00:10:00.000Z",
        },
      }),
    );

    expect(state.contacts[0]?.kind).toBe("hire");
    expect(state.contacts[0]?.replies?.[0]?.senderId).toBe("seller-1");
  });

  it("stores a job proposal as a buyer-facing proposal conversation", () => {
    const proposalConversation = {
      id: "proposal-thread-1",
      serviceId: "job-1",
      serviceTitle: "Build a portfolio website",
      providerId: "buyer-1",
      providerName: "Ife Balogun",
      requesterId: "seller-1",
      requesterName: "Ada Oluwaseun",
      requesterEmail: "ada@oauife.edu.ng",
      kind: "proposal" as const,
      message: "I can build this with a custom responsive layout.",
      createdAt: "2026-12-11T00:05:00.000Z",
      jobId: "job-1",
      proposalAmount: 45000,
      proposalTimeline: "One week",
    };

    const state = marketplaceReducer(
      marketplaceReducer(undefined, createServiceContact(proposalConversation)),
      createServiceContact({
        ...proposalConversation,
        id: "proposal-thread-2",
        proposalAmount: 42000,
      }),
    );

    expect(state.contacts).toHaveLength(1);
    expect(state.contacts[0]?.kind).toBe("proposal");
    expect(state.contacts[0]?.proposalAmount).toBe(42000);
  });
});
