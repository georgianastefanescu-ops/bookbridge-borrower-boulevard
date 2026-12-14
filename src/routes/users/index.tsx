import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { readersQuery } from "@/lib/library";
import { RequireSignIn } from "@/components/auth-buttons";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { ArrowUpRight, BookOpen, Users } from "lucide-react";

export const Route = createFileRoute("/users/")({
  head: () => ({
    meta: [
      { title: "Utilizatori & Împrumuturi — BiblioFlow" },
      { name: "description", content: "Toți cititorii bibliotecii și împrumuturile lor." },
      { property: "og:title", content: "Utilizatori & Împrumuturi — BiblioFlow" },
      { property: "og:description", content: "Toți cititorii bibliotecii și împrumuturile lor." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: () => (
    <div>
      <p className="mb-3 text-xs font-semibold uppercase tracking-widest text-primary">Comunitatea BiblioFlow</p>
      <h1 className="text-3xl font-bold tracking-tight sm:text-4xl">Utilizatori & Împrumuturi</h1>
      <p className="mt-2 text-muted-foreground">Apasă pe un nume pentru a vedea cărțile împrumutate.</p>
      <div className="mt-8"><RequireSignIn><ReadersList /></RequireSignIn></div>
    </div>
  ),
});

function ReadersList() {
  const q = useQuery(readersQuery);
  if (q.isLoading) return <p role="status" className="rounded-xl border bg-card p-8 text-muted-foreground">Se încarcă utilizatorii...</p>;
  if (q.error) return <div role="alert" className="rounded-xl border bg-card p-6"><p className="mb-4 text-destructive">Lista nu a putut fi încărcată. Încearcă din nou.</p><Button variant="outline" onClick={() => { void q.refetch(); }}>Reîncearcă</Button></div>;
  if (!q.data?.length) return <p className="text-muted-foreground">Încă nu există cititori.</p>;
  return (
    <div>
    <div className="mb-6 grid gap-4 sm:grid-cols-3">{[["Membri ai bibliotecii", q.data.length], ["Împrumuturi înregistrate", q.data.reduce((n, r) => n + r.total, 0)], ["Cărți nereturnate", q.data.reduce((n, r) => n + r.active, 0)]].map(([label, value]) => <div key={label} className="rounded-xl border bg-card p-5"><p className="text-xs text-muted-foreground">{label}</p><p className="mt-2 text-3xl font-bold text-primary">{value}</p></div>)}</div>
    <ul className="divide-y overflow-hidden rounded-2xl border bg-card">
      {q.data.map((r) => (
        <li key={r.user_id}>
          <Link to="/users/$userId" params={{ userId: r.user_id }} className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-4 px-4 py-5 transition-colors hover:bg-accent/50 sm:px-6">
            <div className="min-w-0">
              <p className="flex items-center gap-2 truncate font-semibold"><Users className="size-4 shrink-0 text-primary" />{r.display_name ?? "Cititor"}</p>
              {r.email && <p className="truncate text-sm text-muted-foreground">{r.email}</p>}
              <p className="mt-2 truncate text-xs text-muted-foreground">{r.titles.length ? r.titles.join(" · ") : "Niciun împrumut înregistrat încă"}</p>
            </div>
            <div className="flex shrink-0 flex-col items-end gap-2 sm:flex-row sm:items-center">
              <Badge variant="secondary"><BookOpen className="mr-1 size-3" />{r.total} împrumuturi</Badge>
              {r.active > 0 && <Badge>{r.active} active</Badge>}
              <ArrowUpRight className="hidden size-4 text-muted-foreground sm:block" />
            </div>
          </Link>
        </li>
      ))}
    </ul>
    </div>
  );
}
