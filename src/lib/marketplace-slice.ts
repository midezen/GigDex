import { createSlice, type PayloadAction } from "@reduxjs/toolkit";

export type JobStatus = "open" | "in-progress" | "complete";
export type ProposalStatus = "pending" | "accepted" | "declined";

export type JobPost = {
  id: string;
  title: string;
  category: string;
  description: string;
  budget: number;
  buyerId: string;
  buyerName: string;
  createdAt: string;
  status: JobStatus;
};

export type JobProposal = {
  id: string;
  jobId: string;
  sellerId: string;
  sellerName: string;
  amount: number;
  timeline: string;
  pitch: string;
  status: ProposalStatus;
  createdAt: string;
};

export type ServiceContact = {
  id: string;
  serviceId: string;
  serviceTitle: string;
  providerId: string;
  providerName: string;
  requesterId: string;
  requesterName: string;
  requesterEmail: string;
  kind: "message" | "hire" | "proposal";
  message: string;
  createdAt: string;
  jobId?: string;
  proposalAmount?: number;
  proposalTimeline?: string;
  replies?: ServiceReply[];
};

export type ServiceReply = {
  id: string;
  senderId: string;
  senderName: string;
  message: string;
  createdAt: string;
};

export type MarketplaceData = {
  jobs: JobPost[];
  proposals: JobProposal[];
  contacts: ServiceContact[];
};

type MarketplaceState = MarketplaceData;

const initialState: MarketplaceState = { jobs: [], proposals: [], contacts: [] };

const marketplaceSlice = createSlice({
  name: "marketplace",
  initialState,
  reducers: {
    hydrateMarketplace(_state, action: PayloadAction<MarketplaceData>) {
      return action.payload;
    },
    createJob(state, action: PayloadAction<JobPost>) {
      state.jobs.unshift(action.payload);
    },
    sendProposal(state, action: PayloadAction<JobProposal>) {
      const existing = state.proposals.find(
        (proposal) =>
          proposal.jobId === action.payload.jobId && proposal.sellerId === action.payload.sellerId,
      );
      if (existing) Object.assign(existing, action.payload);
      else state.proposals.unshift(action.payload);
    },
    updateProposalStatus(
      state,
      action: PayloadAction<{ proposalId: string; status: ProposalStatus }>,
    ) {
      const proposal = state.proposals.find((item) => item.id === action.payload.proposalId);
      if (proposal) proposal.status = action.payload.status;
    },
    updateJobStatus(state, action: PayloadAction<{ jobId: string; status: JobStatus }>) {
      const job = state.jobs.find((item) => item.id === action.payload.jobId);
      if (job) job.status = action.payload.status;
    },
    createServiceContact(state, action: PayloadAction<ServiceContact>) {
      const proposalContact = action.payload;
      if (proposalContact.kind === "proposal" && proposalContact.jobId) {
        const existing = state.contacts.find(
          (contact) =>
            contact.kind === "proposal" &&
            contact.jobId === proposalContact.jobId &&
            contact.requesterId === proposalContact.requesterId,
        );
        if (existing) {
          Object.assign(existing, proposalContact);
          return;
        }
      }
      state.contacts.unshift(proposalContact);
    },
    replyToServiceContact(
      state,
      action: PayloadAction<{ contactId: string; reply: ServiceReply }>,
    ) {
      const contact = state.contacts.find((item) => item.id === action.payload.contactId);
      if (contact) {
        contact.replies ??= [];
        contact.replies.push(action.payload.reply);
      }
    },
  },
});

export const {
  hydrateMarketplace,
  createJob,
  sendProposal,
  updateProposalStatus,
  updateJobStatus,
  createServiceContact,
  replyToServiceContact,
} = marketplaceSlice.actions;
export const marketplaceReducer = marketplaceSlice.reducer;

function hasStrings(value: unknown, keys: string[]) {
  return (
    typeof value === "object" &&
    value !== null &&
    keys.every((key) => key in value && typeof value[key as keyof typeof value] === "string")
  );
}

export function isJobPost(value: unknown): value is JobPost {
  return (
    hasStrings(value, [
      "id",
      "title",
      "category",
      "description",
      "buyerId",
      "buyerName",
      "createdAt",
    ]) &&
    typeof value === "object" &&
    value !== null &&
    "budget" in value &&
    typeof value.budget === "number" &&
    "status" in value &&
    (value.status === "open" || value.status === "in-progress" || value.status === "complete")
  );
}

export function isJobProposal(value: unknown): value is JobProposal {
  return (
    hasStrings(value, [
      "id",
      "jobId",
      "sellerId",
      "sellerName",
      "timeline",
      "pitch",
      "createdAt",
    ]) &&
    typeof value === "object" &&
    value !== null &&
    "amount" in value &&
    typeof value.amount === "number" &&
    "status" in value &&
    (value.status === "pending" || value.status === "accepted" || value.status === "declined")
  );
}

export function isServiceContact(value: unknown): value is ServiceContact {
  return (
    hasStrings(value, [
      "id",
      "serviceId",
      "serviceTitle",
      "providerId",
      "providerName",
      "requesterId",
      "requesterName",
      "requesterEmail",
      "message",
      "createdAt",
    ]) &&
    typeof value === "object" &&
    value !== null &&
    "kind" in value &&
    (value.kind === "message" || value.kind === "hire" || value.kind === "proposal") &&
    (!("jobId" in value) || value.jobId === undefined || typeof value.jobId === "string") &&
    (!("proposalAmount" in value) ||
      value.proposalAmount === undefined ||
      typeof value.proposalAmount === "number") &&
    (!("proposalTimeline" in value) ||
      value.proposalTimeline === undefined ||
      typeof value.proposalTimeline === "string") &&
    (!("replies" in value) ||
      value.replies === undefined ||
      (Array.isArray(value.replies) && value.replies.every(isServiceReply)))
  );
}

function isServiceReply(value: unknown): value is ServiceReply {
  return hasStrings(value, ["id", "senderId", "senderName", "message", "createdAt"]);
}

export function isMarketplaceData(value: unknown): value is MarketplaceData {
  return (
    typeof value === "object" &&
    value !== null &&
    "jobs" in value &&
    Array.isArray(value.jobs) &&
    value.jobs.every(isJobPost) &&
    "proposals" in value &&
    Array.isArray(value.proposals) &&
    value.proposals.every(isJobProposal) &&
    "contacts" in value &&
    Array.isArray(value.contacts) &&
    value.contacts.every(isServiceContact)
  );
}
