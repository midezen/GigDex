import { createFileRoute } from "@tanstack/react-router";
import { BasicPage } from "@/components/gigdex/Pages";
import { pageHead } from "@/lib/gigdex-data";

export const Route = createFileRoute("/register")({
  head: () => pageHead("Create an account | GigDex", "Preview GigDex registration for students who want to buy, sell, and offer services."),
  component: () => <BasicPage title="Join the Great Ife marketplace" description="Account creation is not active in this preview. Student verification requires more than an OAU email address." />,
});