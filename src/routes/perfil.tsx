import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import { useAuth } from "@/components/AuthProvider";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { meta } from "@/lib/meta";
export const Route = createFileRoute("/perfil")({ head: () => meta("Meu perfil", "Gerencie seu nome, cargo e equipe no PeopleHub."), component: Profile });
function Profile() {
 const { user, profile, ready, refreshProfile } = useAuth();
 const [name,setName]=useState(""); const [job,setJob]=useState(""); const [team,setTeam]=useState(""); const [busy,setBusy]=useState(false);
 useEffect(()=>{setName(profile?.display_name ?? "");setJob(profile?.job_title ?? "");setTeam(profile?.team ?? "");},[profile]);
 if (!ready) return <p>Carregando…</p>;
 if (!user) return <div><h1 className="text-3xl font-bold">Meu perfil</h1><Button className="mt-4" asChild><Link to="/auth">Entrar para editar perfil</Link></Button></div>;
 async function save(e: React.FormEvent) {e.preventDefault();if(!user)return;setBusy(true);const {error}=await supabase.from("profiles").update({display_name:name.trim(),job_title:job.trim(),team:team.trim()}).eq("id",user.id); if(error)toast.error("Não foi possível salvar.");else{await refreshProfile();toast.success("Perfil salvo.");}setBusy(false);}
 return <div className="max-w-lg"><h1 className="mb-6 text-3xl font-bold text-navy">Meu perfil</h1><form onSubmit={save} className="space-y-4"><label className="block">Nome<input required maxLength={100} className="field" value={name} onChange={e=>setName(e.target.value)}/></label><label className="block">Cargo<input maxLength={100} className="field" value={job} onChange={e=>setJob(e.target.value)}/></label><label className="block">Equipe<input maxLength={100} className="field" value={team} onChange={e=>setTeam(e.target.value)}/></label><p className="text-sm text-muted-foreground">{user.email}</p><Button disabled={busy}>{busy?"Salvando…":"Salvar perfil"}</Button></form></div>;
}