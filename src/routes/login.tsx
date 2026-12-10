import { createFileRoute } from "@tanstack/react-router";
import { AuthPage } from "@/components/gigdex/AuthPage";
import { pageHead } from "@/lib/gigdex-data";

export const Route = createFileRoute("/login")({
  head: () => pageHead("Log in | GigDex", "Continue to your saved GigDex student profile."),
  component: () => <AuthPage mode="login" />,
});
