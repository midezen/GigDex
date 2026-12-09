import { createFileRoute } from "@tanstack/react-router";
import { BasicPage } from "@/components/gigdex/Pages";
import { pageHead } from "@/lib/gigdex-data";

export const Route = createFileRoute("/ai-assistant")({
  head: () => pageHead("GigDex AI discovery | GigDex", "Preview natural-language discovery across existing sample product and service listings."),
  component: () => <BasicPage title="Find it with GigDex" description="AI discovery is not connected in this preview. Any future recommendations should be limited to real, existing listings." />,
});