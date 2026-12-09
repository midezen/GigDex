import { createFileRoute } from "@tanstack/react-router";
import { ListingDetailPage } from "@/components/gigdex/Pages";
import { pageHead } from "@/lib/gigdex-data";

function ProductDetails() {
  const { id } = Route.useParams();
  return <ListingDetailPage kind="product" id={id} />;
}

export const Route = createFileRoute("/marketplace/$id")({
  head: () => pageHead("Marketplace listing details | GigDex", "View a student product listing, seller details, and prototype checkout information."),
  component: ProductDetails,
});