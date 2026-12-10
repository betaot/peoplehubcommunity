import { createFileRoute } from "@tanstack/react-router";
import {
  Target,
  Eye,
  Users,
  ShieldCheck,
  Rocket,
  Handshake,
  HeartPulse,
  TrendingUp,
  Sparkles,
  BarChart3,
} from "lucide-react";
import { PageHeader } from "@/components/AppShell";
import { meta } from "@/lib/meta";
import logo from "@/assets/peoplehub-logo.png.asset.json";

export const Route = createFileRoute("/sobre")({
  head: () =>
    meta(
      "Sobre o PeopleHub",
      "Missão, visão e valores da plataforma integrada de gestão de pessoas PeopleHub.",
    ),
  component: Sobre,
});

const VALUES = [
  { icon: Users, t: "Valorização das pessoas", d: "Colocar o colaborador no centro das decisões." },
  {
    icon: ShieldCheck,
    t: "Ética e transparência",
    d: "Agir com responsabilidade, respeito e confidencialidade.",
  },
  { icon: Rocket, t: "Inovação", d: "Soluções tecnológicas que facilitam a gestão de pessoas." },
  { icon: Handshake, t: "Colaboração", d: "Trabalho em equipe e troca de conhecimentos." },
  { icon: HeartPulse, t: "Bem-estar", d: "Promover a saúde física e mental dos colaboradores." },
  {
    icon: TrendingUp,
    t: "Desenvolvimento contínuo",
    d: "Estimular o aprendizado e a evolução profissional.",
  },
  { icon: Sparkles, t: "Inclusão e respeito", d: "Valorizar a diversidade e acolher a todos." },
  {
    icon: BarChart3,
    t: "Compromisso com resultados",
    d: "Crescimento das empresas por meio de uma gestão mais eficiente.",
  },
];

function Sobre() {
  return (
    <div>
      <PageHeader
        eyebrow="PeopleHub"
        title="Sobre nós"
        desc="Nascemos para resolver três grandes desafios do RH: comunicação, treinamento e desenvolvimento, e saúde e bem-estar."
      />
      <div className="grid gap-6 md:grid-cols-[220px_1fr]">
        <img
          src={logo.url}
          alt="Logo PeopleHub"
          className="card-surface mx-auto w-full max-w-[200px] p-2 md:max-w-none"
        />
        <div className="grid gap-4 sm:grid-cols-2">
          <div className="card-surface p-6">
            <Target className="h-6 w-6 text-coral" />
            <h2 className="mt-2 text-lg font-bold text-navy">Missão</h2>
            <p className="mt-1 text-sm text-muted-foreground">
              Promover um ambiente de trabalho mais saudável, colaborativo e produtivo por meio de
              uma plataforma integrada que fortaleça a comunicação, o desenvolvimento profissional e
              o bem-estar dos colaboradores.
            </p>
          </div>
          <div className="card-surface p-6">
            <Eye className="h-6 w-6 text-primary" />
            <h2 className="mt-2 text-lg font-bold text-navy">Visão</h2>
            <p className="mt-1 text-sm text-muted-foreground">
              Ser referência em soluções digitais para Gestão de Pessoas, reconhecida por inovar na
              comunicação interna, no desenvolvimento de talentos e na promoção da saúde e qualidade
              de vida.
            </p>
          </div>
        </div>
      </div>
      <h2 className="mb-4 mt-10 text-xl font-bold text-navy">Nossos valores</h2>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {VALUES.map((v, i) => (
          <div key={v.t} className="card-surface p-5">
            <span
              className={`grid h-10 w-10 place-items-center rounded-xl ${i % 2 ? "bg-coral-soft text-coral" : "bg-teal-soft text-primary-strong"}`}
            >
              <v.icon className="h-5 w-5" />
            </span>
            <p className="mt-3 font-bold text-navy">{v.t}</p>
            <p className="mt-1 text-sm text-muted-foreground">{v.d}</p>
          </div>
        ))}
      </div>
      <div className="mt-10 grid gap-4 sm:grid-cols-3">
        {[
          [
            "R$ 12,5 mi",
            "perdidos por ano em falhas de comunicação numa empresa de 1.000 colaboradores",
          ],
          ["470 mil", "afastamentos anuais por transtornos mentais no Brasil"],
          ["R$ 4 : 1", "retorno para cada real investido em bem-estar"],
        ].map(([n, t]) => (
          <div key={n} className="rounded-2xl bg-navy-gradient p-6 text-navy-foreground">
            <p className="font-display text-3xl font-extrabold text-primary">{n}</p>
            <p className="mt-1 text-sm opacity-80">{t}</p>
          </div>
        ))}
      </div>
    </div>
  );
}
