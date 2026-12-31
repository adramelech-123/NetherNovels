import { createFileRoute } from "@tanstack/react-router";
import { Browse, type Filters } from "../list";
export const Route = createFileRoute("/browse")({
  validateSearch: (s: Record<string, unknown>): Filters => ({
    q: s.q == null ? undefined : String(s.q),
    type: typeof s.type === "string" ? s.type : undefined,
    genre: typeof s.genre === "string" ? s.genre : undefined,
  }),
  component: () => <Browse filters={Route.useSearch()} />,
});
