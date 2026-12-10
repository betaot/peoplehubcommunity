import { Link } from "@tanstack/react-router";
import { useAuth } from "@/components/AuthProvider";

export function SignInGate({ title }: { title: string }) {
  const { ready } = useAuth();
  if (!ready) return <p className="text-muted-foreground">Carregando…</p>;
  return (
    <div className="card-surface mx-auto max-w-md p-8 text-center">
      <h1 className="text-2xl font-bold text-navy">{title}</h1>
      <p className="mt-2 text-sm text-muted-foreground">
        Entre na sua conta para ver e participar. Tudo o que você publicar aparece para os colegas.
      </p>
      <Link to="/auth" className="btn btn-primary mt-5 inline-flex">
        Entrar ou criar conta
      </Link>
    </div>
  );
}
