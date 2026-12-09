import { createFileRoute } from "@tanstack/react-router";
import { HomePage } from "@/components/gigdex/Pages";
import { pageHead } from "@/lib/gigdex-data";

export const Route = createFileRoute("/")({
  head: () =>
    pageHead(
      "GigDex — The Great Ife student marketplace",
      "Discover talented OAU students, find great deals, and turn your skills into income within the Great Ife community.",
    ),
  component: HomePage,
});
