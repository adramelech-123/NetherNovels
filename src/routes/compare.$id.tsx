import { createFileRoute } from "@tanstack/react-router";
import { Compare } from "../detail";
export const Route = createFileRoute("/compare/$id")({
  component: () => (
    <Compare key={Route.useParams().id} id={Route.useParams().id} />
  ),
});
