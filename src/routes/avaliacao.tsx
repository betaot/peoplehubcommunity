import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { ShieldCheck, Star } from "lucide-react";
import { toast } from "sonner";
import { PageHeader } from "@/components/AppShell";
import { meta } from "@/lib/meta";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/components/AuthProvider";
import { SignInGate } from "@/components/SignInGate";

export const Route = createFileRoute("/avaliacao")({
  head: () =>
    meta(
      "Avaliação Institucional",
      "Avaliação mensal e anônima de colegas, clima e bem-estar no ambiente de trabalho.",
    ),
  component: Avaliacao,
});

const QUESTIONS = [
  "A comunicação entre gestores e equipe foi clara este mês",
  "Meus colegas colaboraram e compartilharam conhecimento",
  "Recebi feedbacks úteis sobre meu trabalho",
  "Tive oportunidades de aprendizado e desenvolvimento",
  "Minha carga de trabalho esteve equilibrada",
  "Me senti respeitado(a) e bem-estar no ambiente de trabalho",
];
const COLLEAGUES = [
  "Equipe de Atendimento",
  "Equipe de Tecnologia",
  "Equipe de Logística",
  "Liderança direta",
  "RH",
];

function currentSaoPauloMonth() {
  return new Intl.DateTimeFormat("sv-SE", { timeZone: "America/Sao_Paulo" })
    .format(new Date())
    .slice(0, 7);
}

function Avaliacao() {
  const month = currentSaoPauloMonth();
  const { user, isRH } = useAuth();
  const [done, setDone] = useState(false);
  const [checking, setChecking] = useState(true);
  const [checkError, setCheckError] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    let active = true;
    if (!user) {
      setChecking(false);
      return;
    }
    setChecking(true);
    setCheckError(false);
    void supabase
      .from("evaluation_receipts")
      .select("month")
      .eq("month", month)
      .then(({ data, error }) => {
        if (!active) return;
        if (error) setCheckError(true);
        else setDone(!!data?.length);
        setChecking(false);
      });
    return () => {
      active = false;
    };
  }, [user, month]);

  const [scores, setScores] = useState<number[]>(Array(QUESTIONS.length).fill(0));
  const [peer, setPeer] = useState(COLLEAGUES[0]);
  const [peerScore, setPeerScore] = useState(0);
  const [comment, setComment] = useState("");

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (submitting) return;
    if (scores.includes(0) || !peerScore) {
      toast.error("Responda todas as perguntas antes de enviar.");
      return;
    }
    setSubmitting(true);
    const { error } = await supabase.rpc("submit_evaluation", {
      p_month: month,
      p_scores: scores,
      p_peer: peer ?? "",
      p_peer_score: peerScore,
      p_comment: comment.trim().slice(0, 800),
    });
    setSubmitting(false);
    if (error) {
      toast.error("Não foi possível enviar. Talvez você já tenha avaliado este mês.");
      return;
    }
    setDone(true);
    toast.success("Avaliação enviada de forma anônima. Obrigado!");
  }

  if (!user) return <SignInGate title="Avaliação Institucional" />;
  return (
    <div>
      <PageHeader
        eyebrow="Desenvolvimento"
        title="Avaliação Institucional"
        desc="Uma vez por mês, avalie de forma anônima seus colegas, o clima e sugira melhorias."
      />
      <div className="mb-6 flex items-center gap-3 rounded-xl bg-teal-soft p-4 text-sm">
        <ShieldCheck className="h-5 w-5 shrink-0 text-primary-strong" /> Suas respostas são 100%
        anônimas — nenhum dado pessoal é vinculado.
      </div>
      {checking ? (
        <div className="card-surface p-6 text-sm text-muted-foreground">
          Verificando sua avaliação deste mês…
        </div>
      ) : checkError ? (
        <div className="card-surface p-6 text-sm text-destructive">
          Não foi possível verificar o status da avaliação no momento. Tente atualizar a página.
        </div>
      ) : done ? (
        <div className="card-surface space-y-3 p-6">
          <h2 className="text-lg font-bold text-navy">
            Você já respondeu a avaliação de{" "}
            {new Date(month + "-15T12:00").toLocaleDateString("pt-BR", {
              month: "long",
              year: "numeric",
            })}{" "}
            ✓
          </h2>
          <p className="text-sm text-muted-foreground">
            Suas respostas foram registradas de forma anônima. A próxima avaliação abre no início do
            mês que vem. Para preservar o sigilo, os resultados consolidados ficam visíveis apenas
            para o RH quando há pelo menos 3 respostas no mês.
          </p>
          {isRH && (
            <div className="pt-1">
              <Link to="/rh" className="btn btn-primary inline-flex">
                Ver resumo no Painel do RH
              </Link>
            </div>
          )}
        </div>
      ) : (
        <form onSubmit={submit} className="space-y-4">
          {QUESTIONS.map((q, i) => (
            <div key={i} className="card-surface p-5">
              <p className="font-semibold text-navy">
                {i + 1}. {q}
              </p>
              <Stars
                value={scores[i] ?? 0}
                onChange={(v) => setScores((s) => s.map((x, k) => (k === i ? v : x)))}
              />
            </div>
          ))}
          <div className="card-surface space-y-3 p-5">
            <p className="font-semibold text-navy">Avalie uma equipe ou colega</p>
            <select className="field" value={peer} onChange={(e) => setPeer(e.target.value)}>
              {COLLEAGUES.map((c) => (
                <option key={c}>{c}</option>
              ))}
            </select>
            <Stars value={peerScore} onChange={setPeerScore} />
            <textarea
              className="field"
              rows={3}
              maxLength={800}
              placeholder="Sugestões de melhoria (opcional)"
              value={comment}
              onChange={(e) => setComment(e.target.value)}
            />
          </div>
          <button className="btn btn-coral" disabled={submitting}>
            {submitting ? "Enviando…" : "Enviar avaliação anônima"}
          </button>
        </form>
      )}
    </div>
  );
}

function Stars({ value, onChange }: { value: number; onChange: (v: number) => void }) {
  return (
    <div className="mt-2 flex gap-1">
      {[1, 2, 3, 4, 5].map((n) => (
        <button type="button" key={n} onClick={() => onChange(n)} aria-label={`${n} estrelas`}>
          <Star className={`h-7 w-7 ${n <= value ? "fill-coral text-coral" : "text-border"}`} />
        </button>
      ))}
    </div>
  );
}
