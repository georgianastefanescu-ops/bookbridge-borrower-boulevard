import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import {
  Outlet,
  Link,
  createRootRouteWithContext,
  useRouter,
  HeadContent,
  Scripts,
  type ErrorComponentProps,
} from "@tanstack/react-router";
import { useEffect, type ReactNode } from "react";

import { AuthSessionProvider } from "@lovable.dev/lovable-auth-js";
import { createServerFn } from "@tanstack/react-start";
import { lovable } from "@/integrations/lovable-client";
import { Toaster } from "@/components/ui/sonner";
import { UserMenu } from "@/components/auth-buttons";
import appCss from "../styles.css?url";

const getClientSessionFn = createServerFn({ method: "GET" }).handler(async () => {
  const { getRequest, setResponseHeader } = await import("@tanstack/react-start/server");
  const { lovable: lovableServer } = await import("@/integrations/lovable.server");
  setResponseHeader("Cache-Control", "private, no-store");
  const request = getRequest();
  return request ? lovableServer.auth.getClientSession({ request }) : null;
});
import { reportLovableError } from "../lib/lovable-error-reporting";

function NotFoundComponent() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-background px-4">
      <div className="max-w-md text-center">
        <h1 className="text-7xl font-bold text-foreground">404</h1>
        <h2 className="mt-4 text-xl font-semibold text-foreground">Pagina nu a fost găsită</h2>
        <p className="mt-2 text-sm text-muted-foreground">
          Pagina căutată nu există sau a fost mutată.
        </p>
        <div className="mt-6">
          <Link
            to="/"
            className="inline-flex items-center justify-center rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary/90"
          >
            Înapoi acasă
          </Link>
        </div>
      </div>
    </div>
  );
}

function ErrorComponent({ error, reset }: ErrorComponentProps) {
  console.error(error);
  const router = useRouter();
  useEffect(() => {
    reportLovableError(error, { boundary: "tanstack_root_error_component" });
  }, [error]);

  return (
    <div className="flex min-h-screen items-center justify-center bg-background px-4">
      <div className="max-w-md text-center">
        <h1 className="text-xl font-semibold tracking-tight text-foreground">
          Pagina nu a putut fi încărcată
        </h1>
        <p className="mt-2 text-sm text-muted-foreground">
          A apărut o problemă. Încearcă din nou sau revino la pagina principală.
        </p>
        <div className="mt-6 flex flex-wrap justify-center gap-2">
          <button
            onClick={() => {
              router.invalidate();
              reset();
            }}
            className="inline-flex items-center justify-center rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary/90"
          >
            Încearcă din nou
          </button>
          <a
            href="/"
            className="inline-flex items-center justify-center rounded-md border border-input bg-background px-4 py-2 text-sm font-medium text-foreground transition-colors hover:bg-accent"
          >
            Înapoi acasă
          </a>
        </div>
      </div>
    </div>
  );
}

export const Route = createRootRouteWithContext<{ queryClient: QueryClient }>()({
  headers: () => ({ "Cache-Control": "private, no-store" }),
  beforeLoad: async () => ({
    session: await getClientSessionFn().catch((error) => {
      console.error("Failed to load the session", error);
      return null;
    }),
  }),
  head: () => ({
    // Replace these placeholders with the app's name and description when first building the app.
    // Each content route, / included, must still set its own head(). Never add og:image or
    // twitter:image here: every page without its own would inherit the root's preview image.
    meta: [
      { charSet: "utf-8" },
      { name: "viewport", content: "width=device-width, initial-scale=1" },
      { title: "BiblioFlow — biblioteca ta, organizată" },
      { name: "description", content: "Împrumută cărți din biblioteca comunității și vezi cine ce citește." },
      { name: "author", content: "Lovable" },
      { property: "og:title", content: "BiblioFlow — biblioteca ta, organizată" },
      { property: "og:description", content: "Împrumută cărți din biblioteca comunității și vezi cine ce citește." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
      { name: "twitter:site", content: "@Lovable" },
    ],
    links: [
      {
        rel: "stylesheet",
        href: appCss,
      },
      { rel: "preconnect", href: "https://fonts.googleapis.com" },
      { rel: "stylesheet", href: "https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800&display=swap" },
      { rel: "icon", href: "/favicon.ico", type: "image/x-icon" },
    ],
  }),
  shellComponent: RootShell,
  component: RootComponent,
  notFoundComponent: NotFoundComponent,
  errorComponent: ErrorComponent,
});

function RootShell({ children }: { children: ReactNode }) {
  return (
    <html lang="ro">
      <head>
        <HeadContent />
      </head>
      <body>
        {children}
        <Scripts />
      </body>
    </html>
  );
}

function RootComponent() {
  const { queryClient, session } = Route.useRouteContext();

  return (
    <QueryClientProvider client={queryClient}>
      <AuthSessionProvider client={lovable.auth} session={session}>
        <div className="min-h-screen">
          <header className="sticky top-0 z-40 border-b bg-card/95 backdrop-blur">
            <div className="mx-auto grid max-w-6xl grid-cols-[minmax(0,1fr)_auto] items-center gap-3 px-4 py-4 lg:flex lg:justify-between lg:px-6">
              <Link to="/" className="min-w-0 text-2xl font-extrabold tracking-tight text-primary">Biblio<span className="text-foreground">Flow</span></Link>
              <nav aria-label="Navigare principală" className="col-span-2 row-start-2 flex flex-wrap gap-1 text-xs font-medium sm:text-sm lg:row-auto">
                {([["/", "Acasă"], ["/borrow", "Împrumută o carte"], ["/users", "Utilizatori & Împrumuturi"], ["/auth", "Cont"]] as const).map(([to, label]) => (
                  <Link key={to} to={to} activeOptions={{ exact: true }} className="rounded-md px-3 py-2 text-muted-foreground hover:bg-accent hover:text-foreground" activeProps={{ className: "bg-accent text-foreground" }}>{label}</Link>
                ))}
              </nav>
              <UserMenu />
            </div>
          </header>
          <main className="mx-auto max-w-6xl px-4 py-10 sm:px-6 sm:py-14">
            {/* Required: nested routes render here. */}
            <Outlet />
          </main>
          <footer className="mx-auto flex max-w-6xl flex-wrap justify-between gap-3 border-t px-6 py-6 text-xs text-muted-foreground"><span>BiblioFlow · Mai puțină evidență. Mai multă lectură.</span><span>Biblioteca comunității tale</span></footer>
        </div>
        <Toaster />
      </AuthSessionProvider>
    </QueryClientProvider>
  );
}
