import React, { useState, useEffect } from "react";
import { Coffee, AlarmClock, BrainCircuit, Heart, ChevronRight } from "lucide-react";

interface RestScreenProps {
  onComplete: () => void;
}

export default function RestScreen({ onComplete }: RestScreenProps) {
  const [secondsLeft, setSecondsLeft] = useState(60);

  useEffect(() => {
    // Web Audio chime function on completion
    const playChime = () => {
      try {
        const AudioContextClass = window.AudioContext || (window as any).webkitAudioContext;
        if (!AudioContextClass) return;
        const audioCtx = new AudioContextClass();
        
        // Success chord (arpeggio)
        const notes = [523.25, 659.25, 783.99, 1046.50]; // C5, E5, G5, C6
        notes.forEach((freq, idx) => {
          const osc = audioCtx.createOscillator();
          const gainNode = audioCtx.createGain();
          
          osc.type = "sine";
          osc.frequency.setValueAtTime(freq, audioCtx.currentTime + idx * 0.1);
          
          gainNode.gain.setValueAtTime(0.0, audioCtx.currentTime);
          gainNode.gain.linearRampToValueAtTime(0.1, audioCtx.currentTime + idx * 0.1 + 0.05);
          gainNode.gain.exponentialRampToValueAtTime(0.0001, audioCtx.currentTime + idx * 0.1 + 0.5);
          
          osc.connect(gainNode);
          gainNode.connect(audioCtx.destination);
          
          osc.start(audioCtx.currentTime + idx * 0.1);
          osc.stop(audioCtx.currentTime + idx * 0.1 + 0.6);
        });
      } catch (e) {
        console.warn("Sound synth failed", e);
      }
    };

    const timer = window.setInterval(() => {
      setSecondsLeft((prev) => {
        if (prev <= 1) {
          window.clearInterval(timer);
          playChime();
          // Auto complete can trigger or we let the user click
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => {
      window.clearInterval(timer);
    };
  }, []);

  const getPercentage = () => {
    return Math.round(((60 - secondsLeft) / 60) * 100);
  };

  return (
    <div className="max-w-xl mx-auto text-center space-y-6" id="rest-screen-container">
      <div className="inline-flex p-4 bg-[#5A5A40]/10 text-[#5A5A40] rounded-full animate-bounce">
        <Coffee className="w-10 h-10" />
      </div>

      <div className="space-y-2">
        <h2 className="text-3xl font-serif font-bold text-[#1a1a1a]">
          Descanso Obrigatório Ativo
        </h2>
        <p className="text-sm text-[#2c2c2a] max-w-sm mx-auto">
          Excelente esforço! Descanse 1 minuto inteiro antes de iniciar o próximo teste de elevação unilateral de quadril.
        </p>
      </div>

      {/* Countdown Card Widget */}
      <div className="bg-[#fafaf7] rounded-xl p-8 border border-[#e5e5df] shadow-xs relative overflow-hidden">
        
        {/* Progress Circle visual */}
        <div className="relative w-44 h-44 mx-auto flex items-center justify-center mb-6">
          <svg className="w-full h-full transform -rotate-90">
            <circle
              cx="88"
              cy="88"
              r="76"
              stroke="#e5e5df"
              strokeWidth="8"
              fill="transparent"
            />
            <circle
              cx="88"
              cy="88"
              r="76"
              stroke="#5A5A40"
              strokeWidth="8"
              fill="transparent"
              strokeDasharray={477}
              strokeDashoffset={477 - (477 * getPercentage()) / 100}
              className="transition-all duration-1000 ease-linear"
            />
          </svg>

          <div className="absolute inset-0 flex flex-col items-center justify-center space-y-1">
            <span className="text-xs text-[#8a8a7a] font-bold uppercase tracking-widest leading-none">
              Respire
            </span>
            <span className="text-5xl font-bold text-[#1a1a1a] font-mono">
              {secondsLeft}s
            </span>
          </div>
        </div>

        {/* Dynamic restorative tips */}
        <div className="p-4 bg-white rounded-lg border border-[#e5e5df] flex items-start gap-3 text-left">
          <div className="p-2 bg-[#5A5A40]/10 text-[#5A5A40] rounded-lg shrink-0 mt-0.5">
            {secondsLeft > 30 ? (
              <Heart className="w-4 h-4 animate-pulse" />
            ) : (
              <BrainCircuit className="w-4 h-4" />
            )}
          </div>
          <div>
            <h4 className="text-xs font-bold text-[#1a1a1a] uppercase tracking-wider">
              {secondsLeft > 30 ? "Foco na Oxigenação:" : "Preparo Mental:"}
            </h4>
            <p className="text-xs text-[#2c2c2a] mt-0.5 leading-relaxed">
              {secondsLeft > 30
                ? "Puxe o ar profundamente pelo nariz por 4 segundos e solte devagar pela boca por 6 segundos. Isso desacelera o ritmo cardíaco."
                : "A próxima etapa é a elevação pélvica unilateral isométrica. Ela exige equilíbrio extra apoiando em apenas uma das pernas."}
            </p>
          </div>
        </div>
      </div>

      <div className="pt-2">
        {secondsLeft > 0 ? (
          <button
            id="skip-rest-btn"
            onClick={onComplete}
            className="text-[10px] uppercase tracking-wider font-bold text-[#5A5A40] hover:text-[#4a4a34] bg-[#5A5A40]/5 hover:bg-[#5A5A40]/15 transition py-2.5 px-5 border-2 border-[#5A5A40] rounded-full cursor-pointer"
          >
            Pular descanso (Já estou recuperado)
          </button>
        ) : (
          <button
            id="proceed-after-rest"
            onClick={onComplete}
            className="w-full flex items-center justify-center gap-2 bg-[#5A5A40] hover:bg-[#4a4a34] active:scale-95 text-white py-4 px-6 rounded-full font-bold transition shadow-md uppercase tracking-wider text-xs cursor-pointer"
          >
            Continuar para Próxima Etapa
            <ChevronRight className="w-5 h-5" />
          </button>
        )}
      </div>
    </div>
  );
}
