import type { Doc } from "./store";
import { documentBodies } from "./demo-content";

/** Generates a real PDF in the browser and triggers the download. */
export async function downloadDocPdf(doc: Doc) {
  const { jsPDF } = await import("jspdf");
  const pdf = new jsPDF({ unit: "mm", format: "a4" });
  pdf.setFillColor(20, 160, 160);
  pdf.rect(0, 0, 210, 22, "F");
  pdf.setTextColor(255, 255, 255);
  pdf.setFont("helvetica", "bold");
  pdf.setFontSize(16);
  pdf.text("PeopleHub", 15, 14);
  pdf.setTextColor(25, 40, 80);
  pdf.setFontSize(18);
  pdf.text(doc.title, 15, 38);
  pdf.setFont("helvetica", "normal");
  pdf.setFontSize(10);
  pdf.setTextColor(110, 110, 110);
  pdf.text(
    `${doc.category} · atualizado em ${new Date(doc.updated + "T12:00").toLocaleDateString("pt-BR")}`,
    15,
    45,
  );
  pdf.setTextColor(30, 30, 30);
  pdf.setFontSize(12);
  let y = 58;
  for (const p of documentBodies[doc.id] ?? ["Documento de demonstração."]) {
    const lines = pdf.splitTextToSize(p, 180) as string[];
    if (y + lines.length * 6 > 280) {
      pdf.addPage();
      y = 20;
    }
    pdf.text(lines, 15, y);
    y += lines.length * 6 + 5;
  }
  pdf.setFontSize(8);
  pdf.setTextColor(140, 140, 140);
  pdf.text("Documento ilustrativo gerado pelo PeopleHub para demonstração.", 15, 290);
  pdf.save(doc.title.replace(/[^\p{L}\p{N}]+/gu, "-") + ".pdf");
}
