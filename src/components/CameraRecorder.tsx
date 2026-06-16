import React, { useState, useRef, useEffect } from "react";
import { RecordingStage } from "../types";
import { 
  Camera, 
  Video, 
  VideoOff, 
  Square, 
  Check, 
  RotateCcw, 
  Info, 
  AlertTriangle,
  Clock,
  Play
} from "lucide-react";

interface CameraRecorderProps {
  stage: RecordingStage;
  stageIndex: number;
  totalStages: number;
  onSave: (blob: Blob, duration: number) => void;
  onBack?: () => void;
}

type Mode = "IDLE" | "COUNTDOWN" | "RECORDING" | "PREVIEW";

export default function CameraRecorder({ 
  stage, 
  stageIndex, 
  totalStages, 
  onSave,
  onBack 
}: CameraRecorderProps) {
  const [mode, setMode] = useState<Mode>("IDLE");
  const [countdown, setCountdown] = useState(5);
  const [recordingSeconds, setRecordingSeconds] = useState(0);
  const [cameraError, setCameraError] = useState("");
  const [showFullDemo, setShowFullDemo] = useState(false);

  // Stream & Recorder references
  const streamRef = useRef<MediaStream | null>(null);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const recordedChunksRef = useRef<Blob[]>([]);
  
  // Element references
  const liveVideoRef = useRef<HTMLVideoElement | null>(null);
  const previewVideoRef = useRef<HTMLVideoElement | null>(null);

  // Timer references
  const countdownTimerRef = useRef<number | null>(null);
  const recordingTimerRef = useRef<number | null>(null);

  // Preview state
  const [recordedBlob, setRecordedBlob] = useState<Blob | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string>("");

  // Clean raw stream up on unmount or stage change (Problema 2)
  useEffect(() => {
    setMode("IDLE");
    setCountdown(5);
    setRecordingSeconds(0);
    setRecordedBlob(null);
    setCameraError("");
    setShowFullDemo(false);
    
    // Revoke previous URL to prevent memory leaks and clear visual preview
    setPreviewUrl((prev) => {
      if (prev) {
        try {
          URL.revokeObjectURL(prev);
        } catch (e) {
          console.warn("Erro ao revogar URL temporária de visualização:", e);
        }
      }
      return "";
    });

    return () => {
      stopCameraAndTimers();
    };
  }, [stage.id]);

  const stopCameraAndTimers = () => {
    if (countdownTimerRef.current) {
      window.clearInterval(countdownTimerRef.current);
      countdownTimerRef.current = null;
    }
    if (recordingTimerRef.current) {
      window.clearInterval(recordingTimerRef.current);
      recordingTimerRef.current = null;
    }
    if (streamRef.current) {
      streamRef.current.getTracks().forEach(track => track.stop());
      streamRef.current = null;
    }
  };

  // Synthesize synth audio beeps using built-in Web Audio API
  const playBeep = (frequency = 600, duration = 0.1) => {
    try {
      const AudioContextClass = window.AudioContext || (window as any).webkitAudioContext;
      if (!AudioContextClass) return;
      const audioCtx = new AudioContextClass();
      const oscillator = audioCtx.createOscillator();
      const gainNode = audioCtx.createGain();
      
      oscillator.type = "sine";
      oscillator.frequency.value = frequency;
      
      gainNode.gain.setValueAtTime(0.15, audioCtx.currentTime);
      gainNode.gain.exponentialRampToValueAtTime(0.0001, audioCtx.currentTime + duration);
      
      oscillator.connect(gainNode);
      gainNode.connect(audioCtx.destination);
      
      oscillator.start();
      oscillator.stop(audioCtx.currentTime + duration);
    } catch (e) {
      console.warn("Audio synth failed due to browser user-gesture restrictions", e);
    }
  };

  // 1. Prepare Camera
  const startCameraPreparation = async () => {
    setCameraError("");
    recordedChunksRef.current = [];
    setRecordedBlob(null);
    if (previewUrl) {
      URL.revokeObjectURL(previewUrl);
      setPreviewUrl("");
    }

    try {
      // Prompt user permissions
      const stream = await navigator.mediaDevices.getUserMedia({
        video: {
          width: { ideal: 1280 },
          height: { ideal: 720 },
          facingMode: "user"
        },
        audio: true
      });

      streamRef.current = stream;
      setMode("COUNTDOWN");
      setCountdown(5);

      // Bind local video element right away
      setTimeout(() => {
        if (liveVideoRef.current && streamRef.current) {
          liveVideoRef.current.srcObject = streamRef.current;
        }
      }, 100);

      // Start the interactive countdown
      playBeep(450, 0.1);
      
      let count = 5;
      countdownTimerRef.current = window.setInterval(() => {
        count -= 1;
        if (count > 0) {
          setCountdown(count);
          playBeep(450, 0.1);
        } else {
          // Play a sharp higher start beep
          playBeep(900, 0.3);
          if (countdownTimerRef.current) {
            window.clearInterval(countdownTimerRef.current);
            countdownTimerRef.current = null;
          }
          startRecording(stream);
        }
      }, 1000);

    } catch (err: any) {
      console.error("Camera access failed", err);
      setCameraError(
        "Não foi possível acessar a câmera ou o microfone. Recarregue a página, certifique-se de que de fato deu permissões e tente novamente."
      );
      setMode("IDLE");
    }
  };

  // 2. Start recording
  const startRecording = (stream: MediaStream) => {
    setMode("RECORDING");
    setRecordingSeconds(0);
    recordedChunksRef.current = [];

    // Find supported media types
    const candidateTypes = [
      "video/webm;codecs=vp9,opus",
      "video/webm;codecs=vp8,opus",
      "video/webm",
      "video/mp4"
    ];
    let selectedMime = "";
    for (const mime of candidateTypes) {
      if (typeof MediaRecorder !== "undefined" && MediaRecorder.isTypeSupported(mime)) {
        selectedMime = mime;
        break;
      }
    }

    try {
      const options = selectedMime ? { mimeType: selectedMime } : undefined;
      const recorder = new MediaRecorder(stream, options);

      recorder.ondataavailable = (event) => {
        if (event.data && event.data.size > 0) {
          recordedChunksRef.current.push(event.data);
        }
      };

      recorder.onstop = () => {
        const fullBlob = new Blob(recordedChunksRef.current, { type: selectedMime || "video/webm" });
        setRecordedBlob(fullBlob);
        const urlOutput = URL.createObjectURL(fullBlob);
        setPreviewUrl(urlOutput);
        setMode("PREVIEW");
        
        // Feed into preview tag when in preview mode
        setTimeout(() => {
          if (previewVideoRef.current) {
            previewVideoRef.current.src = urlOutput;
          }
        }, 150);
      };

      mediaRecorderRef.current = recorder;
      recorder.start(250); // Slice data every 250ms for low memory pressure

      // Timer counter
      recordingTimerRef.current = window.setInterval(() => {
        setRecordingSeconds(prev => prev + 1);
      }, 1000);

    } catch (e) {
      console.error("Fatal recording setup failed", e);
      setCameraError("Falha na inicialização do MediaRecorder do navegador.");
      setMode("IDLE");
    }
  };

  // 3. Stop recording
  const finishRecording = () => {
    if (recordingTimerRef.current) {
      window.clearInterval(recordingTimerRef.current);
      recordingTimerRef.current = null;
    }
    
    if (mediaRecorderRef.current && mediaRecorderRef.current.state !== "inactive") {
      mediaRecorderRef.current.stop();
    }
    
    // Release real camera stream input immediately
    if (streamRef.current) {
      streamRef.current.getTracks().forEach(track => track.stop());
      streamRef.current = null;
    }
  };

  // 4. Accept video and forward
  const handleUseVideo = () => {
    if (recordedBlob) {
      onSave(recordedBlob, recordingSeconds || 1);
    }
  };

  // 5. Retake
  const handleRetake = () => {
    recordedChunksRef.current = [];
    setRecordedBlob(null);
    if (previewUrl) {
      URL.revokeObjectURL(previewUrl);
      setPreviewUrl("");
    }
    setMode("IDLE");
  };

  const getPercentage = () => {
    return Math.round((stageIndex / totalStages) * 100);
  };

  const formatTime = (totalSeconds: number) => {
    const mins = Math.floor(totalSeconds / 60);
    const secs = totalSeconds % 60;
    return `${mins.toString().padStart(2, "0")}:${secs.toString().padStart(2, "0")}`;
  };

  return (
    <div className="space-y-6" id={`stage-card-${stage.id}`}>
      {/* Top Progress bar */}
      <div className="bg-[#fafaf7] p-5 rounded-xl border border-[#e5e5df] shadow-xs space-y-3">
        <div className="flex justify-between text-xs font-bold text-[#8a8a7a] uppercase tracking-widest leading-none">
          <span>{stage.exerciseName}</span>
          <span className="text-[#5A5A40] font-bold">Etapa {stageIndex + 1} de {totalStages}</span>
        </div>
        <div className="w-full bg-[#e5e5df] rounded-full h-2">
          <div 
            className="bg-[#5A5A40] h-2 rounded-full transition-all duration-300"
            style={{ width: `${getPercentage()}%` }}
          />
        </div>
      </div>

      {/* Main Column Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        
        {/* Left column: Video guidance and details */}
        <div className="lg:col-span-5 space-y-5">
          <div className="bg-[#fafaf7] p-6 rounded-xl border border-[#e5e5df] shadow-xs space-y-4">
            <div className="flex gap-2 items-center text-xs font-bold px-3 py-1 bg-[#d1d1b8] text-[#4a4a35] border border-[#e5e5df] rounded-md w-fit uppercase tracking-wider">
              <Info className="w-3.5 h-3.5" />
              <span>Câmera: {stage.perspective}</span>
            </div>

            <h2 className="text-2xl font-serif font-bold text-[#1a1a1a] leading-tight">
              {stage.name}
            </h2>

            <div className="p-4 bg-white rounded-lg border border-[#e5e5df] text-[#2c2c2a] text-sm leading-relaxed space-y-2">
              <p className="font-bold text-[#1a1a1a]">Instruções de execução:</p>
              <p className="italic">{stage.instructions}</p>
            </div>

            <div className="border border-[#e5e5df] rounded-lg p-3.5 flex justify-between items-center bg-[#f5f5f0]">
              <div className="text-xs text-[#2c2c2a]">
                <span className="font-bold uppercase tracking-wider block text-[10px] text-[#8a8a7a]">Meta recomendada</span>
                <span className="font-semibold text-[#1a1a1a]">{stage.targetDetails}</span>
              </div>
              <div className="text-[10px] font-bold uppercase tracking-wider px-3 py-1 bg-[#5A5A40]/10 text-[#5A5A40] border border-[#d1d1b8]/30 rounded-full">
                {stage.targetDetails.includes("segundos") || stage.targetDetails.includes("minuto") ? "Tempo" : "Repetições"}
              </div>
            </div>
          </div>

          {/* YouTube Video Embed Card */}
          <div className="bg-[#fafaf7] p-5 rounded-xl border border-[#e5e5df] shadow-xs space-y-3">
            <div className="flex justify-between items-center">
              <h3 className="text-sm font-bold uppercase tracking-wider text-[#2c2c2a]">Vídeo de Demonstração</h3>
              <button 
                onClick={() => setShowFullDemo(!showFullDemo)}
                className="text-xs font-bold text-[#5A5A40] hover:text-[#4a4a34] underline decoration-dotted cursor-pointer"
              >
                {showFullDemo ? "Minimizar" : "Ver Vídeo Completo"}
              </button>
            </div>
            
            <div className="relative aspect-video rounded-lg overflow-hidden bg-stone-900 border border-[#e5e5df] shadow-inner">
              <iframe
                src={`https://www.youtube.com/embed/${stage.youtubeId}?autoplay=0&hl=pt-BR`}
                title="Youtube embed demo"
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                allowFullScreen
                className="absolute inset-0 w-full h-full border-0"
              />
            </div>
            <p className="text-[11px] text-[#8a8a7a] text-center italic leading-relaxed">
              Observe atentamente a postura descrita no vídeo exemplo antes de efetuar a gravação.
            </p>
          </div>
        </div>

        {/* Right column: Active camera box */}
        <div className="lg:col-span-7 space-y-4">
          <div className="bg-stone-950 rounded-2xl overflow-hidden shadow-lg relative border-4 border-[#e5e5df] aspect-video flex flex-col justify-center items-center text-white">
            
            {/* 1. Camera Error Banner */}
            {cameraError && (
              <div className="absolute top-4 left-4 right-4 z-40 bg-red-950/90 text-red-100 p-4 rounded-xl border border-red-800 flex flex-col gap-2 text-sm max-w-md">
                <div className="flex items-center gap-2 font-bold leading-none">
                  <AlertTriangle className="w-5 h-5 text-red-400 shrink-0" />
                  <span>Erro de Permissão</span>
                </div>
                <p>{cameraError}</p>
              </div>
            )}

            {/* 2. Mode: Idle (Wait to start) */}
            {mode === "IDLE" && (
              <div className="p-8 text-center space-y-5 max-w-sm" id="idle-status-box">
                <div className="w-16 h-16 bg-[#fafaf7]/10 rounded-full flex items-center justify-center text-[#fafaf7] mx-auto border border-[#e5e5df]/20">
                  <Camera className="w-8 h-8" />
                </div>
                <div className="space-y-1">
                  <h4 className="font-serif font-bold text-lg text-white">Pronto para gravar</h4>
                  <p className="text-xs text-stone-300 leading-relaxed">
                    Clique no botão abaixo para inicializar sua webcam e iniciar a contagem automática de 5 segundos.
                  </p>
                </div>
                <button
                  id="prepare-camera-btn"
                  onClick={startCameraPreparation}
                  className="w-full flex items-center justify-center gap-2 bg-[#5A5A40] hover:bg-[#4a4a34] active:scale-95 text-white py-3.5 px-6 rounded-full font-bold text-xs uppercase tracking-wider transition-all shadow-md cursor-pointer"
                >
                  <Video className="w-4 h-4" />
                  Estou pronto para gravar
                </button>
              </div>
            )}

            {/* 3. Mode: Countdown (5, 4, 3, 2, 1) */}
            {mode === "COUNTDOWN" && (
              <div className="absolute inset-0 bg-stone-900/65 backdrop-blur-xs flex flex-col items-center justify-center z-20">
                <div className="w-24 h-24 bg-[#5A5A40] text-white font-black text-5xl rounded-full flex items-center justify-center animate-ping text-center border-4 border-white/20 select-none">
                  {countdown}
                </div>
                <span className="text-xs font-bold tracking-widest text-[#f5f5f0] uppercase mt-6 animate-pulse">
                  Prepare-se! Gravando em...
                </span>
              </div>
            )}

            {/* 4. Live Camera rendering */}
            {(mode === "COUNTDOWN" || mode === "RECORDING") && (
              <video
                ref={liveVideoRef}
                autoPlay
                playsInline
                muted
                className="w-full h-full object-cover scale-x-[-1]" // mirror effect
              />
            )}

            {/* 5. Live Recording Status Overlays */}
            {mode === "RECORDING" && (
              <div className="absolute top-4 left-4 z-30 flex items-center gap-2 bg-red-600 px-3.5 py-1.5 rounded-full shadow-lg border border-red-500 animate-pulse text-[10px] font-bold uppercase tracking-widest select-none">
                <span className="h-2 w-2 bg-white rounded-full animate-ping" />
                <span>GRAVANDO</span>
              </div>
            )}

            {mode === "RECORDING" && (
              <div className="absolute top-4 right-4 z-30 bg-black/75 px-3 py-1.5 rounded-full text-xs font-mono font-bold flex items-center gap-1.5 select-none border border-stone-800">
                <Clock className="w-3.5 h-3.5 text-[#d1d1b8]" />
                {formatTime(recordingSeconds)}
              </div>
            )}

            {/* 6. Mode: Preview playback */}
            {mode === "PREVIEW" && (
              <video
                ref={previewVideoRef}
                controls
                playsInline
                className="w-full h-full object-contain"
              />
            )}
          </div>

          {/* Bottom Video controls */}
          <div className="mt-3 flex justify-between gap-3">
            {onBack && mode === "IDLE" && (
              <button
                id="back-btn"
                onClick={onBack}
                className="px-5 py-3 border-2 border-[#5A5A40] text-[#5A5A40] hover:bg-[#5A5A40]/10 font-bold text-xs uppercase tracking-wider rounded-full transition cursor-pointer"
              >
                Voltar ao Início
              </button>
            )}

            {mode === "RECORDING" && (
              <button
                id="stop-recording-btn"
                onClick={finishRecording}
                className="w-full flex items-center justify-center gap-2 bg-red-600 hover:bg-red-700 text-white font-bold py-4 rounded-full text-xs uppercase tracking-wider transition duration-150 animate-bounce cursor-pointer shadow-lg"
              >
                <Square className="w-4 h-4 fill-current" />
                Parar Gravação da Etapa
              </button>
            )}

            {mode === "PREVIEW" && (
              <div className="w-full grid grid-cols-2 gap-3" id="preview-actions-container">
                <button
                  id="rec-again-btn"
                  onClick={handleRetake}
                  className="flex items-center justify-center gap-1.5 bg-[#e5e5df] hover:bg-[#d1d1b8] text-[#2c2c2a] font-bold py-3.5 px-4 rounded-full text-xs uppercase tracking-wider transition cursor-pointer border border-[#cbd5e1]/0"
                >
                  <RotateCcw className="w-4 h-4" />
                  Gravar novamente
                </button>
                <button
                  id="accept-video-btn"
                  onClick={handleUseVideo}
                  className="flex items-center justify-center gap-1.5 bg-emerald-700 hover:bg-emerald-800 text-white font-bold py-3.5 px-4 rounded-full text-xs uppercase tracking-wider transition cursor-pointer shadow-md"
                >
                  <Check className="w-4 h-4" />
                  Usar este vídeo
                </button>
              </div>
            )}
          </div>

          {/* Privacy footer */}
          <div className="text-[10px] text-[#8a8a7a] text-center leading-relaxed font-bold uppercase tracking-wider">
            💡 Dica: Verifique se todo o seu corpo está visível no enquadramento. Os arquivos serão mantidos exclusivamente na memória do seu dispositivo. Zero transferência para nuvem.
          </div>
        </div>

      </div>
    </div>
  );
}
