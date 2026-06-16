export interface RecordingStage {
  id: string;
  exerciseId: number;
  exerciseName: string;
  name: string;
  perspective: string;
  targetFileName: string;
  instructions: string;
  targetDetails: string;
  youtubeUrl: string;
  youtubeId: string;
}

export interface Exercise {
  id: number;
  name: string;
  description: string;
  youtubeUrl: string;
  youtubeId: string;
  stages: RecordingStage[];
}

export interface EvaluatedData {
  nome: string;
  idade: string;
  observacoes: string;
  dataInicio: string;
  dataConclusao?: string;
}

export interface StageRecordingResult {
  blob: Blob;
  url: string;
  duration: number; // in seconds
  recordedAt: string;
}
