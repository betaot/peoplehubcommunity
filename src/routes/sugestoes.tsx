import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { ThumbsUp, Send } from "lucide-react";
import { toast } from "sonner";
import { PageHeader } from "@/components/AppShell";
import { meta } from "@/lib/meta";
import { useAuth } from "@/components/AuthProvider";
import { SignInGate } from "@/components/SignInGate";
import { supabase } from "@/integrations/supabase/client";
import { fmtDate, useRefresh, useSuggestions } from "@/lib/community";

export const Route = createFileRoute("/sugestoes")({
  head: () =>
    meta(
      "Caixinha de Sugestões",
      "Proponha melhorias para o trabalho e o convívio entre colaboradores, com opção anônima.",
    ),
  component: Sugestoes,
});

const CATS = ["Trabalho", "Convivência", "Bem-estar", "Estrutura"] as const;
const STATUSES = ["Recebida", "Em análise", "Implementada"] as const;
const STATUS_TONE: Record<string, string> = {
  Recebida: "bg-sand",
  "Em análise": "bg-coral-soft text-coral",
  Implementada: "bg-teal-soft text-primary-strong",
};

function Sugestoes() {
  const { user, profile, isRH } = useAuth();
  const { data: items = [], isLoading, isError } = useSuggestions(!!user);
  const refresh = useRefresh();
  const [text, setText] = useState("");
  const [cat, setCat] = useState<(typeof CATS)[number]>("Trabalho");
  const [anon, setAnon] = useState(true);
  if (!user) return <SignInGate title="Caixinha de Sugestões" />;

  async function send(e: React.FormEvent) {
    e.preventDefault();
    if (!user) return;
    if (text.trim().length < 5) {
      toast.error("Descreva sua sugestão com um pouco mais de detalhe.");
      return;
    }
    const { error } = await supabase.from("suggestions").insert({
      category: cat,
      text: text.trim(),
      anonymous: anon,
      author_id: anon ? null : user.id,
      author_name: anon ? "" : profile?.display_name || user.email?.split("@")[0] || "",
    });
    if (error) {
      toast.error("Não foi possível enviar.");
      return;
    }
    setText("");
    void refresh("suggestions");
    toast.success(
      anon
        ? "Sugestão anônima enviada ao RH. Seu nome não foi registrado."
        : "Sugestão enviada ao RH. Obrigado!",
    );
  }
  async function vote(id: string, voted: boolean) {
    if (!user) return;
    const { error } = voted
      ? await supabase
          .from("suggestion_votes")
          .delete()
          .eq("suggestion_id", id)
          .eq("user_id", user.id)
      : await supabase.from("suggestion_votes").insert({ suggestion_id: id, user_id: user.id });
    if (!error) void refresh("suggestions");
  }
  async function setStatus(id: string, status: string) {
    const { error } = await supabase.from("suggestions").update({ status }).eq("id", id);
    if (error) toast.error("Não foi possível atualizar.");
    else {
      toast.success("Status atualizado");
      void refresh("suggestions");
    }
  }

  return (
    <div>
      <PageHeader
        eyebrow="Saúde e Bem-estar"
        title="Caixinha de Sugestões"
        desc="Sua ideia pode melhorar o trabalho e o convívio de todos."
      />
      <form onSubmit={send} className="card-surface mb-6 grid gap-3 p-5">
        <div className="flex flex-wrap gap-2">
          {CATS.map((c) => (
            <button
              type="button"
              key={c}
              onClick={() => setCat(c)}
              className={`btn !py-1.5 ${cat === c ? "btn-primary" : "btn-ghost"}`}
            >
              {c}
            </button>
          ))}
        </div>
        <textarea
          className="field"
          rows={3}
          maxLength={800}
          placeholder="Escreva sua sugestão…"
          value={text}
          onChange={(e) => setText(e.target.value)}
        />
        <div className="flex flex-wrap items-center justify-between gap-3">
          <label className="flex items-center gap-2 text-sm">
            <input
              type="checkbox"
              checked={anon}
              onChange={(e) => setAnon(e.target.checked)}
              className="h-4 w-4 accent-primary"
            />{" "}
            Enviar anonimamente
          </label>
          <button className="btn btn-coral">
            <Send className="h-4 w-4" /> Enviar
          </button>
        </div>
      </form>
      {isLoading ? (
        <div className="card-surface p-6 text-sm text-muted-foreground">Carregando sugestões…</div>
      ) : isError ? (
        <div className="card-surface p-6 text-sm text-destructive">
          Não foi possível carregar as sugestões no momento.
        </div>
      ) : items.length === 0 ? (
        <div className="card-surface p-6 text-sm text-muted-foreground">
          Nenhuma sugestão enviada ainda. Compartilhe sua primeira ideia!
        </div>
      ) : (
        <div className="space-y-3">
          {[...items]
            .sort((a, b) => b.suggestion_votes.length - a.suggestion_votes.length)
            .map((s) => {
              const voted = s.suggestion_votes.some((v) => v.user_id === user.id);
              return (
                <div key={s.id} className="card-surface flex gap-3 p-4 sm:gap-4">
                  <button
                    onClick={() => vote(s.id, voted)}
                    className={`flex shrink-0 flex-col items-center rounded-lg px-3 py-2 text-sm font-bold text-primary-strong hover:bg-teal-soft ${voted ? "bg-teal-soft" : "bg-muted"}`}
                    aria-label="Apoiar"
                  >
                    <ThumbsUp className="h-4 w-4" />
                    {s.suggestion_votes.length}
                  </button>
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2 text-xs">
                      <span className="rounded-full bg-sand px-2 py-0.5 font-bold">
                        {s.category}
                      </span>
                      {isRH ? (
                        <select
                          aria-label="Status"
                          className="rounded-full border px-2 py-0.5 font-bold"
                          value={s.status}
                          onChange={(e) => setStatus(s.id, e.target.value)}
                        >
                          {STATUSES.map((t) => (
                            <option key={t}>{t}</option>
                          ))}
                        </select>
                      ) : (
                        <span
                          className={`rounded-full px-2 py-0.5 font-bold ${STATUS_TONE[s.status] ?? ""}`}
                        >
                          {s.status}
                        </span>
                      )}
                      <span className="text-muted-foreground">
                        {s.anonymous ? "Anônimo" : s.author_name || "Colaborador"} ·{" "}
                        {fmtDate(s.created_at)}
                      </span>
                    </div>
                    <p className="mt-1.5 break-words">{s.text}</p>
                  </div>
                </div>
              );
            })}
        </div>
      )}
    </div>
  );
}
