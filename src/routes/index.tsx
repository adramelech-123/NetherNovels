import { createFileRoute } from "@tanstack/react-router";
import { Listing } from "../list";
export const Route = createFileRoute("/")({ component: () => <Listing /> });
