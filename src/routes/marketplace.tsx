import { createFileRoute } from "@tanstack/react-router";
import { BrowsePage } from "@/components/gigdex/Pages";
import { pageHead } from "@/lib/gigdex-data";

export const Route = createFileRoute("/marketplace")({
  head: () => pageHead("Student marketplace | GigDex", "Discover electronics, study essentials, and pre-loved products shared by OAU students."),
  component: () => <BrowsePage kind="product" />,
});