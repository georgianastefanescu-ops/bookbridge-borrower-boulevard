import { createFileRoute, redirect } from "@tanstack/react-router";
export const Route = createFileRoute("/cititori/")({
  beforeLoad: () => { throw redirect({ to: "/users", statusCode: 301 }); },
});
