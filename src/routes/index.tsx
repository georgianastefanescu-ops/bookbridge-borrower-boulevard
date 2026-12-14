import { createFileRoute, Link } from "@tanstack/react-router";
import { BookOpen, ClipboardList, Users } from "lucide-react";
import { lovable } from "@/integrations/lovable-client";
import { SignInButtons } from "@/components/auth-buttons";
import { Button } from "@/components/ui/button";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Raftul — bibliotecă de împrumut" },
      { name: "description", content: "Împrumută cărți din biblioteca comunității și vezi cine ce citește." },
      { property: "og:title", content: "Raftul — bibliotecă de împrumut" },
      { property: "og:description", content: "Împrumută cărți din biblioteca comunității și vezi cine ce citește." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Index,
});

const steps = [
  { icon: Users, title: "Creează un cont", text: "Înregistrează-te în câteva secunde și devii cititor al bibliotecii." },
  { icon: ClipboardList, title: "Împrumută o carte", text: "Alege titlul din catalog, stabilește data returnării și gata." },
  { icon: BookOpen, title: "Vezi cine ce citește", text: "Lista cititorilor arată, pentru fiecare, cărțile împrumutate." },
];

function Index() {
  const { data: session } = lovable.auth.useSession();
  return (
    <div className="space-y-16">
      <section className="grid items-center gap-10 py-8 md:grid-cols-[1.3fr_1fr]">
        <div>
          <p className="text-sm font-semibold uppercase tracking-widest text-highlight">Biblioteca comunității</p>
          <h1 className="mt-3 font-display text-5xl font-bold leading-tight md:text-6xl">
            Cărțile bune merită să circule.
          </h1>
          <p className="mt-5 max-w-xl text-lg text-muted-foreground">
            Raftul ține evidența împrumuturilor: cine a luat ce carte, de când și până când trebuie adusă înapoi.
          </p>
          <div className="mt-8">
            {session ? (
              <div className="flex flex-wrap gap-2">
                <Button size="lg" asChild><Link to="/imprumuta">Împrumută o carte</Link></Button>
                <Button size="lg" variant="outline" asChild><Link to="/cititori">Vezi cititorii</Link></Button>
              </div>
            ) : (
              <SignInButtons size="lg" />
            )}
          </div>
        </div>
        <div aria-hidden className="hidden h-72 items-end justify-center gap-2 rounded-2xl border bg-card p-8 md:flex">
          {[60, 85, 70, 95, 55, 80, 90, 65].map((h, i) => (
            <div key={i} style={{ height: `${h}%` }} className={`w-8 rounded-t-sm ${i % 3 === 0 ? "bg-primary" : i % 3 === 1 ? "bg-highlight" : "bg-secondary-foreground/70"}`} />
          ))}
        </div>
      </section>
      <section className="grid gap-6 md:grid-cols-3">
        {steps.map((s) => (
          <div key={s.title} className="rounded-xl border bg-card p-6">
            <s.icon className="h-6 w-6 text-primary" />
            <h2 className="mt-4 font-display text-xl font-semibold">{s.title}</h2>
            <p className="mt-2 text-sm text-muted-foreground">{s.text}</p>
          </div>
        ))}
      </section>
    </div>
  );
}
