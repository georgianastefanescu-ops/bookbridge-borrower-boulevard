import { createFileRoute, Link } from "@tanstack/react-router";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { lovable } from "@/integrations/lovable-client";
import { readerQuery } from "@/lib/library";
import { RequireSignIn } from "@/components/auth-buttons";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { loanStatus } from "@/lib/loan-status";

export const Route = createFileRoute("/users/$userId")({
  head: () => ({
    meta: [
      { title: "Cărți împrumutate — BiblioFlow" },
      { name: "description", content: "Cărțile împrumutate de un cititor al bibliotecii." },
      { property: "og:title", content: "Cărți împrumutate — BiblioFlow" },
      { property: "og:description", content: "Cărțile împrumutate de un cititor al bibliotecii." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Page,
});

function Page() {
  return (
    <div>
      <Link to="/users" className="text-sm text-muted-foreground hover:text-foreground">← Înapoi la utilizatori</Link>
      <div className="mt-4"><RequireSignIn><Detail /></RequireSignIn></div>
    </div>
  );
}

const fmt = (d: string) => new Date(d).toLocaleDateString("ro-RO");

function Detail() {
  const { userId } = Route.useParams();
  const { data: session } = lovable.auth.useSession();
  const q = useQuery(readerQuery(userId));
  const qc = useQueryClient();
  const ret = useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase.from("loans").update({ returned_at: new Date().toISOString() }).eq("id", id);
      if (error) throw error;
    },
    onSuccess: async () => {
      await qc.invalidateQueries({ queryKey: ["reader", userId] });
      await qc.invalidateQueries({ queryKey: ["readers"] });
      toast.success("Carte returnată.");
    },
    onError: () => toast.error("Returnarea nu a putut fi salvată."),
  });

  if (q.isLoading) return <p className="text-muted-foreground">Se încarcă...</p>;
  if (q.error) return <div role="alert"><p className="mb-4 text-destructive">Datele nu au putut fi încărcate.</p><Button variant="outline" onClick={() => { void q.refetch(); }}>Reîncearcă</Button></div>;
  if (!q.data?.profile) return <p className="text-muted-foreground">Cititorul nu a fost găsit.</p>;
  const { profile, loans } = q.data;
  const isMe = session?.user.id === userId;
  const todayStr = new Date().toISOString().slice(0, 10);

  return (
    <div>
      <p className="mb-3 text-xs font-semibold uppercase tracking-widest text-primary">Membru BiblioFlow{isMe ? " · Profilul tău" : ""}</p>
      <h1 className="break-words text-3xl font-bold tracking-tight sm:text-4xl">{profile.display_name ?? "Cititor"}</h1>
      {profile.email && <p className="mt-1 text-muted-foreground">{profile.email}</p>}
      <h2 className="mt-10 font-display text-2xl">Cărți împrumutate ({loans.length})</h2>
      {loans.length === 0 ? (
        <p className="mt-4 text-muted-foreground">Acest cititor nu a împrumutat încă nicio carte.</p>
      ) : (
        <ul className="mt-4 space-y-3">
          {loans.map((l) => {
            const status = loanStatus(l.returned_at, l.due_date, todayStr);
            return (
              <li key={l.id} className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-4 rounded-xl border bg-card p-5">
                <div className="min-w-0">
                  <p className="font-display text-lg font-semibold">{l.books?.title}</p>
                  <p className="text-sm text-muted-foreground">{l.books?.author}</p>
                  <p className="mt-2 text-sm">Împrumutată: {fmt(l.borrowed_at)} · Returnare: {fmt(l.due_date)}</p>
                  {l.notes && <p className="mt-1 text-sm italic text-muted-foreground">{l.notes}</p>}
                </div>
                <div className="flex shrink-0 flex-col items-end gap-2">
                  <Badge variant={status === "Returnată" ? "secondary" : status === "Întârziată" ? "destructive" : "default"}>{status}</Badge>
                  {isMe && !l.returned_at && (
                    <Button size="sm" variant="outline" disabled={ret.isPending} onClick={() => ret.mutate(l.id)}>Returnează</Button>
                  )}
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
