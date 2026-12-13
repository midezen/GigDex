import { useParams } from "react-router-dom";
import { ListingDetailPage } from "@/components/gigdex/Pages";

export default function MarketplaceDetail() {
  const { id } = useParams();
  return <ListingDetailPage kind="product" id={id ?? ""} />;
}
