import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { Download, FileText, Search } from "lucide-react";
import { toast } from "sonner";
import { PageHeader } from "@/components/AppShell";
import { meta } from "@/lib/meta";
import { seedDocs } from "@/lib/store";
import { downloadDocPdf } from "@/lib/pdf";

export const Route = createFileRoute("/biblioteca")({
  head: () =>
    meta(
      "Biblioteca Digital",
      "Documentos, manuais, políticas e formulários da empresa em um só lugar.",
    ),
  component: Biblioteca,
});

const CATS = ["Todos", "Manuais", "Políticas", "Formulários", "Treinamento", "Saúde"];

function Biblioteca() {
  const [q, setQ] = useState("");
  const [cat, setCat] = useState("Todos");
  const docs = seedDocs.filter(
    (d) =>
      (cat === "Todos" || d.category === cat) && d.title.toLowerCase().includes(q.toLowerCase()),
  );
  return (
    <div>
      <PageHeader
        eyebrow="Comunicação"
        title="Biblioteca Digital"
        desc="Manuais, políticas e documentos sempre atualizados."
      />
      <div className="relative mb-4">
        <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
        <input
          className="field !pl-9"
          placeholder="Buscar documento…"
          value={q}
          onChange={(e) => setQ(e.target.value)}
        />
      </div>
      <div className="mb-5 flex flex-wrap gap-2">
        {CATS.map((c) => (
          <button
            key={c}
            onClick={() => setCat(c)}
            className={`btn !py-1.5 ${cat === c ? "btn-primary" : "btn-ghost"}`}
          >
            {c}
          </button>
        ))}
      </div>
      <div className="card-surface divide-y">
        {docs.map((d) => (
          <div key={d.id} className="flex flex-wrap items-center gap-3 p-4 sm:flex-nowrap sm:gap-4">
            <span className="grid h-10 w-10 shrink-0 place-items-center rounded-lg bg-coral-soft text-coral">
              <FileText className="h-5 w-5" />
            </span>
            <div className="min-w-0 flex-1">
              <p className="truncate font-semibold text-navy">{d.title}</p>
              <p className="text-xs text-muted-foreground">
                {d.category} · PDF · atualizado em{" "}
                {new Date(d.updated + "T12:00").toLocaleDateString("pt-BR")}
              </p>
            </div>
            <button
              className="btn btn-ghost ml-auto shrink-0 !py-1.5"
              onClick={() =>
                downloadDocPdf(d).then(
                  () => toast.success("Download concluído", { description: d.title }),
                  () => toast.error("Não foi possível gerar o arquivo."),
                )
              }
            >
              <Download className="h-4 w-4" /> Baixar
            </button>
          </div>
        ))}
        {docs.length === 0 && (
          <p className="p-6 text-sm text-muted-foreground">Nenhum documento encontrado.</p>
        )}
      </div>
    </div>
  );
}
