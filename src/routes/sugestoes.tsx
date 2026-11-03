import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { ThumbsUp, Send } from "lucide-react";
import { toast } from "sonner";
import { PageHeader } from "@/components/AppShell";
import { meta } from "@/lib/meta";
import { usePersisted, seedSuggestions, uid, type Suggestion } from "@/lib/store";

export const Route = createFileRoute("/sugestoes")({
  head: () => meta("Caixinha de Sugestões", "Proponha melhorias para o trabalho e o convívio entre colaboradores, com opção anônima."),
  component: Sugestoes,
});

const CATS: Suggestion["category"][] = ["Trabalho", "Convivência", "Bem-estar", "Estrutura"];
const STATUS_TONE = { Recebida: "bg-sand", "Em análise": "bg-coral-soft text-coral", Implementada: "bg-teal-soft text-primary-strong" };

function Sugestoes() {
  const [items, setItems] = usePersisted<Suggestion[]>("suggestions", seedSuggestions);
  const [text, setText] = useState("");
  const [cat, setCat] = useState<Suggestion["category"]>("Trabalho");
  const [anon, setAnon] = useState(true);

  function send(e: React.FormEvent) {
    e.preventDefault();
    if (text.trim().length < 5) { toast.error("Descreva sua sugestão com um pouco mais de detalhe."); return; }
    setItems((p) => [{ id: uid(), category: cat, text, anonymous: anon, author: anon ? undefined : "Maria Clara", date: new Date().toISOString().slice(0, 10), votes: 0, status: "Recebida" }, ...p]);
    setText("");
    toast.success("Sugestão enviada ao RH. Obrigado por contribuir!");
  }

  return (
    <div>
      <PageHeader eyebrow="Saúde e Bem-estar" title="Caixinha de Sugestões" desc="Sua ideia pode melhorar o trabalho e o convívio de todos." />
      <form onSubmit={send} className="card-surface mb-6 grid gap-3 p-5">
        <div className="flex flex-wrap gap-2">{CATS.map((c) => <button type="button" key={c} onClick={() => setCat(c)} className={`btn !py-1.5 ${cat === c ? "btn-primary" : "btn-ghost"}`}>{c}</button>)}</div>
        <textarea className="field" rows={3} maxLength={800} placeholder="Escreva sua sugestão…" value={text} onChange={(e) => setText(e.target.value)} />
        <div className="flex flex-wrap items-center justify-between gap-3">
          <label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={anon} onChange={(e) => setAnon(e.target.checked)} className="h-4 w-4 accent-primary" /> Enviar anonimamente</label>
          <button className="btn btn-coral"><Send className="h-4 w-4" /> Enviar</button>
        </div>
      </form>
      <div className="space-y-3">
        {[...items].sort((a, b) => b.votes - a.votes).map((s) => (
          <div key={s.id} className="card-surface flex gap-4 p-4">
            <button onClick={() => setItems((p) => p.map((x) => x.id === s.id ? { ...x, votes: x.votes + 1 } : x))} className="flex flex-col items-center rounded-lg bg-muted px-3 py-2 text-sm font-bold text-primary-strong hover:bg-teal-soft" aria-label="Apoiar">
              <ThumbsUp className="h-4 w-4" />{s.votes}
            </button>
            <div className="flex-1">
              <div className="flex flex-wrap items-center gap-2 text-xs">
                <span className="rounded-full bg-sand px-2 py-0.5 font-bold">{s.category}</span>
                <span className={`rounded-full px-2 py-0.5 font-bold ${STATUS_TONE[s.status]}`}>{s.status}</span>
                <span className="text-muted-foreground">{s.anonymous ? "Anônimo" : s.author} · {new Date(s.date + "T12:00").toLocaleDateString("pt-BR")}</span>
              </div>
              <p className="mt-1.5">{s.text}</p>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
