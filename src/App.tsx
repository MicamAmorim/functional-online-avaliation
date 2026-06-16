import React, { useState, useEffect } from "react";
import { ALL_STAGES, EXERCISES, getFolderForExercise } from "./exercisesData";
import { EvaluatedData, StageRecordingResult } from "./types";
import WelcomeScreen from "./components/WelcomeScreen";
import CameraRecorder from "./components/CameraRecorder";
import RestScreen from "./components/RestScreen";
import ReviewScreen from "./components/ReviewScreen";
import { Activity, ShieldCheck, HeartPulse, Sparkles } from "lucide-react";

export default function App() {
  const [evaluated, setEvaluated] = useState<EvaluatedData | null>(null);
  const [currentStageIndex, setCurrentStageIndex] = useState(0);
  const [results, setResults] = useState<{ [stageId: string]: StageRecordingResult }>({});
  const [isCompleted, setIsCompleted] = useState(false);
  const [isResting, setIsResting] = useState(false);
  const [showReviewScreen, setShowReviewScreen] = useState(false);
  const [isRedoFromReview, setIsRedoFromReview] = useState(false);

  // Prevention against accidental tab close or page reload
  useEffect(() => {
    const handleBeforeUnload = (e: BeforeUnloadEvent) => {
      if (evaluated && !isCompleted) {
        const warningText = "Sua avaliação física está em andamento. Se você fechar ou atualizar a página, perderá todos os vídeos gravados localmente.";
        e.preventDefault();
        e.returnValue = warningText;
        return warningText;
      }
    };
    window.addEventListener("beforeunload", handleBeforeUnload);
    return () => {
      window.removeEventListener("beforeunload", handleBeforeUnload);
    };
  }, [evaluated, isCompleted]);

  // Handler: Start Evaluation
  const handleStartEvaluation = (data: EvaluatedData) => {
    setEvaluated(data);
    setCurrentStageIndex(0);
    setResults({});
    setIsCompleted(false);
    setIsResting(false);
    setShowReviewScreen(false);
    setIsRedoFromReview(false);
  };

  // Handler: Save video of current stage and advance
  const handleSaveStageVideo = (blob: Blob, duration: number) => {
    const currentStage = ALL_STAGES[currentStageIndex];
    
    // Revoke previous URL if we are replacing
    if (results[currentStage.id]) {
      URL.revokeObjectURL(results[currentStage.id].url);
    }

    const videoUrl = URL.createObjectURL(blob);
    const updatedResults = {
      ...results,
      [currentStage.id]: {
        blob,
        url: videoUrl,
        duration,
        recordedAt: new Date().toISOString(),
      },
    };
    setResults(updatedResults);

    if (isRedoFromReview) {
      setIsRedoFromReview(false);
      setIsResting(false);
      setShowReviewScreen(true);

      if (Object.keys(updatedResults).length === ALL_STAGES.length) {
        setIsCompleted(true);
        if (evaluated) {
          setEvaluated({
            ...evaluated,
            dataConclusao: evaluated.dataConclusao || new Date().toISOString(),
          });
        }
      } else {
        setIsCompleted(false);
      }
      return;
    }

    // If it's Exercise 3 (Elevação pélvica bilateral isométrica), trigger the mandatory rest
    if (currentStage.id === "ex3_bilateral") {
      setIsResting(true);
    } else {
      advanceStage(updatedResults);
    }
  };

  const advanceStage = (currentResultsState = results) => {
    const nextIndex = currentStageIndex + 1;
    if (nextIndex < ALL_STAGES.length) {
      setCurrentStageIndex(nextIndex);
    } else {
      // Finished all stages!
      if (evaluated) {
        setEvaluated({
          ...evaluated,
          dataConclusao: new Date().toISOString()
        });
      }
      setIsCompleted(true);
      setShowReviewScreen(true);
    }
  };

  // Handler: Completed Rest countdown
  const handleRestComplete = () => {
    setIsResting(false);
    advanceStage();
  };

  // Handler: Request a single stage redo from Review Screen
  const handleRedoStage = (stageId: string) => {
    const stageIdx = ALL_STAGES.findIndex((s) => s.id === stageId);
    if (stageIdx !== -1) {
      setCurrentStageIndex(stageIdx);
      setShowReviewScreen(false);
      setIsRedoFromReview(true);
      setIsResting(false);
      setIsCompleted(false);
    }
  };

  const continueEvaluation = () => {
    const firstPendingIndex = ALL_STAGES.findIndex(stage => !results[stage.id]);

    if (firstPendingIndex !== -1) {
      setCurrentStageIndex(firstPendingIndex);
      setShowReviewScreen(false);
      setIsRedoFromReview(false);
      setIsResting(false);
    } else {
      setShowReviewScreen(true);
      setIsCompleted(true);
    }
  };

  const goToReviewScreen = () => {
    setIsResting(false);
    setIsRedoFromReview(false);
    setShowReviewScreen(true);
    setIsCompleted(Object.keys(results).length === ALL_STAGES.length);
  };

  // Cleanup all object URLs and clear application memory on reset (Problema 1)
  const resetApplication = () => {
    // 1. Apagar todas as URLs temporárias de vídeo para evitar vazamento de memória (URL.revokeObjectURL)
    (Object.values(results) as StageRecordingResult[]).forEach((r) => {
      if (r && r.url) {
        try {
          URL.revokeObjectURL(r.url);
        } catch (e) {
          console.warn("Erro ao revogar URL temporária:", e);
        }
      }
    });

    // 2. Limpar qualquer dado salvo no localStorage e sessionStorage
    try {
      localStorage.clear();
      sessionStorage.clear();
    } catch (e) {
      console.warn("Erro ao limpar armazenamento do navegador:", e);
    }

    // 3. Resetar estados do fluxo e dados do aluno
    setEvaluated(null);
    setCurrentStageIndex(0);
    setResults({});
    setIsCompleted(false);
    setIsResting(false);
    setShowReviewScreen(false);
    setIsRedoFromReview(false);
  };

  return (
    <div className="min-h-screen bg-[#f5f5f0] flex flex-col justify-between text-[#2c2c2a]" id="main-applet-root">
      
      {/* Header bar */}
      <header className="sticky top-0 z-40 bg-white border-b border-[#e5e5df] shadow-sm px-6 py-4">
        <div className="max-w-6xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-3">
            <span className="p-2.5 bg-[#5A5A40] text-white rounded-full shadow-md flex items-center justify-center">
              <Activity className="w-5 h-5" />
            </span>
            <div>
              <span className="text-xl font-serif font-bold text-[#1a1a1a] block leading-tight">
                Avaliação Funcional Online
              </span>
              {evaluated && (
                <div className="text-[10px] text-[#8a8a7a] font-bold uppercase tracking-widest mt-0.5 leading-none">
                  Avaliando: {evaluated.nome}
                </div>
              )}
            </div>
          </div>

          <div className="flex items-center gap-3">
            <span className="hidden sm:inline-flex items-center gap-1.5 px-3 py-1.5 bg-[#d1d1b8] text-[#4a4a35] border border-[#e5e5df] rounded-lg text-xs font-semibold uppercase tracking-wider">
              <ShieldCheck className="w-3.5 h-3.5" />
              Processamento Local
            </span>
            {evaluated && !showReviewScreen && (
              <button
                onClick={() => {
                  if (isRedoFromReview) {
                    if (confirm("Deseja cancelar esta regravação e voltar para a tela final? O novo vídeo não será salvo.")) {
                      goToReviewScreen();
                    }
                  } else {
                    goToReviewScreen();
                  }
                }}
                className="text-xs font-bold uppercase tracking-wider border-2 border-[#5A5A40] text-[#5A5A40] hover:bg-[#5A5A40] hover:text-white transition py-2 px-4 rounded-full bg-transparent cursor-pointer"
              >
                {isRedoFromReview ? "Voltar à tela final" : "Tela final"}
              </button>
            )}
            {evaluated && !isCompleted && !isRedoFromReview && (
              <button
                onClick={() => {
                  if (confirm("Quer mesmo cancelar a avaliação atual? Seus vídeos serão perdidos.")) {
                    resetApplication();
                  }
                }}
                className="text-xs font-bold uppercase tracking-wider border-2 border-[#ef4444] text-[#ef4444] hover:bg-[#ef4444] hover:text-white transition py-2 px-4 rounded-full bg-transparent cursor-pointer"
              >
                Cancelar
              </button>
            )}
          </div>
        </div>
      </header>

      {/* Main Container Area */}
      <main className="flex-1 max-w-6xl w-full mx-auto p-4 md:p-8 flex flex-col justify-center">
        
        {!evaluated ? (
          <WelcomeScreen onStart={handleStartEvaluation} />
        ) : isResting ? (
          <RestScreen onComplete={handleRestComplete} />
        ) : showReviewScreen ? (
          <ReviewScreen 
            evaluated={evaluated} 
            results={results} 
            onRedoStage={handleRedoStage}
            onResetAll={resetApplication}
            onContinueEvaluation={continueEvaluation}
            isCompleted={Object.keys(results).length === ALL_STAGES.length}
          />
        ) : (
          <CameraRecorder
            stage={ALL_STAGES[currentStageIndex]}
            stageIndex={currentStageIndex}
            totalStages={ALL_STAGES.length}
            onSave={handleSaveStageVideo}
            onBack={currentStageIndex === 0 ? resetApplication : undefined}
          />
        )}

      </main>

      {/* Footer information block */}
      <footer className="bg-[#2c2c2a] text-[#f5f5f0] px-8 py-4 flex flex-col md:flex-row items-center justify-between gap-3 mt-12 border-t border-[#e5e5df]">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 bg-rose-500/15 rounded-full flex items-center justify-center">
            <HeartPulse className="w-4 h-4 text-rose-400 animate-pulse" />
          </div>
          <p className="text-xs leading-tight font-medium text-[#c5c5be]">
            <span className="font-bold text-rose-400">AVISO DE SEGURANÇA:</span> Caso sinta dor, tontura ou falta de ar, interrompa o teste imediatamente.
          </p>
        </div>
        <div className="text-[10px] text-[#8a8a7a] font-bold uppercase tracking-widest italic">
          Processamento 100% Local • Dados Protegidos
        </div>
      </footer>

    </div>
  );
}
