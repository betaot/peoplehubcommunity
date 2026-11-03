import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { Heart, Trophy } from "lucide-react";
import { toast } from "sonner";
import { PageHeader } from "@/components/AppShell";
import { meta } from "@/lib/meta";
import { usePersisted, seedAchievements, uid, type Achievement } from "@/lib/store";

export const Route = createFileRoute("/conquistas")({
  head: () => meta("Mural de Conquistas", "Espaço para compartilhar e celebrar as conquistas das equipes."),
  component: Conquistas,
});

function Conquistas() {
  const [items, setItems] = usePersisted<Achievement[]>("achievements", seedAchievements);
  const [text, setText] = useState("");
  const [team, setTeam] = useState("");

  function post(e: React.FormEvent) {
    e.preventDefault();
    if (!text.trim()) return;
    setItems((p) => [{ id: uid(), author: "Maria Clara", team: team || "RH", text, date: new Date().toISOString().slice(0, 10), likes: 0 }, ...p]);
    setText(""); setTeam("");
    toast.success("Conquista compartilhada! 🎉");
  }

  return (
    <div>
      <PageHeader eyebrow="Comunicação" title="Mural de Conquistas" desc="Celebre as vitórias do time — grandes ou pequenas." />
      <form onSubmit={post} className="card-surface mb-6 grid gap-3 p-5">
        <textarea className="field" rows={2} placeholder="Compartilhe uma conquista sua ou da equipe…" value={text} onChange={(e) => setText(e.target.value)} />
        <div className="flex gap-3"><input className="field max-w-xs" placeholder="Equipe (opcional)" value={team} onChange={(e) => setTeam(e.target.value)} /><button className="btn btn-coral"><Trophy className="h-4 w-4" /> Publicar</button></div>
      </form>
      <div className="grid gap-4 md:grid-cols-2">
        {items.map((a) => (
          <article key={a.id} className="card-surface p-5">
            <div className="flex items-center gap-3">
              <div className="grid h-10 w-10 place-items-center rounded-full bg-brand-gradient font-bold text-primary-foreground">{a.author.split(" ").map((s) => s[0]).slice(0, 2).join("")}</div>
              <div><p className="font-bold text-navy">{a.author}</p><p className="text-xs text-muted-foreground">{a.team} · {new Date(a.date + "T12:00").toLocaleDateString("pt-BR")}</p></div>
            </div>
            <p className="mt-3">{a.text}</p>
            <button onClick={() => setItems((p) => p.map((x) => x.id === a.id ? { ...x, liked: !x.liked, likes: x.likes + (x.liked ? -1 : 1) } : x))}
              className={`mt-3 flex items-center gap-1.5 text-sm font-bold ${a.liked ? "text-coral" : "text-muted-foreground"}`}>
              <Heart className={`h-4 w-4 ${a.liked ? "fill-current" : ""}`} /> {a.likes} Parabéns
            </button>
          </article>
        ))}
      </div>
    </div>
  );
}
