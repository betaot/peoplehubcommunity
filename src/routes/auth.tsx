import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useState } from "react";
import { toast } from "sonner";
import { LovableMark } from "@lovable.dev/cloud-auth-js/react";
import { lovable } from "@/integrations/lovable";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/components/AuthProvider";
import { meta } from "@/lib/meta";
export const Route = createFileRoute("/auth")({
  head: () => meta("Entrar", "Entre no PeopleHub para colaborar e acompanhar seu desenvolvimento."),
  component: AuthPage,
});
function AuthPage() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [mode, setMode] = useState<"login" | "signup" | "forgot">("login");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [name, setName] = useState("");
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState("");
  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setNotice("");
    try {
      if (mode === "forgot") {
        const { error } = await supabase.auth.resetPasswordForEmail(email, {
          redirectTo: `${window.location.origin}/reset-password`,
        });
        if (error) throw error;
        setNotice("Confira seu e-mail para redefinir a senha.");
      } else if (mode === "signup") {
        const { error } = await supabase.auth.signUp({
          email,
          password,
          options: { emailRedirectTo: window.location.origin, data: { display_name: name.trim() } },
        });
        if (error) throw error;
        setNotice("Cadastro recebido! Confirme seu e-mail antes de entrar.");
      } else {
        const { error } = await supabase.auth.signInWithPassword({ email, password });
        if (error) throw error;
        await navigate({ to: "/" });
      }
    } catch {
      toast.error(
        "Não foi possível concluir. Confira os dados e a confirmação do e-mail e tente novamente.",
      );
    } finally {
      setBusy(false);
    }
  }
  async function social(provider: "google" | "lovable") {
    setBusy(true);
    try {
      const result = await lovable.auth.signInWithOAuth(provider, {
        redirect_uri: window.location.origin,
      });
      if (result.error) throw result.error;
      if (!result.redirected) await navigate({ to: "/" });
    } catch {
      toast.error("Não foi possível entrar. Tente novamente.");
    } finally {
      setBusy(false);
    }
  }
  return (
    <div className="mx-auto max-w-md space-y-5">
      <h1 className="text-3xl font-bold text-navy">
        {user
          ? "Conta conectada"
          : mode === "signup"
            ? "Criar conta PeopleHub"
            : mode === "forgot"
              ? "Recuperar senha"
              : "Entrar no PeopleHub"}
      </h1>
      {user ? (
        <>
          <p>{user.email}</p>
          <Button asChild>
            <Link to="/perfil">Meu perfil</Link>
          </Button>
        </>
      ) : (
        <>
          <form onSubmit={submit} className="space-y-4">
            {mode === "signup" && (
              <label className="block text-sm font-semibold">
                Nome
                <input
                  required
                  maxLength={100}
                  className="field mt-1"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  autoComplete="name"
                />
              </label>
            )}
            <label className="block text-sm font-semibold">
              E-mail
              <input
                required
                type="email"
                className="field mt-1"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                autoComplete="email"
              />
            </label>
            {mode !== "forgot" && (
              <label className="block text-sm font-semibold">
                Senha
                <input
                  required
                  type="password"
                  minLength={8}
                  className="field mt-1"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  autoComplete={mode === "signup" ? "new-password" : "current-password"}
                />
              </label>
            )}
            <Button className="w-full" disabled={busy}>
              {busy
                ? "Aguarde…"
                : mode === "signup"
                  ? "Criar conta"
                  : mode === "forgot"
                    ? "Enviar link"
                    : "Entrar"}
            </Button>
            {notice && (
              <p role="status" className="rounded-lg bg-teal-soft p-3 text-sm">
                {notice}
              </p>
            )}
          </form>
          {mode !== "forgot" && (
            <div className="space-y-2">
              <Button
                variant="outline"
                className="w-full"
                disabled={busy}
                onClick={() => social("google")}
              >
                <svg aria-hidden="true" viewBox="0 0 24 24">
                  <path
                    fill="#4285F4"
                    d="M23.49 12.27c0-.79-.07-1.54-.19-2.27H12v4.51h6.47c-.29 1.48-1.14 2.73-2.4 3.58v3h3.86c2.26-2.09 3.56-5.17 3.56-8.82z"
                  />
                  <path
                    fill="#34A853"
                    d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.86-3c-1.08.72-2.45 1.16-4.07 1.16-3.13 0-5.78-2.11-6.73-4.96H1.29v3.09C3.26 21.3 7.31 24 12 24z"
                  />
                  <path
                    fill="#FBBC05"
                    d="M5.27 14.29c-.25-.72-.38-1.49-.38-2.29s.14-1.57.38-2.29V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.98-3.09z"
                  />
                  <path
                    fill="#EA4335"
                    d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.98 3.09c.95-2.85 3.6-4.96 6.73-4.96z"
                  />
                </svg>
                Continuar com Google
              </Button>
              <Button
                variant="outline"
                className="w-full"
                disabled={busy}
                onClick={() => social("lovable")}
              >
                <LovableMark />
                Continuar com Lovable
              </Button>
            </div>
          )}
          <div className="flex flex-wrap gap-2">
            <Button
              variant="link"
              onClick={() => {
                setMode(mode === "signup" ? "login" : "signup");
                setNotice("");
              }}
            >
              {mode === "signup" ? "Já tenho conta" : "Criar conta"}
            </Button>
            <Button variant="link" onClick={() => setMode("forgot")}>
              Esqueci minha senha
            </Button>
          </div>
          <Button variant="outline" asChild>
            <Link to="/">Continuar demonstração</Link>
          </Button>
        </>
      )}
    </div>
  );
}
