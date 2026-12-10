import { createFileRoute } from "@tanstack/react-router";
import { AuthPage } from "@/components/gigdex/AuthPage";
import { pageHead } from "@/lib/gigdex-data";

export const Route = createFileRoute("/register")({
  head: () =>
    pageHead(
      "Create an account | GigDex",
      "Create your OAU student profile and choose how you want to use GigDex.",
    ),
  component: () => <AuthPage mode="register" />,
});
