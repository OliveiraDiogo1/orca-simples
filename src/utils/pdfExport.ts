import jsPDF from "jspdf";

interface BudgetItem {
  id: string;
  description: string;
  quantity: number;
  unitPrice: number;
}

interface BudgetData {
  clientName: string;
  clientEmail: string;
  notes: string;
  items: BudgetItem[];
  logo?: string | null;
  companyName?: string;
  companyEmail?: string;
}

export const exportBudgetToPDF = async (data: BudgetData) => {
  const doc = new jsPDF();
  const pageWidth = doc.internal.pageSize.getWidth();
  let yPos = 20;

  // Header with logo
  if (data.logo) {
    try {
      doc.addImage(data.logo, "PNG", 15, yPos, 30, 30);
      yPos += 10;
    } catch (e) {
      console.log("Could not add logo to PDF");
    }
  }

  // Company info
  doc.setFontSize(20);
  doc.setFont("helvetica", "bold");
  doc.text(data.companyName || "Orçamento", data.logo ? 50 : 15, yPos);
  yPos += 8;

  if (data.companyEmail) {
    doc.setFontSize(10);
    doc.setFont("helvetica", "normal");
    doc.text(data.companyEmail, data.logo ? 50 : 15, yPos);
  }

  yPos = data.logo ? 60 : 40;

  // Date
  doc.setFontSize(10);
  doc.setFont("helvetica", "normal");
  const today = new Date().toLocaleDateString("pt-PT");
  doc.text(`Data: ${today}`, pageWidth - 50, 20);

  // Divider
  doc.setDrawColor(200, 200, 200);
  doc.line(15, yPos, pageWidth - 15, yPos);
  yPos += 15;

  // Client info
  doc.setFontSize(12);
  doc.setFont("helvetica", "bold");
  doc.text("Dados do Cliente", 15, yPos);
  yPos += 8;

  doc.setFontSize(10);
  doc.setFont("helvetica", "normal");
  doc.text(`Nome: ${data.clientName || "—"}`, 15, yPos);
  yPos += 6;
  doc.text(`Email: ${data.clientEmail || "—"}`, 15, yPos);
  yPos += 15;

  // Items table header
  doc.setFillColor(240, 240, 240);
  doc.rect(15, yPos - 5, pageWidth - 30, 10, "F");
  doc.setFont("helvetica", "bold");
  doc.text("Descrição", 17, yPos);
  doc.text("Qtd", 110, yPos);
  doc.text("Preço Unit.", 130, yPos);
  doc.text("Total", 165, yPos);
  yPos += 10;

  // Items
  doc.setFont("helvetica", "normal");
  let total = 0;

  data.items.forEach((item) => {
    const itemTotal = item.quantity * item.unitPrice;
    total += itemTotal;

    // Truncate description if too long
    const description = item.description.length > 40 
      ? item.description.substring(0, 37) + "..." 
      : item.description;

    doc.text(description || "—", 17, yPos);
    doc.text(item.quantity.toString(), 110, yPos);
    doc.text(`${item.unitPrice.toFixed(2)} €`, 130, yPos);
    doc.text(`${itemTotal.toFixed(2)} €`, 165, yPos);
    yPos += 8;

    // Check if we need a new page
    if (yPos > 270) {
      doc.addPage();
      yPos = 20;
    }
  });

  // Total
  yPos += 5;
  doc.setDrawColor(200, 200, 200);
  doc.line(15, yPos, pageWidth - 15, yPos);
  yPos += 10;

  doc.setFontSize(14);
  doc.setFont("helvetica", "bold");
  doc.text("Total:", 130, yPos);
  doc.text(`${total.toFixed(2)} €`, 165, yPos);
  yPos += 20;

  // Notes
  if (data.notes) {
    doc.setFontSize(10);
    doc.setFont("helvetica", "bold");
    doc.text("Notas:", 15, yPos);
    yPos += 6;

    doc.setFont("helvetica", "normal");
    const splitNotes = doc.splitTextToSize(data.notes, pageWidth - 30);
    doc.text(splitNotes, 15, yPos);
  }

  // Save
  const fileName = `orcamento_${data.clientName?.replace(/\s+/g, "_") || "cliente"}_${today.replace(/\//g, "-")}.pdf`;
  doc.save(fileName);
};
