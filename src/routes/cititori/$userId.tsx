import { createFileRoute, redirect } from "@tanstack/react-router";
export const Route = createFileRoute("/cititori/$userId")({
  beforeLoad: ({ params }) => { throw redirect({ to: "/users/$userId", params, statusCode: 301 }); },
});
