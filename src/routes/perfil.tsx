import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { LogOut } from "lucide-react";
import { toast } from "sonner";
import { PageHeader } from "@/components/AppShell";
import { useAuth } from "@/components/AuthProvider";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { meta } from "@/lib/meta";

export const Route = createFileRoute("/perfil")({
  head: () => meta("Meu perfil", "Gerencie seu nome, cargo e equipe no PeopleHub."),
  component: Profile,
});

function Profile() {
  const { user, profile, ready, isRH, refreshProfile } = useAuth();
  const navigate = useNavigate();
  const [name, setName] = useState("");
  const [job, setJob] = useState("");
  const [team, setTeam] = useState("");
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    setName(profile?.display_name ?? "");
    setJob(profile?.job_title ?? "");
    setTeam(profile?.team ?? "");
  }, [profile]);

  if (!ready) return <p className="text-sm text-muted-foreground">Carregando…</p>;
  if (!user)
    return (
      <div className="card-surface mx-auto max-w-md p-8 text-center">
        <h1 className="text-2xl font-bold text-navy">Meu perfil</h1>
        <p className="mt-2 text-sm text-muted-foreground">
          Entre na sua conta para gerenciar seu nome, cargo e equipe.
        </p>
        <Button className="mt-4" asChild>
          <Link to="/auth">Entrar para editar perfil</Link>
        </Button>
      </div>
    );

  async function save(e: React.FormEvent) {
    e.preventDefault();
    if (!user) return;
    setBusy(true);
    const { error } = await supabase
      .from("profiles")
      .update({ display_name: name.trim(), job_title: job.trim(), team: team.trim() })
      .eq("id", user.id);
    if (error) toast.error("Não foi possível salvar.");
    else {
      await refreshProfile();
      toast.success("Perfil salvo.");
    }
    setBusy(false);
  }

  async function signOut() {
    await supabase.auth.signOut();
    toast.success("Você saiu da sua conta.");
    await navigate({ to: "/" });
  }

  return (
    <div className="max-w-lg">
      <PageHeader
        eyebrow="Conta"
        title="Meu perfil"
        desc="Mantenha seus dados atualizados para aparecer corretamente no portal."
      />
      <form onSubmit={save} className="card-surface space-y-4 p-6">
        <label className="block text-sm font-semibold text-navy">
          Nome
          <input
            required
            maxLength={100}
            className="field mt-1"
            value={name}
            onChange={(e) => setName(e.target.value)}
          />
        </label>
        <label className="block text-sm font-semibold text-navy">
          Cargo
          <input
            maxLength={100}
            className="field mt-1"
            value={job}
            onChange={(e) => setJob(e.target.value)}
          />
        </label>
        <label className="block text-sm font-semibold text-navy">
          Equipe
          <input
            maxLength={100}
            className="field mt-1"
            value={team}
            onChange={(e) => setTeam(e.target.value)}
          />
        </label>
        <div className="flex flex-wrap items-center gap-2 text-sm text-muted-foreground">
          <span>{user.email}</span>
          {isRH && (
            <span className="rounded-full bg-coral-soft px-2 py-0.5 text-xs font-bold text-coral">
              Perfil RH
            </span>
          )}
        </div>
        <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
          <Button disabled={busy}>{busy ? "Salvando…" : "Salvar perfil"}</Button>
          <Button type="button" variant="outline" onClick={() => void signOut()}>
            <LogOut className="h-4 w-4" /> Sair da conta
          </Button>
        </div>
      </form>
    </div>
  );
}
