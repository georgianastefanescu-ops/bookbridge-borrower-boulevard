import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { readersQuery } from "@/lib/library";
import { RequireSignIn } from "@/components/auth-buttons";
import { Badge } from "@/components/ui/badge";

export const Route = createFileRoute("/cititori/")({
  head: () => ({
    meta: [
      { title: "Cititori — Raftul" },
      { name: "description", content: "Toți cititorii bibliotecii și împrumuturile lor." },
      { property: "og:title", content: "Cititori — Raftul" },
      { property: "og:description", content: "Toți cititorii bibliotecii și împrumuturile lor." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: () => (
    <div>
      <h1 className="font-display text-4xl font-bold">Cititori</h1>
      <p className="mt-2 text-muted-foreground">Apasă pe un nume pentru a vedea cărțile împrumutate.</p>
      <div className="mt-8"><RequireSignIn><ReadersList /></RequireSignIn></div>
    </div>
  ),
});

function ReadersList() {
  const q = useQuery(readersQuery);
  if (q.isLoading) return <p className="text-muted-foreground">Se încarcă...</p>;
  if (q.error) return <p className="text-destructive">Lista nu a putut fi încărcată.</p>;
  if (!q.data?.length) return <p className="text-muted-foreground">Încă nu există cititori.</p>;
  return (
    <ul className="divide-y rounded-xl border bg-card">
      {q.data.map((r) => (
        <li key={r.user_id}>
          <Link to="/cititori/$userId" params={{ userId: r.user_id }} className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-4 px-6 py-4 hover:bg-accent/50">
            <div className="min-w-0">
              <p className="truncate font-medium">{r.display_name ?? "Cititor"}</p>
              {r.email && <p className="truncate text-sm text-muted-foreground">{r.email}</p>}
            </div>
            <div className="flex shrink-0 gap-2">
              <Badge variant="secondary">{r.total} împrumuturi</Badge>
              {r.active > 0 && <Badge>{r.active} active</Badge>}
            </div>
          </Link>
        </li>
      ))}
    </ul>
  );
}
