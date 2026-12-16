import { api } from "../axiosInstance";

export const createJobPaymentCheckout = (jobId: string, proposalId: string) =>
  api.post(`/payments/jobs/${jobId}/proposals/${proposalId}/checkout`);

export const verifyJobPayment = (reference: string) =>
  api.get(`/payments/${encodeURIComponent(reference)}/verify`);

export const getPaymentSummary = () => api.get("/payments/summary");
