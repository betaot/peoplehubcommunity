import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { HeartPulse, Phone, CalendarCheck, Wind, Clock, Send } from "lucide-react";
import { toast } from "sonner";
import { PageHeader } from "@/components/AppShell";
import { ChatBox } from "@/components/ChatBox";
import { useAuth } from "@/components/AuthProvider";
import { supabase } from "@/integrations/supabase/client";
import { fmtDate, useCareRequests, useRefresh } from "@/lib/community";
import { meta } from "@/lib/meta";

export const Route = createFileRoute("/bem-estar")({
  head: () =>
    meta(
      "Saúde e Bem-estar",
      "Acolhimento inicial por IA 24h, pausa respiratória e solicitação de atendimento ao RH.",
    ),
  component: BemEstar,
});

const SPECIALTIES = [
  "Psicologia (apoio emocional)",
  "Psicologia organizacional",
  "Nutrição",
  "Ergonomia e saúde física",
  "Outro acompanhamento",
] as const;

const STATUS_TONE: Record<string, string> = {
  "Aguardando confirmação": "bg-sand text-navy",
  Confirmado: "bg-teal-soft text-primary-strong",
  Concluído: "bg-primary text-primary-foreground",
  Cancelado: "bg-coral-soft text-coral",
};

function BemEstar() {
  const { user } = useAuth();
  const refresh = useRefresh();
  const {
    data: requests = [],
    isLoading: requestsLoading,
    isError: requestsError,
  } = useCareRequests(!!user);

  const [mood, setMood] = useState<number | null>(null);
  const [breath, setBreath] = useState(false);
  const [specialist, setSpecialist] = useState<string>(SPECIALTIES[0]);
  const [preferredTime, setPreferredTime] = useState("");
  const [note, setNote] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const todayMoodKey = `mood:${new Date().toISOString().slice(0, 10)}`;

  useEffect(() => {
    let active = true;
    if (!user) {
      setMood(null);
      return;
    }
    void supabase
      .from("user_state")
      .select("value")
      .eq("user_id", user.id)
      .eq("key", todayMoodKey)
      .maybeSingle()
      .then(({ data }) => {
        if (!active || !data?.value) return;
        const val = data.value as { mood?: unknown };
        if (typeof val.mood === "number") setMood(val.mood);
      });
    return () => {
      active = false;
    };
  }, [user, todayMoodKey]);

  async function selectMood(i: number) {
    setMood(i);
    if (user) {
      const { error } = await supabase
        .from("user_state")
        .upsert({ user_id: user.id, key: todayMoodKey, value: { mood: i } });
      if (error) {
        toast.error("Não foi possível salvar seu registro de humor.");
        return;
      }
    }
    toast.success("Humor registrado. Obrigado por compartilhar!");
  }

  const myRequests = user ? requests.filter((r) => r.user_id === user.id) : [];

  async function submitCareRequest(e: React.FormEvent) {
    e.preventDefault();
    if (!user || submitting) return;
    setSubmitting(true);
    const { error } = await supabase.from("care_requests").insert({
      user_id: user.id,
      specialist,
      preferred_time: preferredTime.trim(),
      note: note.trim(),
      status: "Aguardando confirmação",
    });
    setSubmitting(false);
    if (error) {
      toast.error("Não foi possível enviar sua solicitação. Tente novamente.");
      return;
    }
    setPreferredTime("");
    setNote("");
    void refresh("care_requests");
    toast.success("Solicitação enviada ao RH", {
      description: "Status inicial: Aguardando confirmação.",
    });
  }

  return (
    <div>
      <PageHeader
        eyebrow="Saúde e Bem-estar"
        title="Bem-estar 24h"
        desc="Acolhimento inicial por IA a qualquer hora e canal para solicitar atendimento ao RH."
      />
      <div className="grid gap-6 lg:grid-cols-[1.35fr_1fr]">
        <div className="space-y-6">
          <div className="card-surface flex h-[520px] flex-col overflow-hidden">
            <div className="flex items-center gap-3 border-b bg-coral-soft px-4 py-3">
              <HeartPulse className="h-5 w-5 shrink-0 text-coral" />
              <div>
                <p className="text-sm font-bold text-navy">Acolhimento inicial por IA (24h)</p>
                <p className="text-xs text-muted-foreground">
                  Espaço confidencial automatizado · não substitui atendimento profissional humano
                </p>
              </div>
            </div>
            <ChatBox
              mode="bem-estar"
              storageKey="chat-bemestar"
              greeting="Oi, que bom que você está aqui. Sou o acolhimento inicial por IA do PeopleHub — não substituo um profissional de saúde, mas posso te ouvir e sugerir passos simples de autocuidado. Como você está se sentindo hoje?"
            />
          </div>

          <div className="card-surface p-5">
            <h2 className="font-bold text-navy">Meus pedidos</h2>
            <p className="mt-1 text-xs text-muted-foreground">
              Acompanhe o andamento das suas solicitações enviadas ao RH.
            </p>
            {!user ? (
              <div className="mt-4 rounded-xl bg-muted/60 p-4 text-sm">
                <p className="text-muted-foreground">
                  Entre na sua conta para acompanhar suas solicitações de atendimento.
                </p>
                <Link to="/auth" className="btn btn-primary mt-3 inline-flex">
                  Entrar ou criar conta
                </Link>
              </div>
            ) : requestsLoading ? (
              <p className="mt-4 text-sm text-muted-foreground">Carregando pedidos…</p>
            ) : requestsError ? (
              <p className="mt-4 text-sm text-destructive">
                Não foi possível carregar seus pedidos no momento.
              </p>
            ) : myRequests.length === 0 ? (
              <p className="mt-4 text-sm text-muted-foreground">
                Você ainda não enviou nenhuma solicitação de atendimento.
              </p>
            ) : (
              <ul className="mt-4 space-y-3">
                {myRequests.map((r) => (
                  <li key={r.id} className="rounded-xl border bg-background p-3.5 text-sm">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="font-bold text-navy">{r.specialist}</span>
                      <span
                        className={`rounded-full px-2.5 py-0.5 text-xs font-bold ${STATUS_TONE[r.status] ?? "bg-sand text-navy"}`}
                      >
                        {r.status}
                      </span>
                    </div>
                    {r.preferred_time && (
                      <p className="mt-1.5 flex items-center gap-1.5 text-xs text-muted-foreground">
                        <Clock className="h-3.5 w-3.5" /> Horário preferido: {r.preferred_time}
                      </p>
                    )}
                    {r.note && <p className="mt-1.5 text-muted-foreground">{r.note}</p>}
                    <p className="mt-2 text-xs text-muted-foreground">
                      Solicitado em {fmtDate(r.created_at)}
                    </p>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>

        <div className="space-y-5">
          <div className="card-surface p-5">
            <p className="font-bold text-navy">Como você está hoje?</p>
            <div className="mt-3 flex justify-between text-3xl">
              {["😞", "😕", "😐", "🙂", "😄"].map((e, i) => (
                <button
                  key={i}
                  onClick={() => void selectMood(i)}
                  aria-label={`Humor ${i + 1} de 5`}
                  className={`rounded-xl p-1.5 transition ${mood === i ? "scale-110 bg-teal-soft" : "hover:bg-muted"}`}
                >
                  {e}
                </button>
              ))}
            </div>
          </div>

          <div className="card-surface p-5">
            <div className="flex items-center gap-2">
              <CalendarCheck className="h-5 w-5 text-coral" />
              <h2 className="font-bold text-navy">Solicitar atendimento ao RH</h2>
            </div>
            <p className="mt-1 text-xs text-muted-foreground">
              Esta é uma solicitação enviada ao RH, sem confirmação automática. A equipe analisará a
              disponibilidade e retornará pelo sistema.
            </p>
            {!user ? (
              <div className="mt-4 rounded-xl bg-muted/60 p-4 text-sm">
                <p className="text-muted-foreground">
                  Entre na sua conta para registrar uma solicitação ao RH.
                </p>
                <Link to="/auth" className="btn btn-primary mt-3 inline-flex">
                  Entrar
                </Link>
              </div>
            ) : (
              <form onSubmit={submitCareRequest} className="mt-4 space-y-3">
                <label className="block text-xs font-bold text-navy">
                  Especialista / área
                  <select
                    className="field mt-1"
                    value={specialist}
                    onChange={(e) => setSpecialist(e.target.value)}
                  >
                    {SPECIALTIES.map((s) => (
                      <option key={s} value={s}>
                        {s}
                      </option>
                    ))}
                  </select>
                </label>
                <label className="block text-xs font-bold text-navy">
                  Horário preferido
                  <input
                    className="field mt-1"
                    maxLength={100}
                    placeholder="Ex.: Terça ou quinta pela manhã"
                    value={preferredTime}
                    onChange={(e) => setPreferredTime(e.target.value)}
                  />
                </label>
                <label className="block text-xs font-bold text-navy">
                  Observação (opcional)
                  <textarea
                    className="field mt-1"
                    rows={3}
                    maxLength={800}
                    placeholder="Se quiser, descreva brevemente sua necessidade…"
                    value={note}
                    onChange={(e) => setNote(e.target.value)}
                  />
                </label>
                <button className="btn btn-coral w-full" disabled={submitting}>
                  <Send className="h-4 w-4" />
                  {submitting ? "Enviando…" : "Enviar solicitação ao RH"}
                </button>
              </form>
            )}
          </div>

          <div className="card-surface p-5">
            <p className="flex items-center gap-2 font-bold text-navy">
              <Wind className="h-4 w-4 text-primary" /> Pausa para respirar
            </p>
            <div className="mt-4 grid place-items-center">
              <div
                className={`grid h-28 w-28 place-items-center rounded-full bg-brand-gradient text-sm font-bold text-primary-foreground transition-transform duration-[4000ms] ${breath ? "scale-125" : "scale-90"}`}
              >
                {breath ? "Inspire" : "Expire"}
              </div>
            </div>
            <button className="btn btn-primary mt-4 w-full" onClick={() => setBreath((b) => !b)}>
              Próxima respiração
            </button>
          </div>

          <div className="rounded-xl bg-navy p-4 text-sm text-navy-foreground">
            <p className="flex items-center gap-2 font-bold">
              <Phone className="h-4 w-4" /> Precisa de ajuda urgente?
            </p>
            <p className="mt-1 opacity-90">CVV: ligue 188 (24h, gratuito) · SAMU: 192</p>
          </div>
        </div>
      </div>
    </div>
  );
}
