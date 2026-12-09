import { createFileRoute } from "@tanstack/react-router";
import { BasicPage } from "@/components/gigdex/Pages";
import { pageHead } from "@/lib/gigdex-data";

export const Route = createFileRoute("/notifications")({
  head: () => pageHead("Notifications | GigDex", "Review marketplace message, order, and service updates in the GigDex demo."),
  component: () => <BasicPage title="Notifications" description="Notifications will appear here when live accounts and marketplace updates are connected." />,
});