import { createFileRoute, redirect } from "@tanstack/react-router";
export const Route = createFileRoute("/imprumuta")({
  beforeLoad: () => { throw redirect({ to: "/borrow", statusCode: 301 }); },
});
