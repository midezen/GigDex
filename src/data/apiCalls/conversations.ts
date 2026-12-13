import { api } from "../axiosInstance";

export const listConversations = (kind?: "message" | "proposal" | "hire") =>
  api.get("/conversations", { params: kind ? { kind } : undefined });
export const startServiceConversation = (serviceId: string, data: Record<string, unknown>) =>
  api.post(`/conversations/services/${serviceId}`, data);
export const getConversation = (conversationId: string) =>
  api.get(`/conversations/${conversationId}`);
export const sendMessage = (conversationId: string, message: string) =>
  api.post(`/conversations/${conversationId}/messages`, { message });
