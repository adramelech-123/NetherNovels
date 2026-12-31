import { createFileRoute } from "@tanstack/react-router";
import { Covers } from "../detail";
export const Route = createFileRoute("/covers/$id")({
  component: () => (
    <Covers key={Route.useParams().id} id={Route.useParams().id} />
  ),
});
