import { createFileRoute, Link } from "@tanstack/react-router";
import {
  Megaphone,
  CalendarDays,
  GraduationCap,
  HeartPulse,
  Lightbulb,
  ClipboardCheck,
  PlayCircle,
  ArrowRight,
  Pin,
} from "lucide-react";
import { meta } from "@/lib/meta";
import { seedTrainings, seedCourses } from "@/lib/store";
import { useAuth } from "@/components/AuthProvider";
import { fmtDate, useCourseProgress, useNotices } from "@/lib/community";

export const Route = createFileRoute("/")({
  head: () =>
    meta(
      "Início",
      "PeopleHub: plataforma integrada de comunicação interna, treinamento e bem-estar para colaboradores.",
    ),
  component: Index,
});

function Index() {
  const { user, profile, ready } = useAuth();
  const {
    data: notices = [],
    isLoading: noticesLoading,
    isError: noticesError,
  } = useNotices(!!user);
  const { data: progressMap = {} } = useCourseProgress(!!user);
  const done = seedCourses.filter((c) => (user ? (progressMap[c.id] ?? 0) : 0) === 100).length;
  const upcoming = [...seedTrainings].sort((a, b) => a.date.localeCompare(b.date)).slice(0, 3);
  const displayName = profile?.display_name?.trim() || user?.email?.split("@")[0] || "";

  const quick = [
    { to: "/avisos", label: "Avisos", icon: Megaphone, tone: "bg-teal-soft text-primary-strong" },
    {
      to: "/treinamentos",
      label: "Treinamentos",
      icon: GraduationCap,
      tone: "bg-coral-soft text-coral",
    },
    {
      to: "/bem-estar",
      label: "Bem-estar 24h",
      icon: HeartPulse,
      tone: "bg-teal-soft text-primary-strong",
    },
    { to: "/sugestoes", label: "Sugestões", icon: Lightbulb, tone: "bg-coral-soft text-coral" },
  ] as const;

  return (
    <div className="space-y-8">
      <section className="relative overflow-hidden rounded-3xl bg-navy-gradient p-6 text-navy-foreground sm:p-8 md:p-10">
        <div className="absolute -right-16 -top-16 h-64 w-64 rounded-full bg-primary/30 blur-3xl" />
        <div className="absolute -bottom-20 right-24 h-56 w-56 rounded-full bg-coral/30 blur-3xl" />
        <p className="relative text-sm font-bold text-primary">
          {displayName ? `Olá, ${displayName} 👋` : "Boas-vindas ao PeopleHub 👋"}
        </p>
        <h1 className="relative mt-2 max-w-xl text-2xl font-extrabold sm:text-3xl md:text-4xl">
          Pessoas no centro. Comunicação, crescimento e bem-estar em um só lugar.
        </h1>
        <div className="relative mt-6 flex flex-wrap gap-3">
          <Link to="/avaliacao" className="btn btn-coral">
            <ClipboardCheck className="h-4 w-4" /> Responder avaliação do mês
          </Link>
          <button
            className="btn border border-navy-foreground/30 text-navy-foreground hover:bg-navy-foreground/10"
            onClick={() => window.dispatchEvent(new Event("ph-tutorial"))}
          >
            <PlayCircle className="h-4 w-4" /> Ver tutorial
          </button>
        </div>
      </section>

      <section className="grid grid-cols-2 gap-4 md:grid-cols-4">
        {quick.map((q) => (
          <Link
            key={q.to}
            to={q.to}
            className="card-surface flex flex-col gap-3 p-5 transition hover:-translate-y-0.5"
          >
            <span className={`grid h-11 w-11 place-items-center rounded-xl ${q.tone}`}>
              <q.icon className="h-5 w-5" />
            </span>
            <span className="font-bold text-navy">{q.label}</span>
          </Link>
        ))}
      </section>

      <section className="grid gap-6 lg:grid-cols-3">
        <div className="card-surface p-6 lg:col-span-2">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="text-lg font-bold text-navy">Últimos avisos</h2>
            <Link
              to="/avisos"
              className="flex items-center gap-1 text-sm font-bold text-primary-strong"
            >
              Ver todos <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
          {!ready || (user && noticesLoading) ? (
            <p className="text-sm text-muted-foreground">Carregando avisos…</p>
          ) : !user ? (
            <div className="rounded-xl bg-muted/60 p-5 text-sm">
              <p className="text-muted-foreground">
                Entre na sua conta para visualizar os comunicados oficiais da empresa.
              </p>
              <Link to="/auth" className="btn btn-primary mt-3 inline-flex">
                Entrar ou criar conta
              </Link>
            </div>
          ) : noticesError ? (
            <p className="text-sm text-destructive">
              Não foi possível carregar os avisos no momento.
            </p>
          ) : notices.length === 0 ? (
            <p className="text-sm text-muted-foreground">Nenhum aviso publicado no momento.</p>
          ) : (
            <ul className="divide-y">
              {notices.slice(0, 4).map((n) => (
                <li key={n.id} className="py-3">
                  <div className="flex items-center gap-2">
                    <span className="rounded-full bg-teal-soft px-2 py-0.5 text-[11px] font-bold text-primary-strong">
                      {n.type}
                    </span>
                    {n.pinned && <Pin className="h-3.5 w-3.5 text-coral" />}
                    <span className="text-xs text-muted-foreground">{fmtDate(n.created_at)}</span>
                  </div>
                  <p className="mt-1 font-semibold">{n.title}</p>
                  <p className="line-clamp-1 text-sm text-muted-foreground">{n.body}</p>
                </li>
              ))}
            </ul>
          )}
        </div>
        <div className="space-y-6">
          <div className="card-surface p-6">
            <h2 className="mb-3 flex items-center gap-2 text-lg font-bold text-navy">
              <CalendarDays className="h-5 w-5 text-coral" /> Próximos treinamentos
            </h2>
            <ul className="space-y-3">
              {upcoming.map((t) => (
                <li key={t.id} className="flex gap-3">
                  <div className="grid w-12 shrink-0 place-items-center rounded-lg bg-coral-soft py-1 text-coral">
                    <span className="text-lg font-extrabold leading-none">
                      {t.date.slice(8, 10)}
                    </span>
                    <span className="text-[10px] font-bold">
                      {new Date(t.date + "T12:00").toLocaleDateString("pt-BR", { month: "short" })}
                    </span>
                  </div>
                  <div>
                    <p className="text-sm font-semibold">{t.title}</p>
                    <p className="text-xs text-muted-foreground">
                      {t.time} · {t.mode}
                    </p>
                  </div>
                </li>
              ))}
            </ul>
          </div>
          <div className="card-surface p-6">
            <h2 className="text-lg font-bold text-navy">Seu desenvolvimento</h2>
            <p className="mt-1 text-sm text-muted-foreground">
              {done} de {seedCourses.length} conteúdos concluídos
            </p>
            <div className="mt-3 h-2.5 rounded-full bg-muted">
              <div
                className="h-full rounded-full bg-brand-gradient"
                style={{ width: `${(done / seedCourses.length) * 100}%` }}
              />
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
