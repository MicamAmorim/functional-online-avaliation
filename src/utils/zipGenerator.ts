import JSZip from "jszip";
import { ALL_STAGES, EXERCISES, getFolderForExercise } from "../exercisesData";
import { EvaluatedData, StageRecordingResult } from "../types";

export async function generateEvaluationZIP(
  evaluated: EvaluatedData,
  results: { [stageId: string]: StageRecordingResult },
  pdfBlob: Blob
): Promise<Blob> {
  const zip = new JSZip();

  // 1. Build the metadata JSON exactly as specified in the prompt
  const dadosJson = {
    nome_do_avaliado: evaluated.nome,
    idade: evaluated.idade || "Não informada",
    observacoes_gerais: evaluated.observacoes || "",
    data_hora_inicio: evaluated.dataInicio,
    data_hora_conclusao: evaluated.dataConclusao || new Date().toISOString(),
    lista_de_exercicios: EXERCISES.map(e => ({
      id: e.id,
      nome: e.name,
      descricao: e.description,
      youtube_url: e.youtubeUrl
    })),
    lista_de_etapas: ALL_STAGES.map(s => {
      const res = results[s.id];
      const folder = getFolderForExercise(s.exerciseId);
      return {
        id: s.id,
        exercicio_id: s.exerciseId,
        exercicio_nome: s.exerciseName,
        nome_etapa: s.name,
        perspectiva: s.perspective,
        nome_do_arquivo_de_video: s.targetFileName,
        caminho_relativo_no_zip: `videos/${folder}/${s.targetFileName}`,
        duracao_aproximada_segundos: res ? res.duration : 0,
        status: res ? "gravado" : "nao_gravado",
        link_do_video_de_exemplo: s.youtubeUrl
      };
    })
  };

  // Add metadata JSON to zip
  zip.file("dados-do-avaliado.json", JSON.stringify(dadosJson, null, 2));

  // Add generated PDF to zip
  zip.file("relatorio-avaliacao-funcional.pdf", pdfBlob);

  // 2. Add all recorded video blobs in their respective exercise subdirectories
  ALL_STAGES.forEach(stage => {
    const record = results[stage.id];
    if (record) {
      const folderPath = `videos/${getFolderForExercise(stage.exerciseId)}`;
      zip.file(`${folderPath}/${stage.targetFileName}`, record.blob);
    }
  });

  // Generate ZIP blob
  const zipBlob = await zip.generateAsync({
    type: "blob",
    compression: "DEFLATE",
    compressionOptions: {
      level: 6
    }
  });

  return zipBlob;
}
