import { createFileRoute } from "@tanstack/react-router";
import { BasicPage } from "@/components/gigdex/Pages";
import { pageHead } from "@/lib/gigdex-data";

export const Route = createFileRoute("/dashboard")({
  head: () => pageHead("Student dashboard | GigDex", "Preview the GigDex student activity and marketplace dashboard."),
  component: () => <BasicPage title="Your GigDex" description="Your activity dashboard will show orders, listings, messages, and transaction status when accounts are connected." />,
});