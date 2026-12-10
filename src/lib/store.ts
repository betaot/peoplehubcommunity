import { useCallback, useEffect, useState } from "react";

/** Persists state in the browser (demo storage). Reads after hydration to avoid SSR mismatch. */
export function usePersisted<T>(key: string, initial: T) {
  const [value, setValue] = useState<T>(initial);
  useEffect(() => {
    try {
      const raw = localStorage.getItem("ph:" + key);
      if (raw) setValue(JSON.parse(raw));
    } catch {
      // Ignore malformed localStorage entries
    }
    const onSync = (e: Event) => {
      const d = (e as CustomEvent).detail;
      if (d?.key === key) setValue(d.value);
    };
    window.addEventListener("ph-sync", onSync);
    return () => window.removeEventListener("ph-sync", onSync);
  }, [key]);
  const set = useCallback(
    (next: T | ((prev: T) => T)) => {
      setValue((prev) => {
        const v = typeof next === "function" ? (next as (p: T) => T)(prev) : next;
        localStorage.setItem("ph:" + key, JSON.stringify(v));
        queueMicrotask(() =>
          window.dispatchEvent(new CustomEvent("ph-sync", { detail: { key, value: v } })),
        );
        return v;
      });
    },
    [key],
  );
  return [value, set] as const;
}

export const uid = () => Math.random().toString(36).slice(2, 10);

export type Notice = {
  id: string;
  title: string;
  body: string;
  type: "Comunicado" | "Evento" | "Prazo" | "Campanha" | "Material";
  date: string;
  pinned?: boolean;
};
export type Training = {
  id: string;
  title: string;
  date: string;
  time: string;
  mode: "Online" | "Presencial";
  instructor: string;
  seats: number;
  enrolled?: boolean;
};
export type Achievement = {
  id: string;
  author: string;
  team: string;
  text: string;
  date: string;
  likes: number;
  liked?: boolean;
};
export type Doc = {
  id: string;
  title: string;
  category: "Manuais" | "Políticas" | "Formulários" | "Treinamento" | "Saúde";
  size: string;
  updated: string;
};
export type Suggestion = {
  id: string;
  category: "Trabalho" | "Convivência" | "Bem-estar" | "Estrutura";
  text: string;
  anonymous: boolean;
  author?: string | undefined;
  date: string;
  votes: number;
  status: "Recebida" | "Em análise" | "Implementada";
};
export type Notification = { id: string; text: string; date: string; read: boolean; to: string };
export type Course = {
  id: string;
  title: string;
  level: "Jovem Aprendiz" | "Júnior" | "Pleno" | "Sênior" | "Liderança";
  kind: "Material" | "Tutorial" | "Dica" | "Curso";
  minutes: number;
  desc: string;
  progress: number;
};

const now = new Date();
const today = new Date(now.getFullYear(), now.getMonth(), now.getDate(), 12, 0, 0);
const d = (offset: number) => new Date(today.getTime() + offset * 864e5).toISOString().slice(0, 10);

export const seedNotices: Notice[] = [
  {
    id: "n1",
    title: "Novo modelo de trabalho híbrido",
    body: "A partir do próximo mês, as equipes administrativas terão 3 dias presenciais e 2 remotos. Confira a política completa na Biblioteca.",
    type: "Comunicado",
    date: d(-1),
    pinned: true,
  },
  {
    id: "n2",
    title: "Semana da Saúde Mental",
    body: "Palestras, rodas de conversa e atendimento com psicólogos durante toda a semana. Participe!",
    type: "Campanha",
    date: d(-2),
  },
  {
    id: "n3",
    title: "Entrega da autoavaliação semestral",
    body: "O prazo para envio da autoavaliação encerra na sexta-feira. Acesse a aba Avaliação.",
    type: "Prazo",
    date: d(-3),
  },
  {
    id: "n4",
    title: "Confraternização de fim de ano",
    body: "Reserve a data! Local e programação serão divulgados em breve.",
    type: "Evento",
    date: d(-5),
  },
  {
    id: "n5",
    title: "Guia de ergonomia no home office",
    body: "Material de apoio com dicas de postura e organização do espaço de trabalho.",
    type: "Material",
    date: d(-6),
  },
];

export const seedTrainings: Training[] = [
  {
    id: "t1",
    title: "Comunicação Não Violenta",
    date: d(2),
    time: "09:00",
    mode: "Online",
    instructor: "Ana Ribeiro",
    seats: 30,
  },
  {
    id: "t2",
    title: "Excel para o dia a dia",
    date: d(5),
    time: "14:00",
    mode: "Presencial",
    instructor: "Carlos Mota",
    seats: 18,
  },
  {
    id: "t3",
    title: "NR-1: riscos psicossociais",
    date: d(8),
    time: "10:00",
    mode: "Online",
    instructor: "Dra. Paula Lins",
    seats: 50,
  },
  {
    id: "t4",
    title: "Feedback para líderes",
    date: d(12),
    time: "15:30",
    mode: "Presencial",
    instructor: "Marcos Sales",
    seats: 15,
  },
  {
    id: "t5",
    title: "Integração de Jovens Aprendizes",
    date: d(16),
    time: "08:30",
    mode: "Presencial",
    instructor: "Equipe RH",
    seats: 25,
  },
  {
    id: "t6",
    title: "Gestão do tempo e prioridades",
    date: d(21),
    time: "11:00",
    mode: "Online",
    instructor: "Júlia Moura",
    seats: 40,
  },
];

export const seedAchievements: Achievement[] = [
  {
    id: "a1",
    author: "Camile Ferreira",
    team: "Atendimento",
    text: "Batemos 98% de satisfação dos clientes neste trimestre! Obrigada, time 💚",
    date: d(-1),
    likes: 24,
  },
  {
    id: "a2",
    author: "Ian Cassundé",
    team: "Tecnologia",
    text: "Concluímos a migração do sistema interno sem nenhuma parada. Orgulho da equipe!",
    date: d(-3),
    likes: 17,
  },
  {
    id: "a3",
    author: "Lorena Evelin",
    team: "Logística",
    text: "Completei minha certificação em gestão de projetos 🎓",
    date: d(-4),
    likes: 31,
  },
];

export const seedDocs: Doc[] = [
  {
    id: "d1",
    title: "Manual do Colaborador 2026",
    category: "Manuais",
    size: "2,4 MB",
    updated: d(-20),
  },
  {
    id: "d2",
    title: "Código de Ética e Conduta",
    category: "Políticas",
    size: "860 KB",
    updated: d(-60),
  },
  {
    id: "d3",
    title: "Política de Trabalho Híbrido",
    category: "Políticas",
    size: "540 KB",
    updated: d(-1),
  },
  {
    id: "d4",
    title: "Solicitação de férias",
    category: "Formulários",
    size: "120 KB",
    updated: d(-90),
  },
  {
    id: "d5",
    title: "Reembolso de despesas",
    category: "Formulários",
    size: "98 KB",
    updated: d(-45),
  },
  {
    id: "d6",
    title: "Guia de Onboarding",
    category: "Treinamento",
    size: "1,8 MB",
    updated: d(-15),
  },
  {
    id: "d7",
    title: "Cartilha de Saúde Mental (NR-1)",
    category: "Saúde",
    size: "1,1 MB",
    updated: d(-10),
  },
  {
    id: "d8",
    title: "Guia de ergonomia no home office",
    category: "Saúde",
    size: "720 KB",
    updated: d(-6),
  },
];

export const seedSuggestions: Suggestion[] = [
  {
    id: "s1",
    category: "Bem-estar",
    text: "Ter uma sala de descompressão com puffs e plantas.",
    anonymous: true,
    date: d(-2),
    votes: 12,
    status: "Em análise",
  },
  {
    id: "s2",
    category: "Trabalho",
    text: "Reuniões semanais curtas entre setores para alinhar prioridades.",
    anonymous: false,
    author: "Giulyana B.",
    date: d(-6),
    votes: 8,
    status: "Implementada",
  },
];

export const seedNotifications: Notification[] = [
  {
    id: "x1",
    text: "Novo comunicado: Novo modelo de trabalho híbrido",
    date: d(-1),
    read: false,
    to: "/avisos",
  },
  {
    id: "x2",
    text: 'Treinamento "Comunicação Não Violenta" em 2 dias',
    date: d(0),
    read: false,
    to: "/calendario",
  },
  {
    id: "x3",
    text: "A avaliação institucional deste mês está aberta",
    date: d(0),
    read: false,
    to: "/avaliacao",
  },
  {
    id: "x4",
    text: "Novo curso disponível: Liderança empática",
    date: d(-4),
    read: true,
    to: "/treinamentos",
  },
];

export const seedCourses: Course[] = [
  {
    id: "c1",
    title: "Primeiros passos na empresa",
    level: "Jovem Aprendiz",
    kind: "Tutorial",
    minutes: 20,
    desc: "Como funcionam os setores, ferramentas e rotinas.",
    progress: 0,
  },
  {
    id: "c2",
    title: "Postura profissional e comunicação",
    level: "Jovem Aprendiz",
    kind: "Curso",
    minutes: 45,
    desc: "Etiqueta, e-mails e como pedir ajuda.",
    progress: 0,
  },
  {
    id: "c3",
    title: "Organizando sua semana",
    level: "Júnior",
    kind: "Dica",
    minutes: 5,
    desc: "Método simples de priorização com blocos de tempo.",
    progress: 0,
  },
  {
    id: "c4",
    title: "Excel essencial",
    level: "Júnior",
    kind: "Curso",
    minutes: 90,
    desc: "Fórmulas, filtros e tabelas dinâmicas.",
    progress: 0,
  },
  {
    id: "c5",
    title: "Dando e recebendo feedback",
    level: "Pleno",
    kind: "Material",
    minutes: 15,
    desc: "Modelo SCI (Situação, Comportamento, Impacto).",
    progress: 0,
  },
  {
    id: "c6",
    title: "Gestão de projetos ágil",
    level: "Pleno",
    kind: "Curso",
    minutes: 120,
    desc: "Scrum e Kanban aplicados ao dia a dia.",
    progress: 0,
  },
  {
    id: "c7",
    title: "Mentoria de novos talentos",
    level: "Sênior",
    kind: "Tutorial",
    minutes: 30,
    desc: "Como compartilhar conhecimento com quem está chegando.",
    progress: 0,
  },
  {
    id: "c8",
    title: "Liderança empática",
    level: "Liderança",
    kind: "Curso",
    minutes: 75,
    desc: "Prevenção de burnout e gestão humanizada (NR-1).",
    progress: 0,
  },
  {
    id: "c9",
    title: "Reuniões que funcionam",
    level: "Liderança",
    kind: "Dica",
    minutes: 5,
    desc: "Pauta, tempo e próximos passos claros.",
    progress: 0,
  },
];
