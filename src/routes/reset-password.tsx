import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";
import { meta } from "@/lib/meta";
export const Route = createFileRoute("/reset-password")({head:()=>meta("Redefinir senha","Defina uma nova senha para sua conta PeopleHub."),component:Reset});
function Reset(){const [recovery,setRecovery]=useState(false);const [password,setPassword]=useState("");const [confirm,setConfirm]=useState("");const [done,setDone]=useState(false);const [busy,setBusy]=useState(false);
useEffect(()=>{setRecovery(new URLSearchParams(window.location.hash.slice(1)).get("type")==="recovery");},[]);
async function submit(e:React.FormEvent){e.preventDefault();if(password!==confirm){toast.error("As senhas precisam ser iguais.");return;}setBusy(true);const {error}=await supabase.auth.updateUser({password});if(error)toast.error("Link inválido ou expirado. Solicite outro link.");else setDone(true);setBusy(false);}
return <div className="mx-auto max-w-md"><h1 className="mb-5 text-3xl font-bold">Redefinir senha</h1>{done?<><p>Senha atualizada.</p><Button asChild><Link to="/auth">Entrar</Link></Button></>:recovery?<form onSubmit={submit} className="space-y-4"><label className="block">Nova senha<input type="password" required minLength={8} className="field" value={password} onChange={e=>setPassword(e.target.value)}/></label><label className="block">Confirmar senha<input type="password" required minLength={8} className="field" value={confirm} onChange={e=>setConfirm(e.target.value)}/></label><Button disabled={busy}>Salvar nova senha</Button></form>:<><p>Abra o link de recuperação enviado ao seu e-mail.</p><Button asChild variant="outline"><Link to="/auth">Solicitar novo link</Link></Button></>}</div>;}