import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowRight, BookOpen, CalendarCheck, Check, ClipboardList, Users } from "lucide-react";
import { Button } from "@/components/ui/button";
import { pageMeta } from "@/lib/page-meta";

export const Route = createFileRoute("/")({
  head: () => pageMeta("Biblioteca ta, organizată", "BiblioFlow simplifică împrumuturile de cărți, termenele de returnare și evidența membrilor bibliotecii."),
  component: Index,
});

const steps = [
  { icon: Users, title: "Un cont. O comunitate.", text: "Creează-ți contul și intră în comunitatea bibliotecii. Toate împrumuturile tale, într-un singur loc." },
  { icon: BookOpen, title: "Următoarea ta lectură", text: "Alege o carte, stabilește termenul de returnare și înregistrează împrumutul în câteva clicuri." },
  { icon: CalendarCheck, title: "Nimic uitat pe raft", text: "Vezi ce este activ, întârziat sau returnat. O evidență clară, fără foi și liste pierdute." },
];

function Index() {
  return (
    <div className="space-y-16">
      <section className="grid items-center gap-10 pb-6 pt-3 lg:grid-cols-[1.15fr_1fr]">
        <div>
          <span className="inline-flex items-center gap-2 rounded-full border bg-secondary px-3 py-1.5 text-xs font-semibold text-primary"><span className="h-1.5 w-1.5 rounded-full bg-primary" /> Biblioteca ta, într-un singur loc</span>
          <h1 className="mt-6 text-4xl font-extrabold leading-[1.12] tracking-tight sm:text-5xl lg:text-6xl">Poveștile circulă.<br /><span className="text-primary">Totul rămâne<br />organizat.</span></h1>
          <p className="mt-6 max-w-lg text-base leading-relaxed text-muted-foreground sm:text-lg">De la prima pagină până la returnare, BiblioFlow ține evidența cărților și a oamenilor care le citesc. Simplu, clar și fără hârtii.</p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Button size="lg" asChild><Link to="/borrow">Împrumută o carte <ArrowRight className="size-4" /></Link></Button>
            <Button size="lg" variant="outline" asChild><Link to="/users">Utilizatori & Împrumuturi</Link></Button>
          </div>
          <Link to="/auth" className="mt-5 inline-block text-sm text-muted-foreground underline decoration-border underline-offset-4 hover:text-primary">Autentificare / Înregistrare →</Link>
          <div className="mt-7 flex flex-wrap gap-x-5 gap-y-2 text-xs text-muted-foreground"><span className="flex items-center gap-1.5"><Check className="size-3.5 text-primary" /> Împrumuturi salvate în siguranță</span><span className="flex items-center gap-1.5"><Check className="size-3.5 text-primary" /> Ușor de folosit</span></div>
        </div>
        <div className="relative rounded-3xl border bg-secondary/60 p-5 sm:p-9">
          <div className="mb-5 flex items-center justify-between text-xs font-medium text-primary"><span className="flex items-center gap-2"><ClipboardList className="size-4" /> O bibliotecă în mișcare</span><span>BiblioFlow</span></div>
          <div className="rounded-2xl border bg-card p-5 shadow-sm sm:p-7">
            <div className="flex items-center gap-3"><span className="rounded-xl bg-secondary p-3 text-primary"><BookOpen className="size-6" /></span><div><p className="font-semibold">Fiecare carte are o poveste.</p><p className="mt-1 text-xs text-muted-foreground">Noi avem grijă de traseul ei.</p></div></div>
            <div className="my-7 flex h-36 items-end justify-center gap-2 border-b-4 border-primary/20 px-4" aria-hidden="true">
              {[['M',80], ['B',100], ['L',90], ['C',115], ['R',85], ['P',105]].map(([letter,height],i) => <div key={letter} style={{height: `${height}px`}} className={`flex w-9 items-center justify-center rounded-t-md text-xs font-semibold ${i % 2 === 0 ? 'bg-primary text-primary-foreground' : 'bg-secondary text-secondary-foreground'}`}><span className="-rotate-90">{letter}</span></div>)}
            </div>
            <div className="space-y-3 text-sm"><div className="flex justify-between gap-3"><span className="text-muted-foreground">Alegi o carte</span><span className="text-primary">01</span></div><div className="flex justify-between gap-3"><span className="text-muted-foreground">Înregistrezi împrumutul</span><span className="text-primary">02</span></div><div className="flex justify-between gap-3"><span className="text-muted-foreground">Citești. Returnezi. Repeți.</span><span className="text-primary">03</span></div></div>
          </div>
          <div className="mt-4 flex items-center gap-2 text-xs text-primary"><Check className="size-4" /> Cărți, cititori și termene. Conectate.</div>
        </div>
      </section>
      <section>
        <div className="mb-7 flex flex-wrap items-end justify-between gap-3"><div><p className="text-xs font-semibold uppercase tracking-widest text-primary">Gândit pentru oameni</p><h2 className="mt-2 text-2xl font-bold tracking-tight sm:text-3xl">Mai mult timp pentru citit.</h2></div><p className="text-sm text-muted-foreground">Trei pași. Totul în ordine.</p></div>
        <div className="grid gap-5 md:grid-cols-3">{steps.map((s,i) => <div key={s.title} className="rounded-2xl border bg-card p-7"><div className="flex items-center justify-between"><s.icon className="size-6 text-primary" /><span className="text-xs text-muted-foreground">0{i+1}</span></div><h3 className="mt-6 text-lg font-semibold">{s.title}</h3><p className="mt-3 text-sm leading-relaxed text-muted-foreground">{s.text}</p></div>)}</div>
      </section>
      <section className="flex flex-wrap items-center justify-between gap-6 rounded-2xl border bg-secondary p-7 sm:p-9"><div><h2 className="text-2xl font-bold tracking-tight">O nouă carte te așteaptă.</h2><p className="mt-2 text-sm text-muted-foreground">Intră în cont și începe următoarea lectură.</p></div><Button asChild><Link to="/auth">Intră în BiblioFlow <ArrowRight className="size-4" /></Link></Button></section>
    </div>
  );
}
