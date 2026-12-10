import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { Heart, Trash2, Trophy } from "lucide-react";
import { toast } from "sonner";
import { PageHeader } from "@/components/AppShell";
import { meta } from "@/lib/meta";
import { useAuth } from "@/components/AuthProvider";
import { SignInGate } from "@/components/SignInGate";
import { supabase } from "@/integrations/supabase/client";
import { fmtDate, useAchievements, useRefresh } from "@/lib/community";

export const Route = createFileRoute("/conquistas")({
  head: () =>
    meta("Mural de Conquistas", "Espaço para compartilhar e celebrar as conquistas das equipes."),
  component: Conquistas,
});

function Conquistas() {
  const { user, profile, isRH } = useAuth();
  const { data: items = [], isLoading, isError } = useAchievements(!!user);
  const refresh = useRefresh();
  const [text, setText] = useState("");
  const [team, setTeam] = useState("");
  if (!user) return <SignInGate title="Mural de Conquistas" />;

  async function post(e: React.FormEvent) {
    e.preventDefault();
    if (!text.trim() || !user) return;
    const { error } = await supabase.from("achievements").insert({
      author_id: user.id,
      author_name: profile?.display_name || user.email?.split("@")[0] || "Colaborador",
      team: (team || profile?.team || "").trim(),
      text: text.trim(),
    });
    if (error) {
      toast.error("Não foi possível publicar.");
      return;
    }
    setText("");
    setTeam("");
    void refresh("achievements");
    toast.success("Conquista compartilhada! 🎉");
  }
  async function toggleLike(id: string, liked: boolean) {
    if (!user) return;
    const q = liked
      ? supabase.from("achievement_likes").delete().eq("achievement_id", id).eq("user_id", user.id)
      : supabase.from("achievement_likes").insert({ achievement_id: id, user_id: user.id });
    const { error } = await q;
    if (!error) void refresh("achievements");
  }
  async function remove(id: string) {
    const { error } = await supabase.from("achievements").delete().eq("id", id);
    if (error) toast.error("Não foi possível excluir.");
    else void refresh("achievements");
  }

  return (
    <div>
      <PageHeader
        eyebrow="Comunicação"
        title="Mural de Conquistas"
        desc="Celebre as vitórias do time — grandes ou pequenas."
      />
      <form onSubmit={post} className="card-surface mb-6 grid gap-3 p-5">
        <textarea
          className="field"
          rows={2}
          maxLength={1000}
          placeholder="Compartilhe uma conquista sua ou da equipe…"
          value={text}
          onChange={(e) => setText(e.target.value)}
        />
        <div className="flex flex-wrap gap-3">
          <input
            className="field max-w-xs"
            maxLength={100}
            placeholder="Equipe (opcional)"
            value={team}
            onChange={(e) => setTeam(e.target.value)}
          />
          <button className="btn btn-coral">
            <Trophy className="h-4 w-4" /> Publicar
          </button>
        </div>
      </form>
      {isLoading ? (
        <div className="card-surface p-6 text-sm text-muted-foreground">Carregando conquistas…</div>
      ) : isError ? (
        <div className="card-surface p-6 text-sm text-destructive">
          Não foi possível carregar o mural de conquistas.
        </div>
      ) : items.length === 0 ? (
        <div className="card-surface p-6 text-sm text-muted-foreground">
          Nenhuma conquista publicada ainda. Seja a primeira pessoa a celebrar!
        </div>
      ) : (
        <div className="grid gap-4 md:grid-cols-2">
          {items.map((a) => {
            const liked = a.achievement_likes.some((l) => l.user_id === user.id);
            const name = a.author_name || "Colaborador";
            return (
              <article key={a.id} className="card-surface p-5">
                <div className="flex items-center gap-3">
                  <div className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-brand-gradient font-bold text-primary-foreground">
                    {name
                      .split(" ")
                      .map((s) => s[0])
                      .slice(0, 2)
                      .join("")}
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="truncate font-bold text-navy">{name}</p>
                    <p className="truncate text-xs text-muted-foreground">
                      {a.team || "—"} · {fmtDate(a.created_at)}
                    </p>
                  </div>
                  {(a.author_id === user.id || isRH) && (
                    <button
                      aria-label="Excluir"
                      onClick={() => remove(a.id)}
                      className="rounded p-1.5 text-muted-foreground hover:bg-muted"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  )}
                </div>
                <p className="mt-3 break-words">{a.text}</p>
                <button
                  onClick={() => toggleLike(a.id, liked)}
                  className={`mt-3 flex items-center gap-1.5 text-sm font-bold ${liked ? "text-coral" : "text-muted-foreground"}`}
                >
                  <Heart className={`h-4 w-4 ${liked ? "fill-current" : ""}`} />{" "}
                  {a.achievement_likes.length} Parabéns
                </button>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
