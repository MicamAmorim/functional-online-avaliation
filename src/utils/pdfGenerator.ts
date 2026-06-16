import { jsPDF } from "jspdf";
import { ALL_STAGES, getFolderForExercise } from "../exercisesData";
import { EvaluatedData, StageRecordingResult } from "../types";

export function generateEvaluationPDF(
  evaluated: EvaluatedData,
  results: { [stageId: string]: StageRecordingResult }
): Blob {
  const doc = new jsPDF({
    orientation: "portrait",
    unit: "mm",
    format: "a4",
  });

  const pageHeight = 297;
  const pageWidth = 210;
  const margin = 20;
  let y = margin;

  // Pre-configured colors
  const primaryColor = { r: 15, g: 23, b: 42 }; // Slate 900 #0f172a
  const accentColor = { r: 59, g: 130, b: 246 }; // Blue 500 #3b82f6
  const textColor = { r: 51, g: 65, b: 85 }; // Slate 700
  const lightBg = { r: 248, g: 250, b: 252 }; // Slate 50
  const dividerColor = { r: 226, g: 232, b: 240 }; // Slate 200

  // Helper: check page break
  const checkPageBreak = (neededHeight: number) => {
    if (y + neededHeight > pageHeight - margin) {
      doc.addPage();
      y = margin;
      drawHeaderFooter();
    }
  };

  // Helper: draw small header/footer on subsequent pages
  const drawHeaderFooter = () => {
    doc.setFont("helvetica", "normal");
    doc.setFontSize(8);
    doc.setTextColor(148, 163, 184); // Slate 400
    // Header
    doc.text("Avaliação Funcional Online - Relatório Técnico", margin, 10);
    doc.line(margin, 12, pageWidth - margin, 12);
    // Footer
    const pageCount = doc.getNumberOfPages();
    doc.text(`Página ${pageCount}`, pageWidth - margin - 15, pageHeight - 10);
  };

  // --- PAGE 1: COVER PAGE ---
  // Large background accent panel
  doc.setFillColor(primaryColor.r, primaryColor.g, primaryColor.b);
  doc.rect(0, 0, pageWidth, 90, "F");

  // Title on Cover page
  doc.setTextColor(255, 255, 255);
  doc.setFont("helvetica", "bold");
  doc.setFontSize(26);
  doc.text("RELATÓRIO DE AVALIAÇÃO", margin, 35);
  doc.setFontSize(20);
  doc.setFont("helvetica", "normal");
  doc.text("Funcional Online", margin + 1, 46);

  // Subtitle decoration line
  doc.setFillColor(accentColor.r, accentColor.g, accentColor.b);
  doc.rect(margin, 54, 30, 2, "F");

  // App platform detail
  doc.setFontSize(9);
  doc.setTextColor(148, 163, 184);
  doc.text("Protocolo Digital de Biomecânica e Cinesiologia", margin, 75);

  // Resume content details
  y = 110;
  doc.setTextColor(primaryColor.r, primaryColor.g, primaryColor.b);
  doc.setFont("helvetica", "bold");
  doc.setFontSize(14);
  doc.text("DADOS DO AVALIADO", margin, y);
  y += 6;
  doc.setDrawColor(accentColor.r, accentColor.g, accentColor.b);
  doc.setLineWidth(0.5);
  doc.line(margin, y, margin + 45, y);
  y += 10;

  // Metadata Card
  doc.setFillColor(lightBg.r, lightBg.g, lightBg.b);
  doc.rect(margin, y, pageWidth - 2 * margin, 52, "F");
  
  doc.setDrawColor(dividerColor.r, dividerColor.g, dividerColor.b);
  doc.setLineWidth(0.3);
  doc.rect(margin, y, pageWidth - 2 * margin, 52, "S");

  // Add metadata fields
  doc.setTextColor(primaryColor.r, primaryColor.g, primaryColor.b);
  doc.setFont("helvetica", "bold");
  doc.setFontSize(10);
  
  let labelX = margin + 5;
  let valX = margin + 40;
  
  doc.text("Nome Completo:", labelX, y + 8);
  doc.setFont("helvetica", "normal");
  doc.setTextColor(textColor.r, textColor.g, textColor.b);
  doc.text(evaluated.nome || "Não informado", valX, y + 8);

  y += 11;
  doc.setFont("helvetica", "bold");
  doc.setTextColor(primaryColor.r, primaryColor.g, primaryColor.b);
  doc.text("Idade:", labelX, y + 8);
  doc.setFont("helvetica", "normal");
  doc.setTextColor(textColor.r, textColor.g, textColor.b);
  doc.text(evaluated.idade ? `${evaluated.idade} anos` : "Não informada", valX, y + 8);

  y += 11;
  doc.setFont("helvetica", "bold");
  doc.setTextColor(primaryColor.r, primaryColor.g, primaryColor.b);
  doc.text("Data de Início:", labelX, y + 8);
  doc.setFont("helvetica", "normal");
  doc.setTextColor(textColor.r, textColor.g, textColor.b);
  const dataFormatada = new Date(evaluated.dataInicio).toLocaleString("pt-BR", { timeZone: "America/Sao_Paulo" });
  doc.text(dataFormatada, valX, y + 8);

  y += 11;
  doc.setFont("helvetica", "bold");
  doc.setTextColor(primaryColor.r, primaryColor.g, primaryColor.b);
  doc.text("Data de Conclusão:", labelX, y + 8);
  doc.setFont("helvetica", "normal");
  doc.setTextColor(textColor.r, textColor.g, textColor.b);
  const dataFimFormatada = evaluated.dataConclusao 
    ? new Date(evaluated.dataConclusao).toLocaleString("pt-BR", { timeZone: "America/Sao_Paulo" })
    : new Date().toLocaleString("pt-BR", { timeZone: "America/Sao_Paulo" });
  doc.text(dataFimFormatada, valX, y + 8);

  y += 22;

  // Observações gerais do avaliado
  doc.setFont("helvetica", "bold");
  doc.setTextColor(primaryColor.r, primaryColor.g, primaryColor.b);
  doc.setFontSize(11);
  doc.text("Observações Iniciais do Aluno", margin, y);
  y += 4;
  doc.setDrawColor(dividerColor.r, dividerColor.g, dividerColor.b);
  doc.line(margin, y, pageWidth - margin, y);
  y += 6;

  doc.setFont("helvetica", "normal");
  doc.setFontSize(10);
  doc.setTextColor(textColor.r, textColor.g, textColor.b);
  const obsText = evaluated.observacoes?.trim() || "Nenhuma observação informada pelo aluno.";
  const wrappedObs = doc.splitTextToSize(obsText, pageWidth - 2 * margin);
  doc.text(wrappedObs, margin, y);
  
  // Calculate height filled by obs
  y += wrappedObs.length * 5 + 15;

  // Security & Safety Disclaimer
  doc.setFillColor(254, 242, 242); // Warm Rose light
  doc.setDrawColor(252, 165, 165); // Red 300
  doc.rect(margin, pageHeight - 45, pageWidth - 2 * margin, 20, "F");
  doc.rect(margin, pageHeight - 45, pageWidth - 2 * margin, 20, "S");
  
  doc.setTextColor(220, 38, 38); // Red 600
  doc.setFont("helvetica", "bold");
  doc.setFontSize(9);
  doc.text("AVISO DE SEGURANÇA E PRIVACIDADE:", margin + 5, pageHeight - 39);
  doc.setFont("helvetica", "normal");
  doc.setTextColor(127, 29, 29); // Red 900
  const disclaimerText = "Os vídeos desta avaliação foram capturados e processados de forma 100% local no navegador para fins de análise cinesiológica de amplitude, eixos de movimento e compensações musculares.";
  const wrappedDisclaimer = doc.splitTextToSize(disclaimerText, pageWidth - 2 * margin - 10);
  doc.text(wrappedDisclaimer, margin + 5, pageHeight - 34);

  // --- PAGE 2: CHECKLIST & GRADES SUMMARY ---
  doc.addPage();
  y = margin;
  drawHeaderFooter();

  doc.setFont("helvetica", "bold");
  doc.setFontSize(14);
  doc.setTextColor(primaryColor.r, primaryColor.g, primaryColor.b);
  doc.text("LISTA DE GRAVAÇÕES CONCLUÍDAS", margin, y);
  y += 6;
  doc.line(margin, y, margin + 65, y);
  y += 10;

  // Header for summary table
  doc.setFontSize(9);
  doc.setFont("helvetica", "bold");
  doc.setFillColor(primaryColor.r, primaryColor.g, primaryColor.b);
  doc.setTextColor(255, 255, 255);
  doc.rect(margin, y, pageWidth - 2 * margin, 8, "F");
  doc.text("Exercício / Etapa de Filmagem & Local de Destino no ZIP", margin + 4, y + 5.5);
  doc.text("Duração", pageWidth - margin - 30, y + 5.5, { align: "right" });
  doc.text("Status", pageWidth - margin - 5, y + 5.5, { align: "right" });
  y += 8;

  ALL_STAGES.forEach((stage, idx) => {
    const nameStr = `${idx + 1}. ${stage.name}`;
    const wrappedNameArray = doc.splitTextToSize(nameStr, 125);
    const folder = getFolderForExercise(stage.exerciseId);
    const relativePath = `videos/${folder}/${stage.targetFileName}`;
    const wrappedPathArray = doc.splitTextToSize(`Arquivo: ${relativePath}`, 125);

    // Calculate height dynamically
    const rowHeight = (wrappedNameArray.length * 4) + (wrappedPathArray.length * 3.5) + 4;
    checkPageBreak(rowHeight);

    // Alternate background colors
    if (idx % 2 === 0) {
      doc.setFillColor(lightBg.r, lightBg.g, lightBg.b);
      doc.rect(margin, y, pageWidth - 2 * margin, rowHeight, "F");
    }

    doc.setDrawColor(dividerColor.r, dividerColor.g, dividerColor.b);
    doc.line(margin, y + rowHeight, pageWidth - margin, y + rowHeight);

    // Draw exercise and stage name (with wrap)
    doc.setFont("helvetica", "bold");
    doc.setTextColor(primaryColor.r, primaryColor.g, primaryColor.b);
    doc.setFontSize(8);
    let textY = y + 4;
    wrappedNameArray.forEach((lineText: string) => {
      doc.text(lineText, margin + 4, textY);
      textY += 4;
    });

    // Draw file path wrapped below name
    doc.setFont("helvetica", "normal");
    doc.setTextColor(100, 116, 139); // Slate 500
    doc.setFontSize(7.5);
    wrappedPathArray.forEach((lineText: string) => {
      doc.text(lineText, margin + 4, textY);
      textY += 3.5;
    });

    const result = results[stage.id];
    const durationStr = result ? `${result.duration}s` : "Não gravado";
    const statusText = result ? "CONCLUIDO" : "PENDENTE";

    // Draw duration on the right
    doc.setFont("helvetica", "normal");
    doc.setTextColor(textColor.r, textColor.g, textColor.b);
    doc.setFontSize(8);
    doc.text(durationStr, pageWidth - margin - 30, y + (rowHeight / 2) + 1, { align: "right" });

    // Draw Status on the far right
    if (result) {
      doc.setFont("helvetica", "bold");
      doc.setTextColor(16, 185, 129); // Green emerald
    } else {
      doc.setFont("helvetica", "bold");
      doc.setTextColor(239, 68, 68); // Red
    }
    doc.text(statusText, pageWidth - margin - 5, y + (rowHeight / 2) + 1, { align: "right" });

    y += rowHeight;
  });

  y += 15;

  // --- SUBSEQUENT PAGES: DETAILS OF EXERCISES ---
  ALL_STAGES.forEach((stage, idx) => {
    checkPageBreak(95); // require at least 95mm or break page

    y += 4;
    // Title of Stage Block
    doc.setFillColor(241, 245, 249); // slate 100
    doc.rect(margin, y, pageWidth - 2 * margin, 8, "F");
    
    doc.setFont("helvetica", "bold");
    doc.setFontSize(10);
    doc.setTextColor(primaryColor.r, primaryColor.g, primaryColor.b);
    doc.text(`ETAPA ${idx + 1}: ${stage.name.toUpperCase()}`, margin + 3, y + 5.5);
    
    // Left blue Accent strip
    doc.setFillColor(accentColor.r, accentColor.g, accentColor.b);
    doc.rect(margin, y, 1.5, 8, "F");
    y += 12;

    // Grid layout for info
    doc.setFontSize(9);
    // Perspective
    doc.setFont("helvetica", "bold");
    doc.text("Perspectiva:", margin, y);
    doc.setFont("helvetica", "normal");
    doc.setTextColor(textColor.r, textColor.g, textColor.b);
    doc.text(stage.perspective, margin + 28, y);
    
    // Status
    doc.setFont("helvetica", "bold");
    doc.setTextColor(primaryColor.r, primaryColor.g, primaryColor.b);
    doc.text("Status:", margin + 105, y);
    
    const result = results[stage.id];
    if (result) {
      doc.setFont("helvetica", "bold");
      doc.setTextColor(16, 185, 129); // Green emerald
      doc.text("CONCLUIDO", margin + 122, y);
    } else {
      doc.setFont("helvetica", "bold");
      doc.setTextColor(239, 68, 68); // Red
      doc.text("PENDENTE", margin + 122, y);
    }
    
    y += 7;

    // Video Youtube reference - Clickable URL link!
    doc.setFont("helvetica", "bold");
    doc.setTextColor(primaryColor.r, primaryColor.g, primaryColor.b);
    doc.text("Vídeo Exemplo:", margin, y);
    
    doc.setFont("helvetica", "normal");
    doc.setTextColor(37, 99, 235); // Blue link color
    const linkY = y;
    doc.text("Assistir demonstração (YouTube)", margin + 28, linkY, { link: stage.youtubeUrl } as any);
    // underline link
    doc.setDrawColor(37, 99, 235);
    doc.setLineWidth(0.2);
    doc.line(margin + 28, linkY + 0.5, margin + 78, linkY + 0.5);

    y += 7;

    // File Target inside ZIP (Vertical layout to avoid cutoff)
    doc.setFont("helvetica", "bold");
    doc.setTextColor(primaryColor.r, primaryColor.g, primaryColor.b);
    doc.text("Arquivo no ZIP:", margin, y);
    y += 4.5;

    doc.setFont("helvetica", "normal");
    doc.setTextColor(textColor.r, textColor.g, textColor.b);
    const folder = getFolderForExercise(stage.exerciseId);
    const fullPath = `videos/${folder}/${stage.targetFileName}`;
    const wrappedPathArray = doc.splitTextToSize(fullPath, pageWidth - 2 * margin - 10);
    wrappedPathArray.forEach((lineText: string) => {
      doc.text(lineText, margin + 4, y);
      y += 4.5;
    });

    y += 2.5;

    // Instructions block
    doc.setFont("helvetica", "bold");
    doc.setTextColor(primaryColor.r, primaryColor.g, primaryColor.b);
    doc.text("Instruções:", margin, y);
    doc.setFont("helvetica", "normal");
    doc.setTextColor(textColor.r, textColor.g, textColor.b);
    const instructionText = stage.instructions;
    const wrappedInstructions = doc.splitTextToSize(instructionText, pageWidth - 2 * margin - 28);
    doc.text(wrappedInstructions, margin + 28, y);
    y += wrappedInstructions.length * 4.5 + 4;

    // Evaluator Observations box (Left blank on purpose for human evaluator feedback)
    doc.setDrawColor(dividerColor.r, dividerColor.g, dividerColor.b);
    doc.setFillColor(255, 255, 255);
    doc.rect(margin + 28, y, pageWidth - 2 * margin - 28, 16, "FD");
    
    doc.setFont("helvetica", "normal");
    doc.setFontSize(8);
    doc.setTextColor(148, 163, 184); // slate 400
    doc.text("[Espaço reservado para parecer técnico / análise do profissional avaliador]", margin + 32, y + 4.5);
    doc.text("Amplitude: ______________________  Compensação: ______________________  Nota: ____ / 10", margin + 32, y + 11.5);
    
    y += 24;
  });

  // Convert PDF doc to blob
  const pdfBlob = doc.output("blob");
  return pdfBlob;
}
