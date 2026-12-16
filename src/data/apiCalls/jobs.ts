import { api } from "../axiosInstance";

export const listJobs = (params: Record<string, unknown> = {}) => api.get("/jobs", { params });
export const getJob = (jobId: string) => api.get(`/jobs/${jobId}`);
export const createJob = (data: Record<string, unknown>) => api.post("/jobs", data);
export const listMyJobs = () => api.get("/jobs/mine");
export const listMyProposals = () => api.get("/jobs/proposals/mine");
export const createProposal = (jobId: string, data: Record<string, unknown>) =>
  api.post(`/jobs/${jobId}/proposals`, data);
export const updateProposalStatus = (
  jobId: string,
  proposalId: string,
  status: "accepted" | "declined",
) => api.patch(`/jobs/${jobId}/proposals/${proposalId}`, { status });
export const markJobDone = (jobId: string) => api.patch(`/jobs/${jobId}/complete`);
