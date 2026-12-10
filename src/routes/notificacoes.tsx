import { createFileRoute, Link } from "@tanstack/react-router";
import { Bell, CheckCheck } from "lucide-react";
import { toast } from "sonner";
import { PageHeader } from "@/components/AppShell";
import { useAuth } from "@/components/AuthProvider";
import { SignInGate } from "@/components/SignInGate";
import { supabase } from "@/integrations/supabase/client";
import { fmtDate, useNotifications, useRefresh } from "@/lib/community";
import { meta } from "@/lib/meta";

export const Route = createFileRoute("/notificacoes")({
  head: () => meta("Notificações", "Atualizações sobre comunicados, cursos, prazos e avaliações."),
  component: Notificacoes,
});

function Notificacoes() {
  const { user } = useAuth();
  const refresh = useRefresh();
  const { data: items = [], isLoading, isError } = useNotifications(!!user);

  if (!user) return <SignInGate title="Notificações" />;

  async function markRead(id: string) {
    if (!user) return;
    const { error } = await supabase
      .from("user_notifications")
      .update({ read: true })
      .eq("id", id)
      .eq("user_id", user.id);
    if (!error) void refresh("notifications");
  }

  async function markAllRead() {
    if (!user) return;
    const { error } = await supabase
      .from("user_notifications")
      .update({ read: true })
      .eq("user_id", user.id)
      .eq("read", false);
    if (error) {
      toast.error("Não foi possível atualizar as notificações.");
      return;
    }
    void refresh("notifications");
  }

  const hasUnread = items.some((n) => !n.read);

  return (
    <div className="max-w-3xl">
      <PageHeader
        eyebrow="Geral"
        title="Notificações"
        desc="Tudo o que é novo para você."
        action={
          hasUnread ? (
            <button className="btn btn-ghost" onClick={() => void markAllRead()}>
              <CheckCheck className="h-4 w-4" /> Marcar todas como lidas
            </button>
          ) : undefined
        }
      />
      {isLoading ? (
        <div className="card-surface p-6 text-sm text-muted-foreground">
          Carregando notificações…
        </div>
      ) : isError ? (
        <div className="card-surface p-6 text-sm text-destructive">
          Não foi possível carregar suas notificações.
        </div>
      ) : items.length === 0 ? (
        <div className="card-surface p-6 text-sm text-muted-foreground">
          Você não possui notificações no momento. Ao se inscrever em treinamentos, seus lembretes
          aparecerão aqui.
        </div>
      ) : (
        <div className="card-surface divide-y">
          {items.map((n) => (
            <Link
              key={n.id}
              to={n.to_path}
              onClick={() => void markRead(n.id)}
              className={`flex items-center gap-4 p-4 hover:bg-muted ${n.read ? "" : "bg-teal-soft/50"}`}
            >
              <span
                className={`grid h-9 w-9 shrink-0 place-items-center rounded-full ${n.read ? "bg-muted text-muted-foreground" : "bg-primary text-primary-foreground"}`}
              >
                <Bell className="h-4 w-4" />
              </span>
              <div className="min-w-0 flex-1">
                <p className={n.read ? "" : "font-bold"}>{n.text}</p>
                <p className="text-xs text-muted-foreground">{fmtDate(n.created_at)}</p>
              </div>
              {!n.read && <span className="h-2.5 w-2.5 shrink-0 rounded-full bg-coral" />}
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
