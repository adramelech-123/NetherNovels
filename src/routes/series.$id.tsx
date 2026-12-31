import { createFileRoute } from "@tanstack/react-router";
import { SeriesPage } from "../detail";
export const Route = createFileRoute("/series/$id")({
  component: () => (
    <SeriesPage key={Route.useParams().id} id={Route.useParams().id} />
  ),
});
