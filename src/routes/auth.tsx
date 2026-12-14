import { createFileRoute, Link, useRouter } from "@tanstack/react-router";
import { useState } from "react";
import { Mail, ShieldCheck } from "lucide-react";
import { z } from "zod";
import { lovable } from "@/integrations/lovable-client";
import { SignInButtons, UserMenu } from "@/components/auth-buttons";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { pageMeta } from "@/lib/page-meta";

export const Route = createFileRoute("/auth")({
  validateSearch: z.object({ error: z.string().optional(), error_description: z.string().optional() }),
  head: () => pageMeta("Contul tău", "Autentifică-te sau creează un cont pentru a împrumuta cărți cu BiblioFlow."),
  component: AuthPage,
});

function AuthPage() {
  const { data: session } = lovable.auth.useSession();
  const router = useRouter();
  const search = Route.useSearch();
  const [email, setEmail] = useState("");
  const [error, setError] = useState("");
  const [pending, setPending] = useState(false);
  async function submit(register: boolean) {
    if (!z.email().safeParse(email.trim()).success) { setError("Introdu o adresă de e-mail validă."); return; }
    const options = { callbackURL: "/users", errorCallbackURL: "/auth", loginMethod: "email" as const, loginHint: email.trim(), locale: "ro" };
    const request = register ? lovable.auth.signUp(options) : lovable.auth.signIn(options);
    setPending(true);
    setError("");
    try {
      const result = await request;
      if (result.error) setError("Autentificarea nu s-a încheiat. Încearcă din nou.");
      else await router.invalidate();
    } catch { setError("Conectarea nu a reușit. Verifică internetul și încearcă din nou."); }
    finally { setPending(false); }
  }
  return <div className="mx-auto max-w-md">
    <div className="mb-7 text-center"><span className="mx-auto flex size-12 items-center justify-center rounded-2xl bg-secondary text-primary"><Mail className="size-6" /></span><h1 className="mt-5 text-3xl font-bold tracking-tight">{session ? "Contul tău BiblioFlow" : "Bine ai venit în BiblioFlow"}</h1><p className="mt-3 text-sm leading-relaxed text-muted-foreground">{session ? "Ești conectat. Următoarea lectură e la un clic distanță." : "Biblioteca ta începe aici. Intră în cont sau alătură-te comunității."}</p></div>
    <div className="rounded-2xl border bg-card p-6 shadow-xs sm:p-8">
      {(error || search.error) && <div role="alert" className="mb-5 rounded-lg bg-destructive/10 p-3 text-sm text-destructive">{error || "Autentificarea nu s-a încheiat. Poți încerca din nou."}{search.error_description && <p className="mt-1">{search.error_description}</p>}</div>}
      {session ? <div className="space-y-6"><UserMenu /><Button asChild className="w-full"><Link to="/borrow">Împrumută o carte</Link></Button><Button asChild variant="outline" className="w-full"><Link to="/users">Utilizatori & Împrumuturi</Link></Button></div> : <>
        <form onSubmit={(e) => { e.preventDefault(); void submit(false); }} className="space-y-4">
          <div className="space-y-2"><Label htmlFor="email">Adresa de e-mail</Label><Input id="email" type="email" autoComplete="email" placeholder="nume@exemplu.ro" value={email} onChange={e => setEmail(e.target.value)} required /></div>
          <Button type="submit" className="w-full" disabled={pending}>{pending ? "Se conectează..." : "Autentificare cu e-mail"}</Button>
          <Button type="button" variant="outline" className="w-full" disabled={pending} onClick={() => { void submit(true); }}>Înregistrare cu e-mail</Button>
        </form>
        <div className="my-6 flex items-center gap-3 text-xs text-muted-foreground"><span className="h-px flex-1 bg-border" /> sau alege o altă metodă <span className="h-px flex-1 bg-border" /></div>
        <div className="flex justify-center"><SignInButtons /></div>
        <p className="mt-6 text-center text-xs leading-relaxed text-muted-foreground">Confirmarea prin cod și celelalte metode de conectare se deschid într-o pagină securizată.</p>
      </>}
    </div>
    <p className="mt-6 flex items-center justify-center gap-2 text-xs text-muted-foreground"><ShieldCheck className="size-4 text-primary" /> Datele tale sunt păstrate în siguranță.</p>
  </div>;
}
