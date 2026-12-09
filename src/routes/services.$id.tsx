import { createFileRoute } from "@tanstack/react-router";
import { ListingDetailPage } from "@/components/gigdex/Pages";
import { pageHead } from "@/lib/gigdex-data";

function ServiceDetails() {
  const { id } = Route.useParams();
  return <ListingDetailPage kind="service" id={id} />;
}

export const Route = createFileRoute("/services/$id")({
  head: () => pageHead("Student service details | GigDex", "Review a student service listing, provider details, and prototype booking information."),
  component: ServiceDetails,
});