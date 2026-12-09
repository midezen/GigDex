import { createFileRoute } from "@tanstack/react-router";
import { BasicPage } from "@/components/gigdex/Pages";
import { pageHead } from "@/lib/gigdex-data";

export const Route = createFileRoute("/how-it-works")({
  head: () => pageHead("How GigDex works | GigDex", "Learn how students can discover, agree, and build trust through GigDex."),
  component: () => <BasicPage title="How GigDex works" description="Discover services and useful finds, agree on clear transaction details, and build a reputation after a completed exchange." />,
});