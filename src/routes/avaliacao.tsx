import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { ShieldCheck, Star } from "lucide-react";
import { toast } from "sonner";
import { PageHeader } from "@/components/AppShell";
import { meta } from "@/lib/meta";
import { useEffect } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/components/AuthProvider";
import { SignInGate } from "@/components/SignInGate";

export const Route = createFileRoute("/avaliacao")({
  head: () => meta("Avaliação Institucional", "Avaliação mensal e anônima de colegas, clima e bem-estar no ambiente de trabalho."),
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
const COLLEAGUES = ["Equipe de Atendimento", "Equipe de Tecnologia", "Equipe de Logística", "Liderança direta", "RH"];


function Avaliacao() {
  const month = new Date().toISOString().slice(0, 7);
  const { user } = useAuth();
  const [done, setDone] = useState(false);
  useEffect(() => { if (user) void supabase.from("evaluation_receipts").select("month").eq("month", month).then(({ data }) => setDone(!!data?.length)); }, [user?.id, month]);
  const [scores, setScores] = useState<number[]>(Array(QUESTIONS.length).fill(0));
  const [peer, setPeer] = useState(COLLEAGUES[0]);
  const [peerScore, setPeerScore] = useState(0);
  const [comment, setComment] = useState("");

  function submit(e: React.FormEvent) {
    e.preventDefault();
    if (scores.includes(0) || !peerScore) { toast.error("Responda todas as perguntas antes de enviar."); return; }
    void supabase.rpc("submit_evaluation", { p_month: month, p_scores: scores, p_peer: peer ?? "", p_peer_score: peerScore, p_comment: comment.trim().slice(0, 800) }).then(({ error }) => {
      if (error) { toast.error("Não foi possível enviar. Talvez você já tenha avaliado este mês."); return; }
      setDone(true);
      toast.success("Avaliação enviada de forma anônima. Obrigado!");
    });
  }

  const avg = (i: number) => {
    const all = results.map((r) => r.scores[i] ?? 0);
    return all.length ? (all.reduce((a, b) => a + b, 0) / all.length).toFixed(1) : "—";
  };

  if (!user) return <SignInGate title="Avaliação Institucional" />;
  return (
    <div>
      <PageHeader eyebrow="Desenvolvimento" title="Avaliação Institucional" desc="Uma vez por mês, avalie de forma anônima seus colegas, o clima e sugira melhorias." />
      <div className="mb-6 flex items-center gap-3 rounded-xl bg-teal-soft p-4 text-sm"><ShieldCheck className="h-5 w-5 text-primary-strong" /> Suas respostas são 100% anônimas — nenhum dado pessoal é vinculado.</div>
      {done ? (
        <div className="card-surface p-6">
          <h2 className="text-lg font-bold text-navy">Você já respondeu a avaliação de {new Date(month + "-15").toLocaleDateString("pt-BR", { month: "long", year: "numeric" })} ✓</h2>
          <p className="mt-1 text-sm text-muted-foreground">A próxima avaliação abre no início do mês que vem. Veja o resultado geral:</p>
          <ul className="mt-4 space-y-3">{QUESTIONS.map((q, i) => (
            <li key={i}><div className="flex justify-between text-sm"><span>{q}</span><b>{avg(i)}/5</b></div>
              <div className="mt-1 h-2 rounded-full bg-muted"><div className="h-full rounded-full bg-brand-gradient" style={{ width: `${(Number(avg(i)) || 0) * 20}%` }} /></div></li>
          ))}</ul>
        </div>
      ) : (
        <form onSubmit={submit} className="space-y-4">
          {QUESTIONS.map((q, i) => (
            <div key={i} className="card-surface p-5">
              <p className="font-semibold text-navy">{i + 1}. {q}</p>
              <Stars value={scores[i] ?? 0} onChange={(v) => setScores((s) => s.map((x, k) => k === i ? v : x))} />
            </div>
          ))}
          <div className="card-surface space-y-3 p-5">
            <p className="font-semibold text-navy">Avalie uma equipe ou colega</p>
            <select className="field" value={peer} onChange={(e) => setPeer(e.target.value)}>{COLLEAGUES.map((c) => <option key={c}>{c}</option>)}</select>
            <Stars value={peerScore} onChange={setPeerScore} />
            <textarea className="field" rows={3} placeholder="Sugestões de melhoria (opcional)" value={comment} onChange={(e) => setComment(e.target.value)} />
          </div>
          <button className="btn btn-coral">Enviar avaliação anônima</button>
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
