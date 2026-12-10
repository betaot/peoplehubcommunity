import { createFileRoute, Navigate } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import {
  BarChart3,
  Clock,
  HeartPulse,
  Lightbulb,
  Megaphone,
  Pin,
  Plus,
  Trash2,
} from "lucide-react";
import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { toast } from "sonner";
import { PageHeader } from "@/components/AppShell";
import { useAuth } from "@/components/AuthProvider";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { supabase } from "@/integrations/supabase/client";
import {
  fmtDate,
  useCareRequests,
  useEvaluationSummary,
  useNotices,
  useRefresh,
  useSuggestions,
} from "@/lib/community";
import { meta } from "@/lib/meta";

export const Route = createFileRoute("/rh")({
  head: () =>
    meta(
      "Painel do RH",
      "Gestão de atendimentos, avaliação institucional consolidada, avisos e sugestões.",
    ),
  component: PainelRH,
});

const CARE_STATUSES = ["Aguardando confirmação", "Confirmado", "Concluído", "Cancelado"] as const;

const CARE_STATUS_TONE: Record<string, string> = {
  "Aguardando confirmação": "bg-sand text-navy",
  Confirmado: "bg-teal-soft text-primary-strong",
  Concluído: "bg-primary text-primary-foreground",
  Cancelado: "bg-coral-soft text-coral",
};

const NOTICE_TYPES = ["Comunicado", "Evento", "Prazo", "Campanha", "Material"] as const;
const SUGGESTION_STATUSES = ["Recebida", "Em análise", "Implementada"] as const;

const QUESTION_LABELS = [
  "Comunicação",
  "Colaboração",
  "Feedbacks",
  "Desenvolvimento",
  "Carga de trabalho",
  "Bem-estar",
];

const QUESTION_FULL = [
  "Comunicação entre gestores e equipe",
  "Colaboração entre colegas",
  "Feedbacks úteis sobre o trabalho",
  "Oportunidades de aprendizado e desenvolvimento",
  "Equilíbrio da carga de trabalho",
  "Respeito e bem-estar no ambiente de trabalho",
];

function formatMonthLabel(month: string) {
  return new Date(`${month}-15T12:00:00`).toLocaleDateString("pt-BR", {
    month: "long",
    year: "numeric",
  });
}

function PainelRH() {
  const { user, ready, roleReady, isRH } = useAuth();
  const refresh = useRefresh();
  const enabled = !!user && isRH;

  const {
    data: careRequests = [],
    isLoading: careLoading,
    isError: careError,
  } = useCareRequests(enabled);
  const {
    data: summary = [],
    isLoading: summaryLoading,
    isError: summaryError,
  } = useEvaluationSummary(enabled);
  const {
    data: notices = [],
    isLoading: noticesLoading,
    isError: noticesError,
  } = useNotices(enabled);
  const {
    data: suggestions = [],
    isLoading: suggestionsLoading,
    isError: suggestionsError,
  } = useSuggestions(enabled);

  const [careFilter, setCareFilter] = useState<string>("Todos");
  const [selectedMonth, setSelectedMonth] = useState<string>("");
  const [noticeDraft, setNoticeDraft] = useState({
    title: "",
    body: "",
    type: "Comunicado" as (typeof NOTICE_TYPES)[number],
    pinned: false,
  });
  const [publishing, setPublishing] = useState(false);

  useEffect(() => {
    if (summary.length > 0 && !summary.some((s) => s.month === selectedMonth)) {
      setSelectedMonth(summary[0]?.month ?? "");
    }
  }, [summary, selectedMonth]);

  if (!ready || !roleReady) {
    return (
      <div className="card-surface p-6 text-sm text-muted-foreground">
        Verificando permissões do Painel do RH…
      </div>
    );
  }

  if (!user || !isRH) {
    return <Navigate to="/" replace />;
  }

  const pendingCare = careRequests.filter((r) => r.status === "Aguardando confirmação").length;
  const openSuggestions = suggestions.filter((s) => s.status !== "Implementada").length;
  const filteredCare = careRequests.filter(
    (r) => careFilter === "Todos" || r.status === careFilter,
  );

  const activeSummary = summary.find((s) => s.month === selectedMonth) ?? summary[0];
  const chartData = activeSummary
    ? [
        ...QUESTION_LABELS.map((label, idx) => ({
          name: label,
          media: Number(activeSummary.avg_scores?.[idx] ?? 0),
        })),
        {
          name: "Entre pares",
          media: Number(activeSummary.avg_peer ?? 0),
        },
      ]
    : [];

  async function updateCareStatus(id: string, status: string) {
    const { error } = await supabase.from("care_requests").update({ status }).eq("id", id);
    if (error) {
      toast.error("Não foi possível atualizar o status do atendimento.");
      return;
    }
    toast.success(`Status atualizado para "${status}"`);
    void refresh("care_requests");
  }

  async function publishNotice(e: React.FormEvent) {
    e.preventDefault();
    if (!noticeDraft.title.trim() || !noticeDraft.body.trim() || publishing) return;
    setPublishing(true);
    const { error } = await supabase.from("notices").insert({
      title: noticeDraft.title.trim(),
      body: noticeDraft.body.trim(),
      type: noticeDraft.type,
      pinned: noticeDraft.pinned,
    });
    setPublishing(false);
    if (error) {
      toast.error("Não foi possível publicar o aviso.");
      return;
    }
    setNoticeDraft({ title: "", body: "", type: "Comunicado", pinned: false });
    toast.success("Aviso publicado para todos os colaboradores");
    void refresh("notices");
  }

  async function togglePin(id: string, pinned: boolean) {
    const { error } = await supabase.from("notices").update({ pinned: !pinned }).eq("id", id);
    if (error) {
      toast.error("Não foi possível atualizar o aviso.");
      return;
    }
    toast.success(pinned ? "Aviso desafixado" : "Aviso fixado");
    void refresh("notices");
  }

  async function deleteNotice(id: string) {
    const { error } = await supabase.from("notices").delete().eq("id", id);
    if (error) {
      toast.error("Não foi possível excluir o aviso.");
      return;
    }
    toast.success("Aviso excluído");
    void refresh("notices");
  }

  async function updateSuggestionStatus(id: string, status: string) {
    const { error } = await supabase.from("suggestions").update({ status }).eq("id", id);
    if (error) {
      toast.error("Não foi possível atualizar a sugestão.");
      return;
    }
    toast.success("Status da sugestão atualizado");
    void refresh("suggestions");
  }

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Gestão de Pessoas"
        title="Painel do RH"
        desc="Gerencie solicitações de atendimento, acompanhe resultados consolidados de clima e modere avisos e sugestões."
      />

      <section className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <div className="card-surface p-4">
          <p className="text-xs font-bold uppercase text-muted-foreground">
            Aguardando confirmação
          </p>
          <p className="mt-1 font-display text-2xl font-extrabold text-coral">{pendingCare}</p>
        </div>
        <div className="card-surface p-4">
          <p className="text-xs font-bold uppercase text-muted-foreground">Meses avaliados</p>
          <p className="mt-1 font-display text-2xl font-extrabold text-navy">{summary.length}</p>
        </div>
        <div className="card-surface p-4">
          <p className="text-xs font-bold uppercase text-muted-foreground">Avisos ativos</p>
          <p className="mt-1 font-display text-2xl font-extrabold text-primary-strong">
            {notices.length}
          </p>
        </div>
        <div className="card-surface p-4">
          <p className="text-xs font-bold uppercase text-muted-foreground">Sugestões em aberto</p>
          <p className="mt-1 font-display text-2xl font-extrabold text-navy">{openSuggestions}</p>
        </div>
      </section>

      <Tabs defaultValue="atendimentos" className="space-y-4">
        <TabsList className="h-auto flex-wrap justify-start gap-1 bg-muted p-1">
          <TabsTrigger value="atendimentos" className="gap-1.5">
            <HeartPulse className="h-4 w-4" /> Atendimentos
          </TabsTrigger>
          <TabsTrigger value="avaliacao" className="gap-1.5">
            <BarChart3 className="h-4 w-4" /> Avaliação Institucional
          </TabsTrigger>
          <TabsTrigger value="avisos" className="gap-1.5">
            <Megaphone className="h-4 w-4" /> Avisos
          </TabsTrigger>
          <TabsTrigger value="sugestoes" className="gap-1.5">
            <Lightbulb className="h-4 w-4" /> Sugestões
          </TabsTrigger>
        </TabsList>

        <TabsContent value="atendimentos" className="space-y-4">
          <div className="flex flex-wrap gap-2">
            {["Todos", ...CARE_STATUSES].map((status) => (
              <button
                key={status}
                type="button"
                onClick={() => setCareFilter(status)}
                className={`btn !py-1.5 ${careFilter === status ? "btn-primary" : "btn-ghost"}`}
              >
                {status}
              </button>
            ))}
          </div>

          {careLoading ? (
            <div className="card-surface p-6 text-sm text-muted-foreground">
              Carregando solicitações de atendimento…
            </div>
          ) : careError ? (
            <div className="card-surface p-6 text-sm text-destructive">
              Não foi possível carregar as solicitações de atendimento.
            </div>
          ) : filteredCare.length === 0 ? (
            <div className="card-surface p-6 text-sm text-muted-foreground">
              Nenhuma solicitação encontrada para este filtro.
            </div>
          ) : (
            <div className="space-y-3">
              {filteredCare.map((r) => (
                <article key={r.id} className="card-surface p-4 sm:p-5">
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div className="min-w-0 flex-1 space-y-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="font-bold text-navy">{r.specialist}</span>
                        <span
                          className={`rounded-full px-2.5 py-0.5 text-xs font-bold ${CARE_STATUS_TONE[r.status] ?? "bg-sand text-navy"}`}
                        >
                          {r.status}
                        </span>
                      </div>
                      <p className="text-xs text-muted-foreground">
                        Colaborador #{r.user_id.slice(0, 8)} · Solicitado em {fmtDate(r.created_at)}
                      </p>
                      {r.preferred_time && (
                        <p className="flex items-center gap-1.5 text-xs text-muted-foreground">
                          <Clock className="h-3.5 w-3.5" /> Horário preferido: {r.preferred_time}
                        </p>
                      )}
                      {r.note && <p className="pt-1 text-sm">{r.note}</p>}
                    </div>
                    <label className="w-full text-xs font-bold text-navy sm:w-auto">
                      Alterar status
                      <select
                        aria-label={`Status do pedido ${r.id}`}
                        className="field mt-1 sm:w-56"
                        value={r.status}
                        onChange={(e) => void updateCareStatus(r.id, e.target.value)}
                      >
                        {CARE_STATUSES.map((s) => (
                          <option key={s} value={s}>
                            {s}
                          </option>
                        ))}
                      </select>
                    </label>
                  </div>
                </article>
              ))}
            </div>
          )}
        </TabsContent>

        <TabsContent value="avaliacao" className="space-y-4">
          <div className="card-surface p-5 sm:p-6">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="text-lg font-bold text-navy">Resumo da Avaliação Institucional</h2>
                <p className="text-xs text-muted-foreground">
                  Por sigilo, apenas meses com 3 ou mais respostas anônimas são exibidos.
                </p>
              </div>
              {summary.length > 0 && (
                <select
                  aria-label="Selecionar mês"
                  className="field !w-auto capitalize"
                  value={activeSummary?.month ?? ""}
                  onChange={(e) => setSelectedMonth(e.target.value)}
                >
                  {summary.map((s) => (
                    <option key={s.month} value={s.month}>
                      {formatMonthLabel(s.month)} ({s.responses} respostas)
                    </option>
                  ))}
                </select>
              )}
            </div>

            {summaryLoading ? (
              <p className="mt-6 text-sm text-muted-foreground">Carregando resumo mensal…</p>
            ) : summaryError ? (
              <p className="mt-6 text-sm text-destructive">
                Não foi possível carregar o resumo da avaliação institucional.
              </p>
            ) : !activeSummary ? (
              <p className="mt-6 text-sm text-muted-foreground">
                Ainda não há meses com 3 ou mais respostas registradas.
              </p>
            ) : (
              <div className="mt-6 space-y-6">
                <div className="grid gap-3 sm:grid-cols-3">
                  <div className="rounded-xl bg-teal-soft p-4">
                    <p className="text-xs font-bold text-primary-strong">Mês selecionado</p>
                    <p className="mt-1 font-bold capitalize text-navy">
                      {formatMonthLabel(activeSummary.month)}
                    </p>
                  </div>
                  <div className="rounded-xl bg-sand/70 p-4">
                    <p className="text-xs font-bold text-muted-foreground">Total de respostas</p>
                    <p className="mt-1 font-display text-xl font-extrabold text-navy">
                      {activeSummary.responses}
                    </p>
                  </div>
                  <div className="rounded-xl bg-coral-soft p-4">
                    <p className="text-xs font-bold text-coral">Média entre pares</p>
                    <p className="mt-1 font-display text-xl font-extrabold text-navy">
                      {Number(activeSummary.avg_peer ?? 0).toFixed(1)} / 5
                    </p>
                  </div>
                </div>

                <div className="h-72 w-full min-w-0">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={chartData} margin={{ top: 8, right: 12, left: -12, bottom: 8 }}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#E8E2DA" />
                      <XAxis
                        dataKey="name"
                        tick={{ fontSize: 11 }}
                        interval={0}
                        angle={-15}
                        textAnchor="end"
                        height={54}
                      />
                      <YAxis domain={[0, 5]} ticks={[0, 1, 2, 3, 4, 5]} tick={{ fontSize: 12 }} />
                      <Tooltip
                        formatter={(value: number) => [`${value.toFixed(1)} / 5`, "Média"]}
                      />
                      <Bar dataKey="media" fill="#4FA9A0" radius={[8, 8, 0, 0]} />
                    </BarChart>
                  </ResponsiveContainer>
                </div>

                <ul className="space-y-2.5 border-t pt-4">
                  {QUESTION_FULL.map((question, idx) => {
                    const score = Number(activeSummary.avg_scores?.[idx] ?? 0);
                    return (
                      <li key={question}>
                        <div className="flex justify-between gap-4 text-sm">
                          <span>{question}</span>
                          <b className="shrink-0 text-navy">{score.toFixed(1)}/5</b>
                        </div>
                        <div className="mt-1 h-2 rounded-full bg-muted">
                          <div
                            className="h-full rounded-full bg-brand-gradient"
                            style={{ width: `${(score / 5) * 100}%` }}
                          />
                        </div>
                      </li>
                    );
                  })}
                </ul>
              </div>
            )}
          </div>
        </TabsContent>

        <TabsContent value="avisos" className="space-y-4">
          <form onSubmit={publishNotice} className="card-surface grid gap-3 p-5">
            <h2 className="flex items-center gap-2 font-bold text-navy">
              <Plus className="h-4 w-4 text-coral" /> Publicar novo aviso
            </h2>
            <input
              className="field"
              maxLength={150}
              placeholder="Título do aviso"
              value={noticeDraft.title}
              onChange={(e) => setNoticeDraft({ ...noticeDraft, title: e.target.value })}
            />
            <textarea
              className="field"
              rows={3}
              maxLength={2000}
              placeholder="Mensagem para os colaboradores"
              value={noticeDraft.body}
              onChange={(e) => setNoticeDraft({ ...noticeDraft, body: e.target.value })}
            />
            <div className="flex flex-wrap items-center gap-3">
              <select
                className="field !w-auto"
                value={noticeDraft.type}
                onChange={(e) =>
                  setNoticeDraft({
                    ...noticeDraft,
                    type: e.target.value as (typeof NOTICE_TYPES)[number],
                  })
                }
              >
                {NOTICE_TYPES.map((t) => (
                  <option key={t} value={t}>
                    {t}
                  </option>
                ))}
              </select>
              <label className="flex items-center gap-2 text-sm">
                <input
                  type="checkbox"
                  className="h-4 w-4 accent-primary"
                  checked={noticeDraft.pinned}
                  onChange={(e) => setNoticeDraft({ ...noticeDraft, pinned: e.target.checked })}
                />
                Fixar no topo
              </label>
              <button className="btn btn-coral ml-auto" disabled={publishing}>
                {publishing ? "Publicando…" : "Publicar aviso"}
              </button>
            </div>
          </form>

          {noticesLoading ? (
            <div className="card-surface p-6 text-sm text-muted-foreground">Carregando avisos…</div>
          ) : noticesError ? (
            <div className="card-surface p-6 text-sm text-destructive">
              Não foi possível carregar os avisos.
            </div>
          ) : notices.length === 0 ? (
            <div className="card-surface p-6 text-sm text-muted-foreground">
              Nenhum aviso publicado ainda.
            </div>
          ) : (
            <div className="grid gap-4 md:grid-cols-2">
              {notices.map((n) => (
                <article
                  key={n.id}
                  className={`card-surface p-5 ${n.pinned ? "ring-2 ring-coral/40" : ""}`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="rounded-full bg-teal-soft px-2.5 py-0.5 text-xs font-bold text-primary-strong">
                      {n.type}
                    </span>
                    <div className="flex items-center gap-1">
                      <button
                        type="button"
                        aria-label={n.pinned ? "Desafixar aviso" : "Fixar aviso"}
                        onClick={() => void togglePin(n.id, n.pinned)}
                        className={`rounded p-1.5 hover:bg-muted ${n.pinned ? "text-coral" : "text-muted-foreground"}`}
                      >
                        <Pin className="h-4 w-4" />
                      </button>
                      <button
                        type="button"
                        aria-label="Excluir aviso"
                        onClick={() => void deleteNotice(n.id)}
                        className="rounded p-1.5 text-muted-foreground hover:bg-muted"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </div>
                  <h3 className="mt-3 font-bold text-navy">{n.title}</h3>
                  <p className="mt-1 text-sm text-muted-foreground">{n.body}</p>
                  <p className="mt-3 text-xs text-muted-foreground">{fmtDate(n.created_at)}</p>
                </article>
              ))}
            </div>
          )}
        </TabsContent>

        <TabsContent value="sugestoes" className="space-y-3">
          {suggestionsLoading ? (
            <div className="card-surface p-6 text-sm text-muted-foreground">
              Carregando sugestões…
            </div>
          ) : suggestionsError ? (
            <div className="card-surface p-6 text-sm text-destructive">
              Não foi possível carregar as sugestões.
            </div>
          ) : suggestions.length === 0 ? (
            <div className="card-surface p-6 text-sm text-muted-foreground">
              Nenhuma sugestão recebida ainda.
            </div>
          ) : (
            suggestions.map((s) => (
              <article key={s.id} className="card-surface p-4 sm:p-5">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2 text-xs">
                      <span className="rounded-full bg-sand px-2.5 py-0.5 font-bold">
                        {s.category}
                      </span>
                      <span className="text-muted-foreground">
                        {s.anonymous ? "Anônimo" : s.author_name || "Colaborador"} ·{" "}
                        {fmtDate(s.created_at)} · {s.suggestion_votes.length} apoios
                      </span>
                    </div>
                    <p className="mt-2 text-sm">{s.text}</p>
                  </div>
                  <label className="w-full text-xs font-bold text-navy sm:w-auto">
                    Status
                    <select
                      aria-label={`Status da sugestão ${s.id}`}
                      className="field mt-1 sm:w-44"
                      value={s.status}
                      onChange={(e) => void updateSuggestionStatus(s.id, e.target.value)}
                    >
                      {SUGGESTION_STATUSES.map((st) => (
                        <option key={st} value={st}>
                          {st}
                        </option>
                      ))}
                    </select>
                  </label>
                </div>
              </article>
            ))
          )}
        </TabsContent>
      </Tabs>
    </div>
  );
}
