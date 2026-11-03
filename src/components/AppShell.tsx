import { useState, type ReactNode } from "react";
import { Link, useRouterState } from "@tanstack/react-router";
import {
  Home, Megaphone, CalendarDays, Trophy, Library, GraduationCap, ClipboardCheck, HeartPulse,
  Lightbulb, HelpCircle, Bell, Info, Menu, X, Bot, Sparkles,
} from "lucide-react";
import logo from "@/assets/peoplehub-logo.png.asset.json";
import { ChatBox } from "./ChatBox";
import { Onboarding } from "./Onboarding";
import { usePersisted, seedNotifications, type Notification } from "@/lib/store";

export const NAV = [
  { group: "Geral", items: [
    { to: "/", label: "Início", icon: Home },
    { to: "/notificacoes", label: "Notificações", icon: Bell },
  ]},
  { group: "Comunicação", items: [
    { to: "/avisos", label: "Quadro de Avisos", icon: Megaphone },
    { to: "/calendario", label: "Calendário", icon: CalendarDays },
    { to: "/conquistas", label: "Conquistas", icon: Trophy },
    { to: "/biblioteca", label: "Biblioteca", icon: Library },
    { to: "/faq", label: "Perguntas Frequentes", icon: HelpCircle },
  ]},
  { group: "Desenvolvimento", items: [
    { to: "/treinamentos", label: "Treinamentos", icon: GraduationCap },
    { to: "/avaliacao", label: "Avaliação Institucional", icon: ClipboardCheck },
  ]},
  { group: "Saúde e Bem-estar", items: [
    { to: "/bem-estar", label: "Bem-estar 24h", icon: HeartPulse },
    { to: "/sugestoes", label: "Caixinha de Sugestões", icon: Lightbulb },
  ]},
  { group: "PeopleHub", items: [{ to: "/sobre", label: "Sobre nós", icon: Info }] },
] as const;

export function AppShell({ children }: { children: ReactNode }) {
  const path = useRouterState({ select: (s) => s.location.pathname });
  const [open, setOpen] = useState(false);
  const [chat, setChat] = useState(false);
  const [notifs] = usePersisted<Notification[]>("notifications", seedNotifications);
  const unread = notifs.filter((n) => !n.read).length;

  const sidebar = (
    <nav className="flex h-full flex-col gap-5 overflow-y-auto bg-navy-gradient px-4 py-5 text-navy-foreground">
      <Link to="/" className="flex items-center gap-3 rounded-xl bg-card p-2" onClick={() => setOpen(false)}>
        <img src={logo.url} alt="PeopleHub" className="h-11 w-11 object-cover object-top" style={{ objectPosition: "50% 25%" }} />
        <span className="font-display text-lg font-bold text-navy">PeopleHub</span>
      </Link>
      {NAV.map((g) => (
        <div key={g.group}>
          <p className="mb-1.5 px-2 text-[11px] font-bold uppercase tracking-wider text-navy-foreground/50">{g.group}</p>
          <ul className="space-y-0.5">
            {g.items.map((it) => {
              const active = path === it.to;
              return (
                <li key={it.to}>
                  <Link to={it.to} onClick={() => setOpen(false)}
                    className={`flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-semibold transition ${active ? "bg-primary text-primary-foreground" : "text-navy-foreground/80 hover:bg-navy-foreground/10"}`}>
                    <it.icon className="h-4 w-4" />
                    <span className="flex-1">{it.label}</span>
                    {it.to === "/notificacoes" && unread > 0 && <span className="rounded-full bg-coral px-1.5 text-[11px] text-coral-foreground">{unread}</span>}
                  </Link>
                </li>
              );
            })}
          </ul>
        </div>
      ))}
    </nav>
  );

  return (
    <div className="flex min-h-screen w-full">
      <aside className="sticky top-0 hidden h-screen w-64 shrink-0 lg:block">{sidebar}</aside>
      {open && (
        <div className="fixed inset-0 z-40 lg:hidden">
          <div className="absolute inset-0 bg-navy/50" onClick={() => setOpen(false)} />
          <aside className="relative h-full w-72">{sidebar}</aside>
        </div>
      )}
      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-30 flex h-16 items-center gap-3 border-b bg-background/90 px-4 backdrop-blur lg:px-8">
          <button className="lg:hidden" onClick={() => setOpen(true)} aria-label="Abrir menu"><Menu className="h-6 w-6" /></button>
          <div className="flex-1" />
          <Link to="/notificacoes" className="relative rounded-full p-2 hover:bg-muted" aria-label="Notificações">
            <Bell className="h-5 w-5" />
            {unread > 0 && <span className="absolute right-1 top-1 h-2.5 w-2.5 rounded-full bg-coral" />}
          </Link>
          <div className="flex items-center gap-2">
            <div className="grid h-9 w-9 place-items-center rounded-full bg-brand-gradient text-sm font-bold text-primary-foreground">MC</div>
            <div className="hidden text-sm leading-tight sm:block"><p className="font-bold">Maria Clara</p><p className="text-xs text-muted-foreground">Analista · RH</p></div>
          </div>
        </header>
        <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-8 lg:px-8">{children}</main>
      </div>

      {/* Assistente IA 24h */}
      {chat && (
        <div className="fixed bottom-24 right-4 z-50 flex h-[520px] max-h-[75vh] w-[min(380px,calc(100vw-2rem))] flex-col overflow-hidden card-surface">
          <div className="flex items-center gap-2 bg-navy-gradient px-4 py-3 text-navy-foreground">
            <Sparkles className="h-4 w-4 text-primary" />
            <div className="flex-1"><p className="text-sm font-bold">Assistente PeopleHub</p><p className="text-xs opacity-70">IA disponível 24h</p></div>
            <button onClick={() => setChat(false)} aria-label="Fechar"><X className="h-4 w-4" /></button>
          </div>
          <ChatBox mode="geral" storageKey="chat-geral" greeting="Olá! Sou o assistente do PeopleHub. Posso tirar dúvidas sobre a plataforma, benefícios, treinamentos e mais. Como posso ajudar?" />
        </div>
      )}
      <button onClick={() => setChat((c) => !c)} aria-label="Abrir assistente"
        className="fixed bottom-5 right-4 z-50 grid h-14 w-14 place-items-center rounded-full bg-brand-gradient text-primary-foreground shadow-soft transition hover:scale-105">
        {chat ? <X className="h-6 w-6" /> : <Bot className="h-6 w-6" />}
      </button>
      <Onboarding />
    </div>
  );
}

export function PageHeader({ eyebrow, title, desc, action }: { eyebrow: string; title: string; desc?: string; action?: ReactNode }) {
  return (
    <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
      <div>
        <p className="text-xs font-bold uppercase tracking-widest text-coral">{eyebrow}</p>
        <h1 className="mt-1 text-3xl font-bold text-navy">{title}</h1>
        {desc && <p className="mt-2 max-w-2xl text-muted-foreground">{desc}</p>}
      </div>
      {action}
    </div>
  );
}
