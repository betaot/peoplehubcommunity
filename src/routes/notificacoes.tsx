import { createFileRoute, Link } from "@tanstack/react-router";
import { Bell, CheckCheck } from "lucide-react";
import { PageHeader } from "@/components/AppShell";
import { meta } from "@/lib/meta";
import { usePersisted, seedNotifications, type Notification } from "@/lib/store";

export const Route = createFileRoute("/notificacoes")({
  head: () => meta("Notificações", "Atualizações sobre comunicados, cursos, prazos e avaliações."),
  component: Notificacoes,
});

function Notificacoes() {
  const [items, setItems] = usePersisted<Notification[]>("notifications", seedNotifications);
  return (
    <div className="max-w-3xl">
      <PageHeader eyebrow="Geral" title="Notificações" desc="Tudo o que é novo para você."
        action={<button className="btn btn-ghost" onClick={() => setItems((p) => p.map((n) => ({ ...n, read: true })))}><CheckCheck className="h-4 w-4" /> Marcar todas como lidas</button>} />
      <div className="card-surface divide-y">
        {items.map((n) => (
          <Link key={n.id} to={n.to} onClick={() => setItems((p) => p.map((x) => x.id === n.id ? { ...x, read: true } : x))}
            className={`flex items-center gap-4 p-4 hover:bg-muted ${n.read ? "" : "bg-teal-soft/50"}`}>
            <span className={`grid h-9 w-9 place-items-center rounded-full ${n.read ? "bg-muted text-muted-foreground" : "bg-primary text-primary-foreground"}`}><Bell className="h-4 w-4" /></span>
            <div className="flex-1"><p className={n.read ? "" : "font-bold"}>{n.text}</p><p className="text-xs text-muted-foreground">{new Date(n.date + "T12:00").toLocaleDateString("pt-BR")}</p></div>
            {!n.read && <span className="h-2.5 w-2.5 rounded-full bg-coral" />}
          </Link>
        ))}
      </div>
    </div>
  );
}
