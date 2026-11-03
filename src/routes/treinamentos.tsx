import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { BookOpen, Clock, Lightbulb, PlayCircle, GraduationCap, CheckCircle2 } from "lucide-react";
import { toast } from "sonner";
import { PageHeader } from "@/components/AppShell";
import { meta } from "@/lib/meta";
import { usePersisted, seedCourses, type Course } from "@/lib/store";

export const Route = createFileRoute("/treinamentos")({
  head: () => meta("Treinamento e Desenvolvimento", "Materiais, tutoriais, dicas e cursos para jovens aprendizes até lideranças."),
  component: Treinamentos,
});

const LEVELS = ["Todos", "Jovem Aprendiz", "Júnior", "Pleno", "Sênior", "Liderança"];
const ICON = { Material: BookOpen, Tutorial: PlayCircle, Dica: Lightbulb, Curso: GraduationCap };

function Treinamentos() {
  const [courses, setCourses] = usePersisted<Course[]>("courses", seedCourses);
  const [level, setLevel] = useState("Todos");
  const list = courses.filter((c) => level === "Todos" || c.level === level);
  const advance = (c: Course) => {
    const p = Math.min(100, c.progress + (c.progress < 100 ? 50 : 0));
    setCourses((prev) => prev.map((x) => x.id === c.id ? { ...x, progress: p } : x));
    if (p === 100) toast.success(`Parabéns! Você concluiu "${c.title}" 🎓`);
  };
  return (
    <div>
      <PageHeader eyebrow="Desenvolvimento" title="Treinamento e Desenvolvimento" desc="Conteúdos pensados para cada fase da carreira — de jovens aprendizes a colaboradores experientes." />
      <div className="mb-5 flex flex-wrap gap-2">{LEVELS.map((l) => <button key={l} onClick={() => setLevel(l)} className={`btn !py-1.5 ${level === l ? "btn-primary" : "btn-ghost"}`}>{l}</button>)}</div>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {list.map((c) => {
          const I = ICON[c.kind];
          return (
            <article key={c.id} className="card-surface flex flex-col p-5">
              <div className="flex items-center justify-between">
                <span className="grid h-10 w-10 place-items-center rounded-xl bg-teal-soft text-primary-strong"><I className="h-5 w-5" /></span>
                <span className="rounded-full bg-sand px-2.5 py-0.5 text-[11px] font-bold">{c.level}</span>
              </div>
              <p className="mt-3 text-xs font-bold uppercase text-coral">{c.kind}</p>
              <h3 className="font-bold text-navy">{c.title}</h3>
              <p className="mt-1 flex-1 text-sm text-muted-foreground">{c.desc}</p>
              <p className="mt-3 flex items-center gap-1 text-xs text-muted-foreground"><Clock className="h-3.5 w-3.5" /> {c.minutes} min</p>
              <div className="mt-2 h-2 rounded-full bg-muted"><div className="h-full rounded-full bg-brand-gradient transition-all" style={{ width: `${c.progress}%` }} /></div>
              <button onClick={() => advance(c)} disabled={c.progress === 100} className={`btn mt-4 ${c.progress === 100 ? "btn-ghost" : "btn-primary"}`}>
                {c.progress === 100 ? <><CheckCircle2 className="h-4 w-4" /> Concluído</> : c.progress > 0 ? "Continuar" : "Começar"}
              </button>
            </article>
          );
        })}
      </div>
    </div>
  );
}
