import { createFileRoute } from "@tanstack/react-router";
import { Listing } from "../list";
export const Route = createFileRoute("/popular/$category")({
  component: () => (
    <Listing rank={false} category={Route.useParams().category} />
  ),
});
