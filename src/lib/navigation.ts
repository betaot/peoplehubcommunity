import {
  Home,
  Megaphone,
  CalendarDays,
  Trophy,
  Library,
  GraduationCap,
  ClipboardCheck,
  HeartPulse,
  Lightbulb,
  HelpCircle,
  Bell,
  Info,
  ShieldCheck,
  type LucideIcon,
} from "lucide-react";

export type NavItem = {
  to: string;
  label: string;
  icon: LucideIcon;
};

export type NavGroup = {
  group: string;
  items: readonly NavItem[];
};

export const BASE_NAV: readonly NavGroup[] = [
  {
    group: "Geral",
    items: [
      { to: "/", label: "Início", icon: Home },
      { to: "/notificacoes", label: "Notificações", icon: Bell },
    ],
  },
  {
    group: "Comunicação",
    items: [
      { to: "/avisos", label: "Quadro de Avisos", icon: Megaphone },
      { to: "/calendario", label: "Calendário", icon: CalendarDays },
      { to: "/conquistas", label: "Conquistas", icon: Trophy },
      { to: "/biblioteca", label: "Biblioteca", icon: Library },
      { to: "/faq", label: "Perguntas Frequentes", icon: HelpCircle },
    ],
  },
  {
    group: "Desenvolvimento",
    items: [
      { to: "/treinamentos", label: "Treinamentos", icon: GraduationCap },
      { to: "/avaliacao", label: "Avaliação Institucional", icon: ClipboardCheck },
    ],
  },
  {
    group: "Saúde e Bem-estar",
    items: [
      { to: "/bem-estar", label: "Bem-estar 24h", icon: HeartPulse },
      { to: "/sugestoes", label: "Caixinha de Sugestões", icon: Lightbulb },
    ],
  },
  { group: "PeopleHub", items: [{ to: "/sobre", label: "Sobre nós", icon: Info }] },
];

export const RH_NAV_GROUP: NavGroup = {
  group: "Gestão",
  items: [{ to: "/rh", label: "Painel do RH", icon: ShieldCheck }],
};

export function getNavGroups(isRH: boolean): NavGroup[] {
  return isRH ? [...BASE_NAV, RH_NAV_GROUP] : [...BASE_NAV];
}
