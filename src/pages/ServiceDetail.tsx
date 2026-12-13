import { useParams } from "react-router-dom";
import { ListingDetailPage } from "@/components/gigdex/Pages";

export default function ServiceDetail() {
  const { id } = useParams();
  return <ListingDetailPage kind="service" id={id ?? ""} />;
}
