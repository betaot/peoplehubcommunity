import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";
import { meta } from "@/lib/meta";
export const Route = createFileRoute("/reset-password")({
  head: () => meta("Redefinir senha", "Defina uma nova senha para sua conta PeopleHub."),
  component: Reset,
});
function Reset() {
  const [recovery, setRecovery] = useState(false);
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [done, setDone] = useState(false);
  const [busy, setBusy] = useState(false);
  useEffect(() => {
    setRecovery(new URLSearchParams(window.location.hash.slice(1)).get("type") === "recovery");
  }, []);
  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (password !== confirm) {
      toast.error("As senhas precisam ser iguais.");
      return;
    }
    setBusy(true);
    const { error } = await supabase.auth.updateUser({ password });
    if (error) toast.error("Link inválido ou expirado. Solicite outro link.");
    else setDone(true);
    setBusy(false);
  }
  return (
    <div className="mx-auto max-w-md card-surface p-6 space-y-4">
      <h1 className="text-2xl font-bold text-navy sm:text-3xl">Redefinir senha</h1>
      {done ? (
        <div className="space-y-4">
          <p className="text-sm text-muted-foreground">Senha atualizada com sucesso.</p>
          <Button asChild>
            <Link to="/auth">Entrar</Link>
          </Button>
        </div>
      ) : recovery ? (
        <form onSubmit={submit} className="space-y-4">
          <label className="block text-sm font-semibold text-navy">
            Nova senha
            <input
              type="password"
              required
              minLength={8}
              className="field mt-1"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />
          </label>
          <label className="block text-sm font-semibold text-navy">
            Confirmar senha
            <input
              type="password"
              required
              minLength={8}
              className="field mt-1"
              value={confirm}
              onChange={(e) => setConfirm(e.target.value)}
            />
          </label>
          <Button className="w-full" disabled={busy}>
            {busy ? "Salvando…" : "Salvar nova senha"}
          </Button>
        </form>
      ) : (
        <div className="space-y-4">
          <p className="text-sm text-muted-foreground">
            Abra o link de recuperação enviado ao seu e-mail.
          </p>
          <Button asChild variant="outline">
            <Link to="/auth">Solicitar novo link</Link>
          </Button>
        </div>
      )}
    </div>
  );
}
