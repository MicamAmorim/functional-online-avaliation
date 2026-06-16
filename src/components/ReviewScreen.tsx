import React, { useState } from "react";
import { ALL_STAGES, EXERCISES, getFolderForExercise } from "../exercisesData";
import { EvaluatedData, StageRecordingResult } from "../types";
import { generateEvaluationPDF } from "../utils/pdfGenerator";
import { generateEvaluationZIP } from "../utils/zipGenerator";
import { 
  FileArchive, 
  PlayCircle, 
  RotateCcw, 
  CheckCircle2, 
  FileText, 
  Users, 
  Calendar,
  AlertTriangle,
  Flame,
  Loader2,
  X
} from "lucide-react";

interface ReviewScreenProps {
  evaluated: EvaluatedData;
  results: { [stageId: string]: StageRecordingResult };
  onRedoStage: (stageId: string) => void;
  onResetAll?: () => void;
  isCompleted?: boolean;
  onContinueEvaluation?: () => void;
}

export default function ReviewScreen({ 
  evaluated, 
  results, 
  onRedoStage,
  onResetAll,
  isCompleted = true,
  onContinueEvaluation
}: ReviewScreenProps) {
  const [composingZip, setComposingZip] = useState(false);
  const [composingStep, setComposingStep] = useState("");
  const [activePreviewUrl, setActivePreviewUrl] = useState<string | null>(null);
  const [activePreviewTitle, setActivePreviewTitle] = useState("");

  const totalStagesCount = ALL_STAGES.length;
  const recordedCount = Object.keys(results).length;
  const allStagesRecorded = recordedCount === totalStagesCount;

  const handleGenerateZip = async () => {
    setComposingZip(true);
    try {
      setComposingStep("1/3 - Analisando gravações e gerando o parecer técnico...");
      await new Promise((resolve) => setTimeout(resolve, 800));

      // 1. Generate PDF
      setComposingStep("2/3 - Renderizando relatório analítico de Biomecânica em PDF...");
      const pdfBlob = generateEvaluationPDF(evaluated, results);
      await new Promise((resolve) => setTimeout(resolve, 800));

      // 2. Generate ZIP
      setComposingStep("3/3 - Compactando vídeos WebM e encriptando arquivos locais...");
      const zipBlob = await generateEvaluationZIP(evaluated, results, pdfBlob);

      // 3. Trigger Download
      const safeNome = (evaluated.nome || "aluno")
        .normalize("NFD")
        .replace(/[\u0300-\u036f]/g, "") // remove accents
        .toLowerCase()
        .replace(/\s+/g, "-") // spaces to hyphens
        .replace(/[^a-z0-9_-]/g, ""); // strip weird chars
      
      const safeData = new Date().toISOString().split("T")[0]; // YYYY-MM-DD
      const fileName = `avaliacao-funcional-online-${safeNome}-${safeData}.zip`;

      const downloadUrl = URL.createObjectURL(zipBlob);
      const tempAnchor = document.createElement("a");
      tempAnchor.href = downloadUrl;
      tempAnchor.download = fileName;
      document.body.appendChild(tempAnchor);
      tempAnchor.click();
      document.body.removeChild(tempAnchor);
      URL.revokeObjectURL(downloadUrl);

    } catch (e) {
      console.error("Failed to compile evaluation ZIP", e);
      alert("Ocorreu um erro ao gerar o arquivo ZIP. Verifique se o navegador possui armazenamento temporário disponível.");
    } finally {
      setComposingZip(false);
      setComposingStep("");
    }
  };

  const handleShowPreview = (url: string, title: string) => {
    setActivePreviewUrl(url);
    setActivePreviewTitle(title);
  };

  return (
    <div className="space-y-6 max-w-5xl mx-auto" id="review-screen-root">
      
      {/* Top Completion Header bar */}
      <div className="bg-[#2c2c2aa] bg-stone-900 text-[#f5f5f0] rounded-xl p-6 md:p-8 flex flex-col md:flex-row justify-between items-start md:items-center gap-6 shadow-sm border border-[#e5e5df]">
        <div className="space-y-2">
          <div className="inline-flex items-center gap-2 px-3 py-1 bg-white/10 border border-white/20 text-[#f5f5f0] rounded-full text-xs font-semibold uppercase tracking-wider">
            <Flame className="w-3.5 h-3.5 fill-current text-amber-400" />
            <span>{isCompleted ? "Avaliação de Movimento Concluída" : "Avaliação de Movimento em Andamento"}</span>
          </div>
          <h1 className="text-2xl md:text-3xl font-serif font-bold tracking-tight leading-tight text-white">
            {isCompleted ? "Pronto para Compilação Final" : "Checklist de Gravações Local"}
          </h1>
          <p className="text-[#c5c5be] text-sm max-w-lg leading-relaxed">
            {isCompleted 
              ? "Todas as gravações foram finalizadas com sucesso. Você pode revisar as etapas executadas, assistir às repetições e gerar o pacote contendo os arquivos originais e seu relatório."
              : "Você pode realizar as gravações de exercícios na ordem sugerida ou através do checklist abaixo."}
          </p>
        </div>

        <div className="shrink-0 w-full md:w-auto flex flex-col gap-3">
          {!isCompleted && onContinueEvaluation && (
            <button
               onClick={onContinueEvaluation}
               className="w-full md:w-auto flex items-center justify-center gap-2 bg-[#5A5A40] hover:bg-[#4a4a34] active:scale-[0.98] text-white font-bold py-3.5 px-6 rounded-full text-xs uppercase tracking-wider transition duration-200 shadow-md cursor-pointer border border-[#d1d1b8]/10 text-center"
            >
              Continuar avaliação
            </button>
          )}

          {composingZip ? (
            <div className="bg-[#5A5A40]/20 border border-[#d1d1b8]/30 text-white p-4 rounded-xl flex flex-col items-center gap-3 w-full md:w-72">
              <Loader2 className="w-7 h-7 text-[#d1d1b8] animate-spin" />
              <div className="text-center">
                <p className="text-xs font-semibold text-[#fafaf7]">Gerando pacote final...</p>
                <p className="text-[11px] text-[#c5c5be] mt-0.5 leading-tight font-medium">
                  {composingStep}
                </p>
              </div>
            </div>
          ) : (
            <div className="space-y-2">
              <button
                 id="generate-zip-primary"
                 onClick={handleGenerateZip}
                 disabled={!allStagesRecorded}
                 className={`w-full md:w-auto flex items-center justify-center gap-2 font-bold py-4 px-8 rounded-full text-xs uppercase tracking-wider transition duration-200 shadow-md border ${
                   allStagesRecorded
                     ? "bg-[#5A5A40] hover:bg-[#4a4a34] text-white border-[#d1d1b8]/20 cursor-pointer active:scale-[0.98]"
                     : "bg-stone-800 text-stone-500 border-stone-700 cursor-not-allowed"
                 }`}
              >
                <FileArchive className="w-5 h-5 text-amber-200" />
                Gerar ZIP da Avaliação
              </button>
              {!allStagesRecorded && (
                <p className="text-rose-400 text-[11px] font-medium text-center md:text-right">
                  Conclua todas as gravações para gerar o ZIP final.
                </p>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Grid: Metadata Card + Stats Summary */}
      <div className="grid grid-cols-1 md:grid-cols-12 gap-6">
        
        {/* Checked student metadata */}
        <div className="bg-[#fafaf7] rounded-xl border border-[#e5e5df] p-6 shadow-xs md:col-span-8 flex flex-col md:flex-row gap-5 items-start justify-between">
          <div className="space-y-4 w-full">
            <h3 className="text-[10px] font-bold text-[#8a8a7a] uppercase tracking-widest flex items-center gap-2 border-b border-[#e5e5df] pb-2">
              <Users className="w-4 h-4 text-[#8a8a7a]" />
              Dados Consolidados do Aluno
            </h3>
            
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-8 gap-y-4 text-sm mt-2">
              <div>
                <span className="text-[#8a8a7a] font-bold block text-[10px] uppercase tracking-wider">Nome Completo:</span>
                <span className="text-[#1a1a1a] font-serif font-bold text-lg block mt-0.5">{evaluated.nome}</span>
              </div>
              <div>
                <span className="text-[#8a8a7a] font-bold block text-[10px] uppercase tracking-wider">Idade Registrada:</span>
                <span className="text-[#1a1a1a] font-semibold block mt-0.5">
                  {evaluated.idade ? `${evaluated.idade} anos` : "Não informada"}
                </span>
              </div>
              <div>
                <span className="text-[#8a8a7a] font-bold block text-[10px] uppercase tracking-wider">Data de Execução:</span>
                <span className="text-[#2c2c22] text-xs font-semibold block flex items-center gap-1 mt-1 font-mono">
                  <Calendar className="w-3.5 h-3.5 text-[#5A5A40]" />
                  {new Date(evaluated.dataInicio).toLocaleString("pt-BR")}
                </span>
              </div>
              <div>
                <span className="text-[#8a8a7a] font-bold block text-[10px] uppercase tracking-wider">Observações do Aluno:</span>
                <span className="text-[#2c2c2aa] italic block line-clamp-2 text-xs mt-1">
                  {evaluated.observacoes || "Nenhuma informada"}
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Total stats card */}
        <div className="bg-[#fafaf7] rounded-xl border border-[#e5e5df] p-6 shadow-xs md:col-span-4 flex flex-col justify-between">
          <div className="space-y-1">
            <h3 className="text-[#8a8a7a] font-bold uppercase tracking-widest text-[10px]">
              Status das Gravações
            </h3>
            <div className="flex items-baseline gap-1 mt-2">
              <span className="text-5xl font-serif font-bold text-[#1a1a1a]">{recordedCount}</span>
              <span className="text-[#8a8a7a] font-bold text-lg">/ {totalStagesCount}</span>
            </div>
            <p className="text-xs text-[#2c2c2a] mt-2 leading-relaxed">
              {recordedCount === totalStagesCount 
                ? "Conclusão de 100%! Todas as perspectivas foram salvas na memória local."
                : "Atenção: Algumas etapas não foram gravadas. Recomenda-se realizar o checklist completo."}
            </p>
          </div>

          <div className="mt-4 pt-4 border-t border-[#e5e5df] flex justify-between text-[10px] font-bold uppercase tracking-wider text-[#8a8a7a]">
            <span>Pacote PDF</span>
            <span className="text-emerald-700 font-sans flex items-center gap-1 font-bold">
              <FileText className="w-3.5 h-3.5" />
              Incluso no ZIP
            </span>
          </div>
        </div>
      </div>

      {/* Main Checklist Directory Grid */}
      <div className="space-y-4">
        <h2 className="text-xl font-serif font-bold text-[#1a1a1a]">
          Checklist e Gravações de Exercícios
        </h2>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {EXERCISES.map((exercise) => {
            const exerciseFolder = getFolderForExercise(exercise.id);
            return (
              <div 
                key={exercise.id} 
                className="bg-[#fafaf7] rounded-xl border border-[#e5e5df] overflow-hidden shadow-xs hover:border-[#5A5A40]/30 transition-all duration-200 flex flex-col justify-between"
              >
                {/* Exercise Title Strip */}
                <div className="bg-[#f5f5f0] p-4 border-b border-[#e5e5df] flex justify-between items-center gap-2">
                  <div>
                    <span className="text-[10px] font-bold text-[#5A5A40] uppercase tracking-wider">
                      Exercício 0{exercise.id}
                    </span>
                    <h3 className="font-serif font-bold text-[#1a1a1a] text-sm mt-0.5">
                      {exercise.name}
                    </h3>
                  </div>
                  <span className="text-[10px] text-[#8a8a7a] font-bold font-mono leading-none shrink-0 bg-[#e5e5df]/55 px-2 py-1 rounded">
                    videos/{exerciseFolder}/
                  </span>
                </div>

                {/* Stages List within exercise */}
                <div className="p-4 space-y-3.5 divide-y divide-[#e5e5df]">
                  {exercise.stages.map((stage) => {
                    const stageKey = stage.id;
                    const result = results[stageKey];
                    return (
                      <div key={stage.id} className="pt-3.5 first:pt-0 flex justify-between items-center gap-4">
                        <div className="space-y-0.5">
                          <p className="text-xs font-bold text-[#2c2c2a] leading-tight">
                            {stage.name.replace(`${stage.exerciseName} — `, "")}
                          </p>
                          <div className="flex gap-2 items-center text-[10px] text-[#8a8a7a] font-mono">
                            <span>{stage.targetFileName}</span>
                            {result && (
                              <span className="text-[#5A5A40] font-bold">
                                ({result.duration}s de vídeo)
                              </span>
                            )}
                          </div>
                        </div>

                        <div className="flex gap-2 items-center shrink-0">
                          {result ? (
                            <>
                              {/* Option to Review recorded clip offline */}
                              <button
                                onClick={() => handleShowPreview(result.url, stage.name)}
                                className="p-2 bg-[#5A5A40]/10 hover:bg-[#5A5A40]/20 text-[#5A5A40] rounded-full transition duration-150 cursor-pointer"
                                title="Visualizar reprodução completa"
                              >
                                <PlayCircle className="w-4 h-4 fill-current" />
                              </button>
                              
                              {/* Option to Replace / Retake video */}
                              <button
                                onClick={() => onRedoStage(stage.id)}
                                className="p-2 bg-[#e5e5df]/55 hover:bg-[#e5e5df] text-[#2c2c2a] rounded-full transition duration-150 cursor-pointer"
                                title="Gravar por cima"
                              >
                                <RotateCcw className="w-4 h-4" />
                              </button>
                              <CheckCircle2 className="w-5 h-5 text-emerald-700 fill-current ml-1 shrink-0" />
                            </>
                          ) : (
                            <button
                              onClick={() => onRedoStage(stage.id)}
                              className="px-3 py-1.5 bg-[#5A5A40]/10 hover:bg-[#5A5A40]/20 border border-[#5A5A40]/25 text-[#4a4a35] text-[10px] font-bold uppercase tracking-wider rounded-full transition cursor-pointer"
                            >
                              Pendente (Gravar)
                            </button>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Safety and restart reset control options */}
      <div className="flex justify-between items-center p-4 bg-[#fafaf7] rounded-xl border border-[#e5e5df]">
        <span className="text-xs text-[#8a8a7a] font-medium leading-relaxed">
          Deseja reiniciar a avaliação do zero apagando os vídeos salvos locais?
        </span>
        {onResetAll && (
          <button
            onClick={() => {
              if (confirm("Quer mesmo limpar todos os vídeos e começar de novo do zero? Esta ação é irreversível.")) {
                onResetAll();
              }
            }}
            className="text-xs font-bold uppercase tracking-wider text-red-600 hover:text-red-800 transition cursor-pointer"
          >
            Limpar tudo
          </button>
        )}
      </div>

      {/* Preview media modal overlay */}
      {activePreviewUrl && (
        <div className="fixed inset-0 z-50 bg-stone-950/85 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-stone-900 rounded-xl overflow-hidden border border-[#e5e5df]/20 shadow-2xl w-full max-w-2xl">
            {/* Modal header */}
            <div className="p-4 bg-stone-950 border-b border-[#e5e5df]/10 flex justify-between items-center text-white">
              <h3 className="font-serif font-semibold text-sm text-[#f5f5f0] pr-4 truncate">
                {activePreviewTitle}
              </h3>
              <button 
                onClick={() => setActivePreviewUrl(null)}
                className="p-1.5 hover:bg-stone-800 rounded-lg transition text-slate-400 hover:text-white cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            
            {/* Video container */}
            <div className="aspect-video bg-black flex items-center justify-center">
              <video 
                src={activePreviewUrl} 
                className="w-full h-full object-contain"
                controls 
                autoPlay 
              />
            </div>
            
            {/* Modal Footer */}
            <div className="p-4 bg-stone-950/90 text-right">
              <button
                onClick={() => setActivePreviewUrl(null)}
                className="px-5 py-2.5 bg-[#5A5A40] hover:bg-[#4a4a34] transition text-xs font-bold uppercase tracking-wider text-white rounded-full"
              >
                Fechar Prévia
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
}
