import { createFileRoute } from "@tanstack/react-router";
import { useMemo, useState } from "react";
import { ChevronLeft, ChevronRight, MapPin, Monitor, User } from "lucide-react";
import { toast } from "sonner";
import { PageHeader } from "@/components/AppShell";
import { meta } from "@/lib/meta";
import { usePersisted, seedTrainings, seedNotifications, uid, type Training, type Notification } from "@/lib/store";

export const Route = createFileRoute("/calendario")({
  head: () => meta("Calendário de Treinamentos", "Agenda de treinamentos, cursos e eventos com inscrição e lembretes."),
  component: Calendario,
});

function Calendario() {
  const [trainings, setTrainings] = usePersisted<Training[]>("trainings", seedTrainings);
  const [, setNotifs] = usePersisted<Notification[]>("notifications", seedNotifications);
  const [month, setMonth] = useState(() => { const d = new Date(); return new Date(d.getFullYear(), d.getMonth(), 1); });
  const [selected, setSelected] = useState<string | null>(null);

  const days = useMemo(() => {
    const start = new Date(month); start.setDate(1 - month.getDay());
    return Array.from({ length: 42 }, (_, i) => { const d = new Date(start); d.setDate(start.getDate() + i); return d; });
  }, [month]);
  const key = (d: Date) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
  const list = trainings.filter((t) => !selected || t.date === selected).sort((a, b) => a.date.localeCompare(b.date));

  function toggle(t: Training) {
    setTrainings((p) => p.map((x) => x.id === t.id ? { ...x, enrolled: !x.enrolled } : x));
    if (!t.enrolled) {
      setNotifs((p) => [{ id: uid(), text: `Inscrição confirmada: ${t.title} em ${new Date(t.date + "T12:00").toLocaleDateString("pt-BR")}`, date: new Date().toISOString().slice(0, 10), read: false, to: "/calendario" }, ...p]);
      toast.success("Inscrição confirmada! Você receberá um lembrete.");
    } else toast("Inscrição cancelada");
  }

  return (
    <div>
      <PageHeader eyebrow="Comunicação" title="Calendário de Treinamentos" desc="Veja os próximos cursos, inscreva-se e receba notificações." />
      <div className="grid gap-6 lg:grid-cols-[1.2fr_1fr]">
        <div className="card-surface p-5">
          <div className="mb-4 flex items-center justify-between">
            <button className="btn btn-ghost !p-2" onClick={() => setMonth(new Date(month.getFullYear(), month.getMonth() - 1, 1))} aria-label="Mês anterior"><ChevronLeft className="h-4 w-4" /></button>
            <h2 className="font-bold capitalize text-navy">{month.toLocaleDateString("pt-BR", { month: "long", year: "numeric" })}</h2>
            <button className="btn btn-ghost !p-2" onClick={() => setMonth(new Date(month.getFullYear(), month.getMonth() + 1, 1))} aria-label="Próximo mês"><ChevronRight className="h-4 w-4" /></button>
          </div>
          <div className="grid grid-cols-7 gap-1 text-center text-xs font-bold text-muted-foreground">{["D", "S", "T", "Q", "Q", "S", "S"].map((d, i) => <div key={i} className="py-1">{d}</div>)}</div>
          <div className="grid grid-cols-7 gap-1">
            {days.map((d) => {
              const k = key(d); const has = trainings.filter((t) => t.date === k); const other = d.getMonth() !== month.getMonth();
              return (
                <button key={k} onClick={() => setSelected(selected === k ? null : k)}
                  className={`flex aspect-square flex-col items-center justify-center rounded-lg text-sm transition ${selected === k ? "bg-primary text-primary-foreground" : has.length ? "bg-coral-soft font-bold text-coral" : "hover:bg-muted"} ${other ? "opacity-40" : ""}`}>
                  {d.getDate()}
                  {has.length > 0 && <span className="mt-0.5 h-1.5 w-1.5 rounded-full bg-current" />}
                </button>
              );
            })}
          </div>
          {selected && <button className="mt-3 text-sm font-bold text-primary-strong" onClick={() => setSelected(null)}>Mostrar todos</button>}
        </div>
        <div className="space-y-3">
          {list.length === 0 && <p className="card-surface p-5 text-sm text-muted-foreground">Nenhum treinamento nesta data.</p>}
          {list.map((t) => (
            <div key={t.id} className="card-surface p-4">
              <p className="text-xs font-bold text-coral">{new Date(t.date + "T12:00").toLocaleDateString("pt-BR", { weekday: "long", day: "2-digit", month: "long" })} · {t.time}</p>
              <h3 className="mt-1 font-bold text-navy">{t.title}</h3>
              <div className="mt-2 flex flex-wrap gap-3 text-xs text-muted-foreground">
                <span className="flex items-center gap-1">{t.mode === "Online" ? <Monitor className="h-3.5 w-3.5" /> : <MapPin className="h-3.5 w-3.5" />}{t.mode}</span>
                <span className="flex items-center gap-1"><User className="h-3.5 w-3.5" />{t.instructor}</span>
                <span>{t.seats} vagas</span>
              </div>
              <button onClick={() => toggle(t)} className={`btn mt-3 !py-1.5 ${t.enrolled ? "btn-ghost" : "btn-primary"}`}>{t.enrolled ? "Inscrito ✓ (cancelar)" : "Inscrever-se"}</button>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
