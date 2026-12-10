import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { Pin, Plus, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { PageHeader } from "@/components/AppShell";
import { meta } from "@/lib/meta";
import { useAuth } from "@/components/AuthProvider";
import { SignInGate } from "@/components/SignInGate";
import { supabase } from "@/integrations/supabase/client";
import { fmtDate, useNotices, useRefresh } from "@/lib/community";

export const Route = createFileRoute("/avisos")({
  head: () =>
    meta(
      "Quadro de Avisos",
      "Comunicados importantes, eventos internos, prazos, campanhas e materiais de apoio.",
    ),
  component: Avisos,
});

const TYPES = ["Comunicado", "Evento", "Prazo", "Campanha", "Material"] as const;

function Avisos() {
  const { user, isRH } = useAuth();
  const { data: notices = [], isLoading, isError } = useNotices(!!user);
  const refresh = useRefresh();
  const [filter, setFilter] = useState<string>("Todos");
  const [form, setForm] = useState(false);
  const [draft, setDraft] = useState({
    title: "",
    body: "",
    type: "Comunicado" as (typeof TYPES)[number],
  });
  if (!user) return <SignInGate title="Quadro de Avisos" />;

  const list = notices.filter((n) => filter === "Todos" || n.type === filter);
  async function run(p: PromiseLike<{ error: unknown }>, ok: string) {
    const { error } = await p;
    if (error) toast.error("Não foi possível concluir. Apenas o RH pode gerenciar avisos.");
    else {
      toast.success(ok);
      void refresh("notices");
    }
  }
  async function publish(e: React.FormEvent) {
    e.preventDefault();
    if (!draft.title.trim() || !draft.body.trim()) return;
    await run(
      supabase
        .from("notices")
        .insert({ title: draft.title.trim(), body: draft.body.trim(), type: draft.type }),
      "Aviso publicado para todos os colaboradores",
    );
    setDraft({ title: "", body: "", type: "Comunicado" });
    setForm(false);
  }

  return (
    <div>
      <PageHeader
        eyebrow="Comunicação"
        title="Quadro de Avisos"
        desc="Comunicados, eventos, prazos, campanhas e materiais de apoio para toda a empresa."
        action={
          isRH ? (
            <button className="btn btn-coral" onClick={() => setForm(!form)}>
              <Plus className="h-4 w-4" /> Novo aviso
            </button>
          ) : undefined
        }
      />
      {form && (
        <form onSubmit={publish} className="card-surface mb-6 grid gap-3 p-5">
          <input
            className="field"
            maxLength={150}
            placeholder="Título"
            value={draft.title}
            onChange={(e) => setDraft({ ...draft, title: e.target.value })}
          />
          <textarea
            className="field"
            rows={3}
            maxLength={2000}
            placeholder="Mensagem"
            value={draft.body}
            onChange={(e) => setDraft({ ...draft, body: e.target.value })}
          />
          <div className="flex flex-wrap gap-3">
            <select
              className="field !w-auto"
              value={draft.type}
              onChange={(e) =>
                setDraft({ ...draft, type: e.target.value as (typeof TYPES)[number] })
              }
            >
              {TYPES.map((t) => (
                <option key={t}>{t}</option>
              ))}
            </select>
            <button className="btn btn-primary">Publicar</button>
          </div>
        </form>
      )}
      <div className="mb-5 flex flex-wrap gap-2">
        {["Todos", ...TYPES].map((t) => (
          <button
            key={t}
            onClick={() => setFilter(t)}
            className={`btn !py-1.5 ${filter === t ? "btn-primary" : "btn-ghost"}`}
          >
            {t}
          </button>
        ))}
      </div>
      {isLoading ? (
        <div className="card-surface p-6 text-sm text-muted-foreground">Carregando avisos…</div>
      ) : isError ? (
        <div className="card-surface p-6 text-sm text-destructive">
          Não foi possível carregar os avisos no momento.
        </div>
      ) : list.length === 0 ? (
        <div className="card-surface p-6 text-sm text-muted-foreground">
          Nenhum aviso encontrado para este filtro.
        </div>
      ) : (
        <div className="grid gap-4 md:grid-cols-2">
          {list.map((n) => (
            <article
              key={n.id}
              className={`card-surface p-5 ${n.pinned ? "ring-2 ring-coral/40" : ""}`}
            >
              <div className="flex items-center justify-between">
                <span className="rounded-full bg-teal-soft px-2.5 py-0.5 text-xs font-bold text-primary-strong">
                  {n.type}
                </span>
                {isRH ? (
                  <div className="flex items-center gap-1">
                    <button
                      aria-label="Fixar"
                      onClick={() =>
                        run(
                          supabase.from("notices").update({ pinned: !n.pinned }).eq("id", n.id),
                          n.pinned ? "Aviso desafixado" : "Aviso fixado",
                        )
                      }
                      className={`rounded p-1.5 hover:bg-muted ${n.pinned ? "text-coral" : "text-muted-foreground"}`}
                    >
                      <Pin className="h-4 w-4" />
                    </button>
                    <button
                      aria-label="Excluir"
                      onClick={() =>
                        run(supabase.from("notices").delete().eq("id", n.id), "Aviso excluído")
                      }
                      className="rounded p-1.5 text-muted-foreground hover:bg-muted"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                ) : (
                  n.pinned && <Pin className="h-4 w-4 text-coral" />
                )}
              </div>
              <h3 className="mt-3 break-words text-lg font-bold text-navy">{n.title}</h3>
              <p className="mt-1 break-words text-sm text-muted-foreground">{n.body}</p>
              <p className="mt-3 text-xs text-muted-foreground">{fmtDate(n.created_at)}</p>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
