import { useState, type ReactNode } from "react";
import { Link, useRouterState } from "@tanstack/react-router";
import { Bell, Menu, X, Bot, Sparkles } from "lucide-react";
import { ChatBox } from "./ChatBox";
import { Onboarding } from "./Onboarding";
import { useAuth } from "./AuthProvider";
import { useNotifications } from "@/lib/community";
import { getNavGroups } from "@/lib/navigation";

export function AppShell({ children }: { children: ReactNode }) {
  const path = useRouterState({ select: (s) => s.location.pathname });
  const { user, profile, isRH } = useAuth();
  const [open, setOpen] = useState(false);
  const [chat, setChat] = useState(false);
  const { data: notifs = [] } = useNotifications(!!user);
  const unread = user ? notifs.filter((n) => !n.read).length : 0;
  const navGroups = getNavGroups(isRH);

  const displayName = profile?.display_name?.trim() || user?.email?.split("@")[0] || "";
  const initials = displayName
    ? displayName
        .split(/\s+/)
        .map((part) => part[0])
        .filter(Boolean)
        .slice(0, 2)
        .join("")
        .toUpperCase()
    : "PH";
  const subtitle = [profile?.job_title?.trim(), profile?.team?.trim()].filter(Boolean).join(" · ");

  const sidebar = (
    <nav className="flex h-full flex-col gap-5 overflow-y-auto bg-navy-gradient px-4 py-5 text-navy-foreground">
      <Link
        to="/"
        className="flex items-center gap-3 rounded-xl bg-card p-2"
        onClick={() => setOpen(false)}
      >
        <img src="/favicon.png" alt="PeopleHub" className="h-10 w-10" />
        <span className="font-display text-lg font-bold text-navy">PeopleHub</span>
      </Link>
      {navGroups.map((g) => (
        <div key={g.group}>
          <p className="mb-1.5 px-2 text-[11px] font-bold uppercase tracking-wider text-navy-foreground/50">
            {g.group}
          </p>
          <ul className="space-y-0.5">
            {g.items.map((it) => {
              const active = path === it.to;
              return (
                <li key={it.to}>
                  <Link
                    to={it.to}
                    onClick={() => setOpen(false)}
                    className={`flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-semibold transition ${active ? "bg-primary text-primary-foreground" : "text-navy-foreground/80 hover:bg-navy-foreground/10"}`}
                  >
                    <it.icon className="h-4 w-4 shrink-0" />
                    <span className="flex-1 truncate">{it.label}</span>
                    {it.to === "/notificacoes" && unread > 0 && (
                      <span className="rounded-full bg-coral px-1.5 text-[11px] text-coral-foreground">
                        {unread}
                      </span>
                    )}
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
    <div className="flex min-h-screen w-full overflow-x-hidden">
      <aside className="sticky top-0 hidden h-screen w-64 shrink-0 lg:block">{sidebar}</aside>
      {open && (
        <div className="fixed inset-0 z-40 lg:hidden">
          <div className="absolute inset-0 bg-navy/50" onClick={() => setOpen(false)} />
          <aside className="relative h-full w-72 max-w-[85vw]">{sidebar}</aside>
        </div>
      )}
      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-30 flex h-16 items-center gap-3 border-b bg-background/90 px-4 backdrop-blur lg:px-8">
          <button
            className="rounded-lg p-1.5 hover:bg-muted lg:hidden"
            onClick={() => setOpen(true)}
            aria-label="Abrir menu"
          >
            <Menu className="h-6 w-6" />
          </button>
          <div className="flex-1" />
          <Link
            to="/notificacoes"
            className="relative rounded-full p-2 hover:bg-muted"
            aria-label="Notificações"
          >
            <Bell className="h-5 w-5" />
            {unread > 0 && (
              <span className="absolute right-1 top-1 h-2.5 w-2.5 rounded-full bg-coral" />
            )}
          </Link>
          {user ? (
            <Link
              to="/perfil"
              className="flex items-center gap-2 rounded-full py-1 pl-1 pr-2 transition hover:bg-muted"
            >
              <div className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-brand-gradient text-sm font-bold text-primary-foreground">
                {initials}
              </div>
              <div className="hidden text-sm leading-tight sm:block">
                <p className="flex items-center gap-1.5 font-bold">
                  <span className="max-w-[140px] truncate">{displayName || "Colaborador"}</span>
                  {isRH && (
                    <span className="rounded-full bg-coral-soft px-1.5 py-0.5 text-[10px] font-bold text-coral">
                      RH
                    </span>
                  )}
                </p>
                <p className="max-w-[180px] truncate text-xs text-muted-foreground">
                  {subtitle || user.email}
                </p>
              </div>
            </Link>
          ) : (
            <Link to="/auth" className="btn btn-primary !py-1.5 !text-xs">
              Entrar
            </Link>
          )}
        </header>
        <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-8 lg:px-8">{children}</main>
      </div>

      {/* Assistente IA 24h */}
      {chat && (
        <div className="fixed bottom-24 right-4 z-50 flex h-[520px] max-h-[75vh] w-[min(380px,calc(100vw-2rem))] flex-col overflow-hidden card-surface">
          <div className="flex items-center gap-2 bg-navy-gradient px-4 py-3 text-navy-foreground">
            <Sparkles className="h-4 w-4 text-primary" />
            <div className="flex-1">
              <p className="text-sm font-bold">Assistente PeopleHub</p>
              <p className="text-xs opacity-70">IA disponível 24h</p>
            </div>
            <button onClick={() => setChat(false)} aria-label="Fechar">
              <X className="h-4 w-4" />
            </button>
          </div>
          <ChatBox
            mode="geral"
            storageKey="chat-geral"
            greeting="Olá! Sou o assistente do PeopleHub. Posso tirar dúvidas sobre a plataforma, benefícios, treinamentos e mais. Como posso ajudar?"
          />
        </div>
      )}
      <button
        onClick={() => setChat((c) => !c)}
        aria-label="Abrir assistente"
        className="fixed bottom-5 right-4 z-50 grid h-14 w-14 place-items-center rounded-full bg-brand-gradient text-primary-foreground shadow-soft transition hover:scale-105"
      >
        {chat ? <X className="h-6 w-6" /> : <Bot className="h-6 w-6" />}
      </button>
      <Onboarding />
    </div>
  );
}

export function PageHeader({
  eyebrow,
  title,
  desc,
  action,
}: {
  eyebrow: string;
  title: string;
  desc?: string;
  action?: ReactNode;
}) {
  return (
    <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
      <div className="min-w-0">
        <p className="text-xs font-bold uppercase tracking-widest text-coral">{eyebrow}</p>
        <h1 className="mt-1 text-2xl font-bold text-navy sm:text-3xl">{title}</h1>
        {desc && <p className="mt-2 max-w-2xl text-muted-foreground">{desc}</p>}
      </div>
      {action}
    </div>
  );
}
