import { createFileRoute } from "@tanstack/react-router";
import { Listing } from "../list";
export const Route = createFileRoute("/rankings/$category")({
  component: () => (
    <Listing rank={true} category={Route.useParams().category} />
  ),
});
