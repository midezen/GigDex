import { toast } from "sonner";

type ApiError = {
  response?: { data?: { error?: string } };
  message?: string;
};

export function getApiErrorMessage(error: unknown, fallback = "Something went wrong.") {
  const apiError = error as ApiError;
  return apiError.response?.data?.error ?? apiError.message ?? fallback;
}

export function showApiError(error: unknown, fallback: string) {
  const message = getApiErrorMessage(error, fallback);
  toast.error(message);
  return message;
}
