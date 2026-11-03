import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { Pin, Plus, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { PageHeader } from "@/components/AppShell";
import { meta } from "@/lib/meta";
import { usePersisted, seedNotices, seedNotifications, uid, type Notice, type Notification } from "@/lib/store";

export const Route = createFileRoute("/avisos")({
  head: () => meta("Quadro de Avisos", "Comunicados importantes, eventos internos, prazos, campanhas e materiais de apoio."),
  component: Avisos,
});

const TYPES: Notice["type"][] = ["Comunicado", "Evento", "Prazo", "Campanha", "Material"];

function Avisos() {
  const [notices, setNotices] = usePersisted<Notice[]>("notices", seedNotices);
  const [, setNotifs] = usePersisted<Notification[]>("notifications", seedNotifications);
  const [filter, setFilter] = useState<string>("Todos");
  const [form, setForm] = useState(false);
  const [draft, setDraft] = useState({ title: "", body: "", type: "Comunicado" as Notice["type"] });

  const list = [...notices].filter((n) => filter === "Todos" || n.type === filter).sort((a, b) => Number(!!b.pinned) - Number(!!a.pinned) || b.date.localeCompare(a.date));

  function publish(e: React.FormEvent) {
    e.preventDefault();
    if (!draft.title.trim() || !draft.body.trim()) return;
    const n: Notice = { id: uid(), ...draft, date: new Date().toISOString().slice(0, 10) };
    setNotices((p) => [n, ...p]);
    setNotifs((p) => [{ id: uid(), text: `Novo ${n.type.toLowerCase()}: ${n.title}`, date: n.date, read: false, to: "/avisos" }, ...p]);
    setDraft({ title: "", body: "", type: "Comunicado" });
    setForm(false);
    toast.success("Aviso publicado e colaboradores notificados");
  }

  return (
    <div>
      <PageHeader eyebrow="Comunicação" title="Quadro de Avisos" desc="Comunicados, eventos, prazos, campanhas e materiais de apoio para toda a empresa."
        action={<button className="btn btn-coral" onClick={() => setForm(!form)}><Plus className="h-4 w-4" /> Novo aviso</button>} />

      {form && (
        <form onSubmit={publish} className="card-surface mb-6 grid gap-3 p-5">
          <input className="field" placeholder="Título" value={draft.title} onChange={(e) => setDraft({ ...draft, title: e.target.value })} />
          <textarea className="field" rows={3} placeholder="Mensagem" value={draft.body} onChange={(e) => setDraft({ ...draft, body: e.target.value })} />
          <div className="flex flex-wrap gap-3">
            <select className="field !w-auto" value={draft.type} onChange={(e) => setDraft({ ...draft, type: e.target.value as Notice["type"] })}>{TYPES.map((t) => <option key={t}>{t}</option>)}</select>
            <button className="btn btn-primary">Publicar</button>
          </div>
        </form>
      )}

      <div className="mb-5 flex flex-wrap gap-2">
        {["Todos", ...TYPES].map((t) => (
          <button key={t} onClick={() => setFilter(t)} className={`btn !py-1.5 ${filter === t ? "btn-primary" : "btn-ghost"}`}>{t}</button>
        ))}
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        {list.map((n) => (
          <article key={n.id} className={`card-surface p-5 ${n.pinned ? "ring-2 ring-coral/40" : ""}`}>
            <div className="flex items-center justify-between">
              <span className="rounded-full bg-teal-soft px-2.5 py-0.5 text-xs font-bold text-primary-strong">{n.type}</span>
              <div className="flex items-center gap-1">
                <button aria-label="Fixar" onClick={() => setNotices((p) => p.map((x) => x.id === n.id ? { ...x, pinned: !x.pinned } : x))} className={`rounded p-1.5 hover:bg-muted ${n.pinned ? "text-coral" : "text-muted-foreground"}`}><Pin className="h-4 w-4" /></button>
                <button aria-label="Excluir" onClick={() => setNotices((p) => p.filter((x) => x.id !== n.id))} className="rounded p-1.5 text-muted-foreground hover:bg-muted"><Trash2 className="h-4 w-4" /></button>
              </div>
            </div>
            <h3 className="mt-3 text-lg font-bold text-navy">{n.title}</h3>
            <p className="mt-1 text-sm text-muted-foreground">{n.body}</p>
            <p className="mt-3 text-xs text-muted-foreground">{new Date(n.date + "T12:00").toLocaleDateString("pt-BR")}</p>
          </article>
        ))}
      </div>
    </div>
  );
}
