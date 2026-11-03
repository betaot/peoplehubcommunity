import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { HeartPulse, Phone, CalendarCheck, Wind } from "lucide-react";
import { toast } from "sonner";
import { PageHeader } from "@/components/AppShell";
import { ChatBox } from "@/components/ChatBox";
import { meta } from "@/lib/meta";

export const Route = createFileRoute("/bem-estar")({
  head: () => meta("Saúde e Bem-estar", "Chat 24h com psicólogos e especialistas em saúde para prevenção do burnout."),
  component: BemEstar,
});

const SPECIALISTS = [
  { name: "Dra. Paula Lins", role: "Psicóloga · CRP 02/1234", online: true },
  { name: "Dr. Rafael Nunes", role: "Psicólogo organizacional", online: true },
  { name: "Lívia Araújo", role: "Nutricionista", online: false },
  { name: "Bruno Sales", role: "Educador físico · ergonomia", online: true },
];

function BemEstar() {
  const [mood, setMood] = useState<number | null>(null);
  const [breath, setBreath] = useState(false);
  return (
    <div>
      <PageHeader eyebrow="Saúde e Bem-estar" title="Bem-estar 24h" desc="Apoio emocional a qualquer hora. Converse, agende com um especialista e cuide de você." />
      <div className="grid gap-6 lg:grid-cols-[1.4fr_1fr]">
        <div className="card-surface flex h-[560px] flex-col overflow-hidden">
          <div className="flex items-center gap-3 border-b bg-coral-soft px-4 py-3">
            <HeartPulse className="h-5 w-5 text-coral" />
            <div><p className="text-sm font-bold text-navy">Acolhimento 24h</p><p className="text-xs text-muted-foreground">Conversa confidencial · um especialista pode continuar o atendimento</p></div>
          </div>
          <ChatBox mode="bem-estar" storageKey="chat-bemestar" greeting="Oi, que bom que você está aqui. Este é um espaço seguro e confidencial. Como você está se sentindo hoje?" />
        </div>
        <div className="space-y-5">
          <div className="card-surface p-5">
            <p className="font-bold text-navy">Como você está hoje?</p>
            <div className="mt-3 flex justify-between text-3xl">
              {["😞", "😕", "😐", "🙂", "😄"].map((e, i) => (
                <button key={i} onClick={() => { setMood(i); toast.success("Humor registrado. Obrigado por compartilhar!"); }} className={`rounded-xl p-1.5 transition ${mood === i ? "bg-teal-soft scale-110" : "hover:bg-muted"}`}>{e}</button>
              ))}
            </div>
          </div>
          <div className="card-surface p-5">
            <p className="mb-3 font-bold text-navy">Especialistas disponíveis</p>
            <ul className="space-y-3">
              {SPECIALISTS.map((s) => (
                <li key={s.name} className="flex items-center gap-3">
                  <div className="relative grid h-10 w-10 place-items-center rounded-full bg-teal-soft font-bold text-primary-strong">{s.name.split(" ").slice(-1)[0][0]}
                    <span className={`absolute bottom-0 right-0 h-3 w-3 rounded-full border-2 border-card ${s.online ? "bg-primary" : "bg-border"}`} /></div>
                  <div className="flex-1"><p className="text-sm font-semibold">{s.name}</p><p className="text-xs text-muted-foreground">{s.role}</p></div>
                  <button className="btn btn-ghost !px-3 !py-1.5" onClick={() => toast.success(`Atendimento solicitado com ${s.name}`, { description: "Você receberá uma notificação quando o especialista entrar no chat." })}><CalendarCheck className="h-4 w-4" /></button>
                </li>
              ))}
            </ul>
          </div>
          <div className="card-surface p-5">
            <p className="flex items-center gap-2 font-bold text-navy"><Wind className="h-4 w-4 text-primary" /> Pausa para respirar</p>
            <div className="mt-4 grid place-items-center">
              <div className={`grid h-28 w-28 place-items-center rounded-full bg-brand-gradient text-sm font-bold text-primary-foreground transition-transform duration-[4000ms] ${breath ? "scale-125" : "scale-90"}`}>{breath ? "Inspire" : "Expire"}</div>
            </div>
            <button className="btn btn-primary mt-4 w-full" onClick={() => setBreath((b) => !b)}>Próxima respiração</button>
          </div>
          <div className="rounded-xl bg-navy p-4 text-sm text-navy-foreground">
            <p className="flex items-center gap-2 font-bold"><Phone className="h-4 w-4" /> Precisa de ajuda urgente?</p>
            <p className="mt-1 opacity-80">CVV: ligue 188 (24h, gratuito) · SAMU: 192</p>
          </div>
        </div>
      </div>
    </div>
  );
}
