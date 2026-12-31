import { createFileRoute } from "@tanstack/react-router";
import { Compare } from "../detail";
export const Route = createFileRoute("/compare/")({
  component: () => <Compare />,
});
