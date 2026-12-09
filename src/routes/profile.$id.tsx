import { createFileRoute } from "@tanstack/react-router";
import { BasicPage } from "@/components/gigdex/Pages";
import { pageHead } from "@/lib/gigdex-data";

function ProfilePage() {
  const { id } = Route.useParams();
  return <BasicPage title="Student profile" description={`Profile preview for ${id}. Sample profiles are illustrative and are not verified accounts.`} />;
}

export const Route = createFileRoute("/profile/$id")({
  head: () => pageHead("Student profile | GigDex", "Review a student profile, skills, services, and listings in the GigDex prototype."),
  component: ProfilePage,
});