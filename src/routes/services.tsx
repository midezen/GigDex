import { createFileRoute } from "@tanstack/react-router";
import { BrowsePage } from "@/components/gigdex/Pages";
import { pageHead } from "@/lib/gigdex-data";

export const Route = createFileRoute("/services")({
  head: () => pageHead("Explore student services | GigDex", "Browse OAU student services across design, tutoring, photography, and technology."),
  component: () => <BrowsePage kind="service" />,
});