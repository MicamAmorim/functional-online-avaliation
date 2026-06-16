import React, { useState } from "react";
import { EvaluatedData } from "../types";
import { Play, AlertTriangle, ShieldCheck } from "lucide-react";

interface WelcomeScreenProps {
  onStart: (data: EvaluatedData) => void;
}

export default function WelcomeScreen({ onStart }: WelcomeScreenProps) {
  const [nome, setNome] = useState("");
  const [idade, setIdade] = useState("");
  const [observacoes, setObservacoes] = useState("");
  const [error, setError] = useState("");

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!nome.trim()) {
      setError("Por favor, preencha o seu nome completo para iniciar.");
      return;
    }
    setError("");
    onStart({
      nome: nome.trim(),
      idade: idade.trim(),
      observacoes: observacoes.trim(),
      dataInicio: new Date().toISOString(),
    });
  };

  return (
    <div className="max-w-2xl mx-auto" id="welcome-container">
      {/* Hero Header */}
      <div className="text-center mb-8">
        <div className="inline-flex items-center justify-center p-4 bg-[#5A5A40]/10 text-[#5A5A40] rounded-full mb-3">
          <ShieldCheck className="w-10 h-10" />
        </div>
        <h1 className="text-3xl sm:text-4xl font-serif font-bold tracking-tight text-[#1a1a1a]">
          Avaliação Funcional Online
        </h1>
        <p className="mt-3 text-base text-[#2c2c2a]">
          Grave seus exercícios passo a passo. Seus vídeos serão processados de
          forma segura e local para geração de relatório físico automatizado.
        </p>
      </div>

      <div className="bg-[#fafaf7] rounded-xl border border-[#e5e5df] shadow-xs overflow-hidden">
        {/* Safety Warning Card */}
        <div className="bg-amber-50 border-b border-[#e5e5df] p-5 flex items-start gap-4">
          <div className="p-2 bg-[#5A5A40] text-white rounded-lg shrink-0">
            <AlertTriangle className="w-5 h-5 text-amber-100" />
          </div>
          <div>
            <h3 className="text-sm font-bold text-[#1a1a1a] uppercase tracking-wider mb-1">
              AVISO DE SEGURANÇA IMPORTANTE
            </h3>
            <p className="text-sm text-[#2c2c2a] leading-relaxed font-medium">
              Caso sinta dor, tontura, falta de ar ou desconforto importante,
              interrompa o teste imediatamente.
            </p>
          </div>
        </div>

        {/* Setup Form */}
        <form onSubmit={handleSubmit} className="p-6 sm:p-8 space-y-6">
          {error && (
            <div className="p-3 bg-red-50 text-red-700 border border-red-100 rounded-xl text-sm font-medium">
              {error}
            </div>
          )}

          <div className="space-y-2">
            <label
              htmlFor="nome-input"
              className="block text-sm font-bold uppercase tracking-wider text-[#2c2c2a]"
            >
              Nome Completo <span className="text-red-500">*</span>
            </label>
            <input
              id="nome-input"
              type="text"
              required
              value={nome}
              onChange={(e) => setNome(e.target.value)}
              placeholder="Digite seu nome completo"
              className="w-full px-4 py-3 rounded-lg border border-[#e5e5df] bg-white outline-none focus:ring-2 focus:ring-[#5A5A40] focus:border-[#5A5A40] transition duration-150 text-[#1a1a1a] text-base"
            />
          </div>

          <div className="space-y-2">
            <label
              htmlFor="idade-input"
              className="block text-sm font-bold uppercase tracking-wider text-[#2c2c2a]"
            >
              Idade (Opcional)
            </label>
            <input
              id="idade-input"
              type="number"
              min="1"
              max="120"
              value={idade}
              onChange={(e) => setIdade(e.target.value)}
              placeholder="Ex: 28"
              className="w-full px-4 py-3 rounded-lg border border-[#e5e5df] bg-white outline-none focus:ring-2 focus:ring-[#5A5A40] focus:border-[#5A5A40] transition duration-150 text-[#1a1a1a] text-base"
            />
          </div>

          <div className="space-y-2 block">
            <label
              htmlFor="obs-textarea"
              className="block text-sm font-bold uppercase tracking-wider text-[#2c2c2a]"
            >
              Observações Gerais (Opcional)
            </label>
            <textarea
              id="obs-textarea"
              rows={3}
              value={observacoes}
              onChange={(e) => setObservacoes(e.target.value)}
              placeholder="Quaisquer condições de saúde, dores crônicas ou objetivos do teste..."
              className="w-full px-4 py-3 rounded-lg border border-[#e5e5df] bg-white outline-none focus:ring-2 focus:ring-[#5A5A40] focus:border-[#5A5A40] transition duration-150 text-[#1a1a1a] text-base resize-none"
            />
          </div>

          {/* Local processing warning banner */}
          <div className="p-4 bg-[#f5f5f0] rounded-lg border border-[#e5e5df] text-xs text-[#8a8a7a] leading-relaxed text-center font-semibold uppercase tracking-wider">
            🔒 Os vídeos são processados localmente no seu navegador e serão baixados apenas no arquivo ZIP final. Nenhum dado é enviado a servidores externos.
          </div>

          <button
            id="start-evaluation-btn"
            type="submit"
            className="w-full flex items-center justify-center gap-2 bg-[#5A5A40] hover:bg-[#4a4a34] active:scale-[0.98] text-white py-4 px-6 rounded-full text-lg font-bold shadow-md transition duration-200 cursor-pointer uppercase tracking-wider"
          >
            <Play className="w-5 h-5 fill-current" />
            Iniciar Avaliação Diária
          </button>
        </form>
      </div>
    </div>
  );
}
