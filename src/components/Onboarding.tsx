import { useEffect, useState } from "react";
import { Megaphone, GraduationCap, HeartPulse, Bot, PartyPopper } from "lucide-react";

const STEPS = [
  {
    icon: PartyPopper,
    title: "Bem-vindo ao PeopleHub!",
    text: "A comunidade da sua empresa em um só lugar: comunicação, desenvolvimento e bem-estar.",
  },
  {
    icon: Megaphone,
    title: "Fique sempre informado",
    text: "No Quadro de Avisos, Calendário, Biblioteca e Notificações você encontra comunicados, eventos, prazos e manuais.",
  },
  {
    icon: GraduationCap,
    title: "Cresça com a gente",
    text: "Na aba Treinamentos há materiais para cada fase da carreira. Todo mês, participe da Avaliação Institucional anônima.",
  },
  {
    icon: HeartPulse,
    title: "Cuide de você",
    text: "Conte com acolhimento 24h por IA, solicite apoio ao RH na aba Bem-estar e envie ideias pela Caixinha de Sugestões.",
  },
  {
    icon: Bot,
    title: "Dúvidas? Pergunte à IA",
    text: "O botão no canto inferior direito abre o assistente 24h. Você pode rever este tutorial na página Início.",
  },
];

export function Onboarding() {
  const [open, setOpen] = useState(false);
  const [i, setI] = useState(0);
  useEffect(() => {
    if (!localStorage.getItem("ph:onboarded")) setOpen(true);
    const h = () => {
      setI(0);
      setOpen(true);
    };
    window.addEventListener("ph-tutorial", h);
    return () => window.removeEventListener("ph-tutorial", h);
  }, []);
  if (!open) return null;
  const close = () => {
    localStorage.setItem("ph:onboarded", "1");
    setOpen(false);
  };
  const S = STEPS[i]!;
  return (
    <div className="fixed inset-0 z-[60] grid place-items-center bg-navy/60 p-4">
      <div className="w-full max-w-md overflow-hidden card-surface">
        <div className="grid place-items-center bg-brand-gradient py-10 text-primary-foreground">
          <S.icon className="h-14 w-14" />
        </div>
        <div className="p-6">
          <p className="text-xs font-bold text-coral">
            Tutorial · {i + 1} de {STEPS.length}
          </p>
          <h2 className="mt-1 text-xl font-bold text-navy">{S.title}</h2>
          <p className="mt-2 text-sm text-muted-foreground">{S.text}</p>
          <div className="mt-5 flex gap-1.5">
            {STEPS.map((_, k) => (
              <span
                key={k}
                className={`h-1.5 flex-1 rounded-full ${k <= i ? "bg-primary" : "bg-muted"}`}
              />
            ))}
          </div>
          <div className="mt-6 flex justify-between">
            <button className="btn btn-ghost" onClick={close}>
              Pular
            </button>
            {i < STEPS.length - 1 ? (
              <button className="btn btn-primary" onClick={() => setI(i + 1)}>
                Próximo
              </button>
            ) : (
              <button className="btn btn-coral" onClick={close}>
                Começar
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
