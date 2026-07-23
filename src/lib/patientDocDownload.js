import jsPDF from "jspdf";

/**
 * Generates a printable, branded PDF from a patient document definition
 * ({ title, desc, content }) and triggers a direct download.
 * Provides true "free / open access" — no gating, no backend needed.
 */
export function downloadPatientDoc(doc, locale = "fr") {
  const pdf = new jsPDF({ unit: "pt", format: "a4" });
  const margin = 56;
  const pageWidth = pdf.internal.pageSize.getWidth();
  const pageHeight = pdf.internal.pageSize.getHeight();
  const maxWidth = pageWidth - margin * 2;
  let y = margin;

  // Header band
  pdf.setFillColor(10, 34, 64);
  pdf.rect(0, 0, pageWidth, 72, "F");
  pdf.setTextColor(255, 255, 255);
  pdf.setFont("helvetica", "bold");
  pdf.setFontSize(17);
  pdf.text("INAREF", margin, 32);
  pdf.setFont("helvetica", "normal");
  pdf.setFontSize(9);
  pdf.text(
    locale === "en"
      ? "Institute of Applied Neurosciences & Functional Rehabilitation"
      : "Institut de Neurosciences Appliquées et de Rééducation Fonctionnelle",
    margin,
    48
  );
  pdf.text(locale === "en" ? "Yaoundé, Cameroon" : "Yaoundé, Cameroun", margin, 61);

  y = 104;
  pdf.setTextColor(10, 34, 64);
  pdf.setFont("helvetica", "bold");
  pdf.setFontSize(15);
  const titleLines = pdf.splitTextToSize(doc.title, maxWidth);
  pdf.text(titleLines, margin, y);
  y += titleLines.length * 19 + 6;

  pdf.setDrawColor(0, 209, 255);
  pdf.setLineWidth(2);
  pdf.line(margin, y, margin + 64, y);
  y += 18;

  if (doc.desc) {
    pdf.setFont("helvetica", "italic");
    pdf.setFontSize(10);
    pdf.setTextColor(74, 85, 104);
    const descLines = pdf.splitTextToSize(doc.desc, maxWidth);
    pdf.text(descLines, margin, y);
    y += descLines.length * 14 + 14;
  }

  pdf.setFont("helvetica", "normal");
  pdf.setFontSize(10.5);
  pdf.setTextColor(40, 40, 40);
  const bodyLines = pdf.splitTextToSize(doc.content || "", maxWidth);
  const lineHeight = 15;
  bodyLines.forEach((line) => {
    if (y > pageHeight - margin) {
      pdf.addPage();
      y = margin;
    }
    pdf.text(line, margin, y);
    y += lineHeight;
  });

  // Footer with page numbers
  const pageCount = pdf.internal.getNumberOfPages();
  for (let i = 1; i <= pageCount; i++) {
    pdf.setPage(i);
    pdf.setFontSize(8);
    pdf.setTextColor(150, 150, 150);
    pdf.text(`INAREF — ${doc.title}`, margin, pageHeight - 26);
    pdf.text(`${i} / ${pageCount}`, pageWidth - margin, pageHeight - 26, { align: "right" });
  }

  const slug = String(doc.title)
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "");
  pdf.save(`INAREF-${slug}.pdf`);
}

export default downloadPatientDoc;