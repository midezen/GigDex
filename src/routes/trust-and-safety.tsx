import { createFileRoute } from "@tanstack/react-router";
import { BasicPage } from "@/components/gigdex/Pages";
import { pageHead } from "@/lib/gigdex-data";

export const Route = createFileRoute("/trust-and-safety")({
  head: () => pageHead("Trust and safety | GigDex", "Review student marketplace safety guidance and prototype dispute information."),
  component: () => <BasicPage title="Trust and safety" description="Meet in public, well-lit places you agree on together. Suggested exchange guidance is not official campus monitoring or approval." />,
});