import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { ChevronDown, Search } from "lucide-react";
import { PageHeader } from "@/components/AppShell";
import { meta } from "@/lib/meta";

export const Route = createFileRoute("/faq")({
  head: () =>
    meta(
      "Perguntas Frequentes",
      "Respostas rápidas sobre a plataforma PeopleHub, benefícios, treinamentos e bem-estar.",
    ),
  component: Faq,
});

const FAQ = [
  {
    q: "O que é o PeopleHub?",
    a: "Uma plataforma unificada de comunicação e colaboração da empresa, reunindo avisos, treinamentos, biblioteca, bem-estar e canais de escuta.",
  },
  {
    q: "Como me inscrevo em um treinamento?",
    a: 'Acesse o Calendário, escolha o treinamento e clique em "Inscrever-se". Você receberá uma notificação de confirmação e lembretes.',
  },
  {
    q: "A avaliação institucional é realmente anônima?",
    a: "Sim. As respostas não são vinculadas ao seu nome e só aparecem em resultados agregados.",
  },
  {
    q: "Com que frequência acontece a avaliação?",
    a: "Uma vez por mês. Quando estiver aberta, você recebe uma notificação.",
  },
  {
    q: "O chat de bem-estar funciona a qualquer hora?",
    a: "Sim, 24 horas por dia, por meio de acolhimento inicial com IA. Você também pode enviar uma solicitação de atendimento ao RH na aba Bem-estar.",
  },
  {
    q: "Minhas conversas no bem-estar são confidenciais?",
    a: "Sim. As conversas são sigilosas e não são compartilhadas com gestores.",
  },
  {
    q: "Posso enviar sugestões sem me identificar?",
    a: 'Pode. Na Caixinha de Sugestões, marque a opção "Enviar anonimamente".',
  },
  { q: "Onde encontro o manual do colaborador?", a: "Na Biblioteca Digital, categoria Manuais." },
  { q: "Como revejo o tutorial da plataforma?", a: 'Na página Início, clique em "Ver tutorial".' },
];

function Faq() {
  const [q, setQ] = useState("");
  const [open, setOpen] = useState<number | null>(0);
  const list = FAQ.filter((f) => (f.q + f.a).toLowerCase().includes(q.toLowerCase()));
  return (
    <div className="max-w-3xl">
      <PageHeader
        eyebrow="Comunicação"
        title="Perguntas Frequentes"
        desc="Não encontrou? Pergunte ao assistente 24h no canto da tela."
      />
      <div className="relative mb-5">
        <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
        <input
          className="field !pl-9"
          placeholder="Buscar pergunta…"
          value={q}
          onChange={(e) => setQ(e.target.value)}
        />
      </div>
      <div className="space-y-3">
        {list.length === 0 && (
          <p className="card-surface p-5 text-sm text-muted-foreground">
            Nenhuma pergunta encontrada para esta busca.
          </p>
        )}
        {list.map((f, i) => (
          <div key={f.q} className="card-surface overflow-hidden">
            <button
              className="flex w-full items-center justify-between p-4 text-left font-bold text-navy"
              onClick={() => setOpen(open === i ? null : i)}
            >
              {f.q}
              <ChevronDown className={`h-4 w-4 transition ${open === i ? "rotate-180" : ""}`} />
            </button>
            {open === i && <p className="px-4 pb-4 text-sm text-muted-foreground">{f.a}</p>}
          </div>
        ))}
      </div>
    </div>
  );
}
