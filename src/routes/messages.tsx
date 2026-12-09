import { createFileRoute } from "@tanstack/react-router";
import { BasicPage } from "@/components/gigdex/Pages";
import { pageHead } from "@/lib/gigdex-data";

export const Route = createFileRoute("/messages")({
  head: () => pageHead("Messages | GigDex", "Preview where OAU marketplace conversations will appear."),
  component: () => <BasicPage title="Messages" description="Messaging is not connected in this prototype. Keep transaction details clear and agree on scope before proceeding." />,
});