import { createFileRoute, Link } from "@tanstack/react-router";
import { useMemo, useState } from "react";
import { BookOpen, Clock, Lightbulb, PlayCircle, GraduationCap, CheckCircle2 } from "lucide-react";
import { toast } from "sonner";
import { PageHeader } from "@/components/AppShell";
import { useAuth } from "@/components/AuthProvider";
import { supabase } from "@/integrations/supabase/client";
import { useCourseProgress, useRefresh } from "@/lib/community";
import { meta } from "@/lib/meta";
import { seedCourses, type Course } from "@/lib/store";
import { lessons } from "@/lib/demo-content";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";

export const Route = createFileRoute("/treinamentos")({
  head: () =>
    meta(
      "Treinamento e Desenvolvimento",
      "Materiais, tutoriais, dicas e cursos para jovens aprendizes até lideranças.",
    ),
  component: Treinamentos,
});

const LEVELS = ["Todos", "Jovem Aprendiz", "Júnior", "Pleno", "Sênior", "Liderança"];
const ICON = { Material: BookOpen, Tutorial: PlayCircle, Dica: Lightbulb, Curso: GraduationCap };

function Treinamentos() {
  const { user } = useAuth();
  const refresh = useRefresh();
  const {
    data: progressMap = {},
    isLoading: progressLoading,
    isError: progressError,
  } = useCourseProgress(!!user);
  const [guestProgress, setGuestProgress] = useState<Record<string, number>>({});
  const [saving, setSaving] = useState(false);

  const courses = useMemo(
    () =>
      seedCourses.map((c) => ({
        ...c,
        progress: user ? (progressMap[c.id] ?? 0) : (guestProgress[c.id] ?? c.progress),
      })),
    [user, progressMap, guestProgress],
  );

  const [level, setLevel] = useState("Todos");
  const list = courses.filter((c) => level === "Todos" || c.level === level);
  const [openId, setOpenId] = useState<string | null>(null);
  const open = courses.find((c) => c.id === openId) ?? null;
  const [step, setStep] = useState(0);
  const mods = open ? (lessons[open.id] ?? []) : [];

  const start = (c: Course) => {
    setOpenId(c.id);
    const total = lessons[c.id]?.length ?? 1;
    setStep(Math.min(Math.floor((c.progress / 100) * total), total - 1));
  };

  async function next() {
    if (!open || saving) return;
    const total = mods.length || 1;
    const p = Math.max(open.progress, Math.round(((step + 1) / total) * 100));

    if (user) {
      setSaving(true);
      const { error } = await supabase.from("course_progress").upsert(
        {
          user_id: user.id,
          course_id: open.id,
          progress: p,
          updated_at: new Date().toISOString(),
        },
        { onConflict: "user_id,course_id" },
      );
      setSaving(false);
      if (error) {
        toast.error("Não foi possível salvar seu progresso.");
        return;
      }
      void refresh("course_progress");
    } else {
      setGuestProgress((prev) => ({ ...prev, [open.id]: p }));
    }

    if (step + 1 < total) {
      setStep(step + 1);
      return;
    }
    toast.success(`Parabéns! Você concluiu "${open.title}" 🎓`);
    setOpenId(null);
  }

  return (
    <div>
      <PageHeader
        eyebrow="Desenvolvimento"
        title="Treinamento e Desenvolvimento"
        desc="Conteúdos pensados para cada fase da carreira — de jovens aprendizes a colaboradores experientes."
      />
      {!user && (
        <div className="mb-5 flex flex-wrap items-center justify-between gap-3 rounded-xl bg-teal-soft px-4 py-3 text-sm">
          <span>Entre na sua conta para salvar o progresso dos cursos no seu perfil.</span>
          <Link to="/auth" className="btn btn-primary !py-1.5">
            Entrar
          </Link>
        </div>
      )}
      {user && progressError && (
        <div className="mb-5 rounded-xl bg-coral-soft px-4 py-3 text-sm text-coral">
          Não foi possível carregar seu progresso salvo no momento.
        </div>
      )}
      <div className="mb-5 flex flex-wrap gap-2">
        {LEVELS.map((l) => (
          <button
            key={l}
            onClick={() => setLevel(l)}
            className={`btn !py-1.5 ${level === l ? "btn-primary" : "btn-ghost"}`}
          >
            {l}
          </button>
        ))}
      </div>
      {user && progressLoading && (
        <p className="mb-4 text-sm text-muted-foreground">Carregando seu progresso…</p>
      )}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {list.map((c) => {
          const I = ICON[c.kind];
          return (
            <article key={c.id} className="card-surface flex flex-col p-5">
              <div className="flex items-center justify-between">
                <span className="grid h-10 w-10 place-items-center rounded-xl bg-teal-soft text-primary-strong">
                  <I className="h-5 w-5" />
                </span>
                <span className="rounded-full bg-sand px-2.5 py-0.5 text-[11px] font-bold">
                  {c.level}
                </span>
              </div>
              <p className="mt-3 text-xs font-bold uppercase text-coral">{c.kind}</p>
              <h3 className="font-bold text-navy">{c.title}</h3>
              <p className="mt-1 flex-1 text-sm text-muted-foreground">{c.desc}</p>
              <p className="mt-3 flex items-center gap-1 text-xs text-muted-foreground">
                <Clock className="h-3.5 w-3.5" /> {c.minutes} min
              </p>
              <div className="mt-2 h-2 rounded-full bg-muted">
                <div
                  className="h-full rounded-full bg-brand-gradient transition-all"
                  style={{ width: `${c.progress}%` }}
                />
              </div>
              <button
                onClick={() => start(c)}
                className={`btn mt-4 ${c.progress === 100 ? "btn-ghost" : "btn-primary"}`}
              >
                {c.progress === 100 ? (
                  <>
                    <CheckCircle2 className="h-4 w-4" /> Concluído · Rever
                  </>
                ) : c.progress > 0 ? (
                  "Continuar"
                ) : (
                  "Começar"
                )}
              </button>
            </article>
          );
        })}
      </div>
      <Dialog open={!!open} onOpenChange={(o) => !o && setOpenId(null)}>
        <DialogContent className="max-w-xl">
          <DialogHeader>
            <DialogTitle className="text-navy">{open?.title}</DialogTitle>
          </DialogHeader>
          {mods[step] && (
            <div>
              <p className="text-xs font-bold uppercase text-coral">
                Módulo {step + 1} de {mods.length}
              </p>
              <h4 className="mt-1 font-bold text-navy">{mods[step].title}</h4>
              {mods[step].paragraphs.map((p, i) => (
                <p key={i} className="mt-2 text-sm">
                  {p}
                </p>
              ))}
              <div className="mt-5 flex justify-between gap-2">
                <button
                  className="btn btn-ghost"
                  disabled={step === 0 || saving}
                  onClick={() => setStep(step - 1)}
                >
                  Anterior
                </button>
                <button className="btn btn-primary" disabled={saving} onClick={() => void next()}>
                  {saving ? "Salvando…" : step + 1 < mods.length ? "Próximo módulo" : "Concluir"}
                </button>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
