import { Link, useRouter } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { toast } from "sonner";
import { lovable } from "@/integrations/lovable-client";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";

export function SignInButtons({ size = "default" }: { size?: "default" | "lg" }) {
  const router = useRouter();
  const opts = { callbackURL: "/users", errorCallbackURL: "/auth", locale: "ro" };
  return (
    <div className="flex flex-wrap gap-2">
      <Button
        size={size}
        variant="outline"
        onClick={async () => {
          const { error } = await lovable.auth.signIn(opts);
          if (error) toast.error("Autentificarea nu a reușit.");
          else await router.invalidate();
        }}
      >
        Autentificare
      </Button>
      <Button
        size={size}
        onClick={async () => {
          const { error } = await lovable.auth.signUp(opts);
          if (error) toast.error("Înregistrarea nu a reușit.");
          else await router.invalidate();
        }}
      >
        Creează cont
      </Button>
    </div>
  );
}

export function UserMenu() {
  const router = useRouter();
  const { data: session } = lovable.auth.useSession();
  const { data: profile } = useQuery({
    queryKey: ["reader-name", session?.user.id],
    enabled: !!session,
    queryFn: async () => {
      if (!session) return null;
      const { data, error } = await supabase.from("profiles").select("display_name").eq("user_id", session.user.id).maybeSingle();
      if (error) throw error;
      return data;
    },
  });
  if (!session) return <Button size="sm" asChild><Link to="/auth">Autentificare</Link></Button>;
  const label = profile?.display_name ?? session.user.name ?? session.user.email ?? "Cititor";
  return (
    <div className="flex items-center gap-2">
      <span className="hidden max-w-40 truncate text-sm text-muted-foreground md:inline">{label}</span>
      <Button
        variant="ghost"
        size="sm"
        onClick={() => {
          const { error } = lovable.auth.openAccount({ locale: "ro" });
          if (error) toast.error("Contul nu a putut fi deschis.");
        }}
      >
        Contul meu
      </Button>
      <Button
        variant="outline"
        size="sm"
        onClick={async () => {
          const { error } = await lovable.auth.signOut({ callbackURL: "/" });
          if (error) toast.error("Deconectarea nu a reușit.");
          else await router.invalidate();
        }}
      >
        Deconectare
      </Button>
    </div>
  );
}

export function RequireSignIn({ children }: { children: React.ReactNode }) {
  const { data: session } = lovable.auth.useSession();
  if (session) return <>{children}</>;
  return (
    <div className="mx-auto max-w-md rounded-xl border bg-card p-8 text-center">
      <h2 className="font-display text-2xl">Intră în cont</h2>
      <p className="mt-2 text-sm text-muted-foreground">
        Această pagină este disponibilă doar cititorilor înregistrați.
      </p>
      <div className="mt-6 flex justify-center">
        <SignInButtons />
      </div>
    </div>
  );
}
