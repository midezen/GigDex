import { createFileRoute } from "@tanstack/react-router";
import { JobBoard } from "@/components/gigdex/JobBoard";
import { pageHead } from "@/lib/gigdex-data";

export const Route = createFileRoute("/jobs")({
  head: () =>
    pageHead(
      "Student jobs | GigDex",
      "Post a project with your budget or send a proposal to a Great Ife student.",
    ),
  component: JobBoard,
});
