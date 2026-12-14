import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { toast } from "sonner";
import { z } from "zod";
import { supabase } from "@/integrations/supabase/client";
import { lovable } from "@/integrations/lovable-client";
import { booksQuery } from "@/lib/library";
import { RequireSignIn } from "@/components/auth-buttons";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";

export const Route = createFileRoute("/imprumuta")({
  head: () => ({
    meta: [
      { title: "Împrumută o carte — Raftul" },
      { name: "description", content: "Completează formularul pentru a împrumuta o carte din bibliotecă." },
      { property: "og:title", content: "Împrumută o carte — Raftul" },
      { property: "og:description", content: "Completează formularul pentru a împrumuta o carte din bibliotecă." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: () => (
    <div className="mx-auto max-w-xl">
      <h1 className="font-display text-4xl font-bold">Împrumută o carte</h1>
      <p className="mt-2 text-muted-foreground">Alege cartea și data la care o vei returna.</p>
      <div className="mt-8"><RequireSignIn><LoanForm /></RequireSignIn></div>
    </div>
  ),
});

const today = () => new Date().toISOString().slice(0, 10);
const plusDays = (n: number) => new Date(Date.now() + n * 864e5).toISOString().slice(0, 10);

const schema = z
  .object({
    book_id: z.string().uuid("Alege o carte."),
    borrowed_at: z.string().min(1, "Alege data împrumutului."),
    due_date: z.string().min(1, "Alege data returnării."),
    notes: z.string().max(500, "Maximum 500 de caractere.").optional(),
  })
  .refine((v) => v.due_date >= v.borrowed_at, { message: "Returnarea nu poate fi înainte de împrumut.", path: ["due_date"] });

function LoanForm() {
  const { data: session } = lovable.auth.useSession();
  const books = useQuery(booksQuery);
  const qc = useQueryClient();
  const navigate = useNavigate();
  const [bookId, setBookId] = useState("");
  const [borrowedAt, setBorrowedAt] = useState(today());
  const [dueDate, setDueDate] = useState(plusDays(14));
  const [notes, setNotes] = useState("");
  const [errors, setErrors] = useState<Record<string, string>>({});

  const save = useMutation({
    mutationFn: async (v: z.infer<typeof schema>) => {
      if (!session) throw new Error("Nu ești autentificat.");
      const { error } = await supabase.from("loans").insert({ ...v, notes: v.notes || null, user_id: session.user.id });
      if (error) throw error;
    },
    onSuccess: async () => {
      await qc.invalidateQueries({ queryKey: ["readers"] });
      await qc.invalidateQueries({ queryKey: ["reader"] });
      toast.success("Împrumut înregistrat!");
      if (session) navigate({ to: "/cititori/$userId", params: { userId: session.user.id } });
    },
    onError: () => toast.error("Împrumutul nu a putut fi salvat. Încearcă din nou."),
  });

  function submit(e: React.FormEvent) {
    e.preventDefault();
    const r = schema.safeParse({ book_id: bookId, borrowed_at: borrowedAt, due_date: dueDate, notes });
    if (!r.success) {
      const errs: Record<string, string> = {};
      for (const i of r.error.issues) errs[String(i.path[0])] = i.message;
      setErrors(errs);
      return;
    }
    setErrors({});
    save.mutate(r.data);
  }

  return (
    <form onSubmit={submit} className="space-y-5 rounded-xl border bg-card p-6">
      <div className="space-y-2">
        <Label htmlFor="book">Carte</Label>
        <Select value={bookId} onValueChange={setBookId}>
          <SelectTrigger id="book" aria-label="Carte">
            <SelectValue placeholder={books.isLoading ? "Se încarcă..." : "Alege o carte"} />
          </SelectTrigger>
          <SelectContent>
            {books.data?.map((b) => (
              <SelectItem key={b.id} value={b.id}>{b.title} — {b.author}</SelectItem>
            ))}
          </SelectContent>
        </Select>
        {errors["book_id"] && <p className="text-sm text-destructive">{errors["book_id"]}</p>}
      </div>
      <div className="grid gap-4 sm:grid-cols-2">
        <div className="space-y-2">
          <Label htmlFor="borrowed">Data împrumutului</Label>
          <Input id="borrowed" type="date" value={borrowedAt} onChange={(e) => setBorrowedAt(e.target.value)} />
          {errors["borrowed_at"] && <p className="text-sm text-destructive">{errors["borrowed_at"]}</p>}
        </div>
        <div className="space-y-2">
          <Label htmlFor="due">Data returnării</Label>
          <Input id="due" type="date" value={dueDate} onChange={(e) => setDueDate(e.target.value)} />
          {errors["due_date"] && <p className="text-sm text-destructive">{errors["due_date"]}</p>}
        </div>
      </div>
      <div className="space-y-2">
        <Label htmlFor="notes">Observații (opțional)</Label>
        <Textarea id="notes" value={notes} onChange={(e) => setNotes(e.target.value)} placeholder="ex. starea cărții" />
        {errors["notes"] && <p className="text-sm text-destructive">{errors["notes"]}</p>}
      </div>
      <Button type="submit" className="w-full" disabled={save.isPending}>
        {save.isPending ? "Se salvează..." : "Înregistrează împrumutul"}
      </Button>
    </form>
  );
}
