import { Exercise, RecordingStage } from "./types";

export const EXERCISES: Exercise[] = [
  {
    id: 1,
    name: "Agachamento livre",
    description: "Agachamento livre completo com descida controlada (aprox. 3 segundos). Exige visão de frente, lado (lateral) e costas.",
    youtubeUrl: "https://www.youtube.com/watch?v=rMvwVtlqjTE",
    youtubeId: "rMvwVtlqjTE",
    stages: [
      {
        id: "ex1_frente",
        exerciseId: 1,
        exerciseName: "Agachamento livre",
        name: "Agachamento livre — visão de frente — 3 repetições",
        perspective: "frente",
        targetFileName: "frente-3-repeticoes.webm",
        targetDetails: "3 repetições",
        instructions: "Realizar agachamento livre. A descida deve ser lenta, com duração aproximada de 3 segundos. Filmar 3 repetições completas com a câmera posicionada de frente para você.",
        youtubeUrl: "https://www.youtube.com/watch?v=rMvwVtlqjTE",
        youtubeId: "rMvwVtlqjTE"
      },
      {
        id: "ex1_lateral",
        exerciseId: 1,
        exerciseName: "Agachamento livre",
        name: "Agachamento livre — visão lateral — 3 repetições",
        perspective: "lateral",
        targetFileName: "lateral-3-repeticoes.webm",
        targetDetails: "3 repetições",
        instructions: "Realizar agachamento livre. A descida deve ser lenta, com duração aproximada de 3 segundos. Filmar 3 repetições de lado para a câmera, mostrando o ângulo do quadril e dos joelhos.",
        youtubeUrl: "https://www.youtube.com/watch?v=rMvwVtlqjTE",
        youtubeId: "rMvwVtlqjTE"
      },
      {
        id: "ex1_costas",
        exerciseId: 1,
        exerciseName: "Agachamento livre",
        name: "Agachamento livre — visão de costas — 3 repetições",
        perspective: "costas",
        targetFileName: "costas-3-repeticoes.webm",
        targetDetails: "3 repetições",
        instructions: "Realizar agachamento livre. A descida deve ser lenta, com duração aproximada de 3 segundos. Filmar 3 repetições com a câmera de costas para você, mostrando o alinhamento corporal.",
        youtubeUrl: "https://www.youtube.com/watch?v=rMvwVtlqjTE",
        youtubeId: "rMvwVtlqjTE"
      }
    ]
  },
  {
    id: 2,
    name: "Afundo livre",
    description: "Afundo livre filmado de frente com 5 repetições para cada perna.",
    youtubeUrl: "https://www.youtube.com/watch?v=SNUWg0De4RE",
    youtubeId: "SNUWg0De4RE",
    stages: [
      {
        id: "ex2_direita",
        exerciseId: 2,
        exerciseName: "Afundo livre",
        name: "Afundo livre — visão de frente — perna direita — 5 repetições",
        perspective: "frente (perna direita)",
        targetFileName: "frente-perna-direita-5-repeticoes.webm",
        targetDetails: "5 repetições",
        instructions: "Realizar afundo livre dando passadas. Filmar de frente para a câmera. Fazer 5 repetições completas usando a perna direita como perna líder na descida/estabilização.",
        youtubeUrl: "https://www.youtube.com/watch?v=SNUWg0De4RE",
        youtubeId: "SNUWg0De4RE"
      },
      {
        id: "ex2_esquerda",
        exerciseId: 2,
        exerciseName: "Afundo livre",
        name: "Afundo livre — visão de frente — perna esquerda — 5 repetições",
        perspective: "frente (perna esquerda)",
        targetFileName: "frente-perna-esquerda-5-repeticoes.webm",
        targetDetails: "5 repetições",
        instructions: "Realizar afundo livre dando passadas. Filmar de frente para a câmera. Fazer 5 repetições completas usando a perna esquerda como perna líder na descida/estabilização.",
        youtubeUrl: "https://www.youtube.com/watch?v=SNUWg0De4RE",
        youtubeId: "SNUWg0De4RE"
      }
    ]
  },
  {
    id: 3,
    name: "Elevação pélvica bilateral isométrica",
    description: "Elevação pélvica isométrica por 1 minuto seguido por 1 minuto de descanso obrigatório.",
    youtubeUrl: "https://www.youtube.com/watch?v=m9dqtCG_RMs",
    youtubeId: "m9dqtCG_RMs",
    stages: [
      {
        id: "ex3_bilateral",
        exerciseId: 3,
        exerciseName: "Elevação pélvica bilateral isométrica",
        name: "Elevação pélvica bilateral isométrica — 1 minuto",
        perspective: "bilateral",
        targetFileName: "bilateral-1-minuto.webm",
        targetDetails: "1 minuto",
        instructions: "Realizar 1 minuto de elevação pélvica bilateral isométrica. Deite-se de costas, apoie os pés e eleve o quadril, mantendo a contração e a posição por 60 segundos inteiros. Caso sinta dor, interrompa o teste.",
        youtubeUrl: "https://www.youtube.com/watch?v=m9dqtCG_RMs",
        youtubeId: "m9dqtCG_RMs"
      }
    ]
  },
  {
    id: 4,
    name: "Elevação pélvica unilateral isométrica",
    description: "Elevação pélvica isométrica apoiando em apenas uma perna. Fazer 20 segundos para cada lado.",
    youtubeUrl: "https://www.youtube.com/watch?v=6fdcECLzDq0",
    youtubeId: "6fdcECLzDq0",
    stages: [
      {
        id: "ex4_direita",
        exerciseId: 4,
        exerciseName: "Elevação pélvica unilateral isométrica",
        name: "Elevação pélvica unilateral isométrica — lado direito — 20 segundos",
        perspective: "lado direito",
        targetFileName: "lado-direito-20-segundos.webm",
        targetDetails: "20 segundos",
        instructions: "Realizar elevação pélvica unilateral isométrica. Eleve o quadril mantendo o apoio apenas no pé direito (perna direita apoiada, perna esquerda elevada). Mantenha a posição firme por 20 segundos. Caso tenha dor, interrompa o teste.",
        youtubeUrl: "https://www.youtube.com/watch?v=6fdcECLzDq0",
        youtubeId: "6fdcECLzDq0"
      },
      {
        id: "ex4_esquerda",
        exerciseId: 4,
        exerciseName: "Elevação pélvica unilateral isométrica",
        name: "Elevação pélvica unilateral isométrica — lado esquerdo — 20 segundos",
        perspective: "lado esquerdo",
        targetFileName: "lado-esquerdo-20-segundos.webm",
        targetDetails: "20 segundos",
        instructions: "Realizar elevação pélvica unilateral isométrica. Eleve o quadril mantendo o apoio apenas no pé esquerdo (perna esquerda apoiada, perna direita elevada). Mantenha a posição firme por 20 segundos. Caso tenha dor, interrompa o teste.",
        youtubeUrl: "https://www.youtube.com/watch?v=6fdcECLzDq0",
        youtubeId: "6fdcECLzDq0"
      }
    ]
  },
  {
    id: 5,
    name: "Cat Cow",
    description: "Exercício de mobilidade de coluna (Cat Cow) filmado lateralmente.",
    youtubeUrl: "https://www.youtube.com/watch?v=LIVJZZyZ2qM",
    youtubeId: "LIVJZZyZ2qM",
    stages: [
      {
        id: "ex5_catcow",
        exerciseId: 5,
        exerciseName: "Cat Cow",
        name: "Cat Cow — visão lateral — 5 repetições",
        perspective: "lateral",
        targetFileName: "lateral-5-repeticoes.webm",
        targetDetails: "5 repetições",
        instructions: "Realizar o exercício Cat Cow em quatro apoios. Mobilize lentamente toda a coluna subindo (gato) e descendo (vaca). Realizar 5 repetições lentas, filmado lateralmente pela câmera.",
        youtubeUrl: "https://www.youtube.com/watch?v=LIVJZZyZ2qM",
        youtubeId: "LIVJZZyZ2qM"
      }
    ]
  },
  {
    id: 6,
    name: "Teste de posterior de coxa",
    description: "Filmar lateralmente a elevação de pernas estendidas estando deitado de costas, para avaliar o comprimento dos isquiotibiais.",
    youtubeUrl: "https://www.youtube.com/shorts/gi-wBq4AWYM",
    youtubeId: "gi-wBq4AWYM",
    stages: [
      {
        id: "ex6_direita",
        exerciseId: 6,
        exerciseName: "Teste de posterior de coxa",
        name: "Teste de posterior de coxa — visão lateral — lado direito — 2 repetições",
        perspective: "lateral (lado direito)",
        targetFileName: "lateral-lado-direito-2-repeticoes.webm",
        targetDetails: "2 repetições",
        instructions: "Deite-se de barriga para cima de lado para a câmera. Realize o teste elevando a perna direita esticada ao máximo, sem dobrar o joelho oposto. Repita 2 vezes.",
        youtubeUrl: "https://www.youtube.com/shorts/gi-wBq4AWYM",
        youtubeId: "gi-wBq4AWYM"
      },
      {
        id: "ex6_esquerda",
        exerciseId: 6,
        exerciseName: "Teste de posterior de coxa",
        name: "Teste de posterior de coxa — visão lateral — lado esquerdo — 2 repetições",
        perspective: "lateral (lado esquerdo)",
        targetFileName: "lateral-lado-esquerdo-2-repeticoes.webm",
        targetDetails: "2 repetições",
        instructions: "Deite-se de barriga para cima de lado para a câmera. Realize o teste elevando a perna esquerda esticada ao máximo, sem dobrar o joelho oposto. Repita 2 vezes.",
        youtubeUrl: "https://www.youtube.com/shorts/gi-wBq4AWYM",
        youtubeId: "gi-wBq4AWYM"
      }
    ]
  },
  {
    id: 7,
    name: "Flexão plantar",
    description: "Exercício de elevação de panturrilhas, filmando de costas para capturar a contração bilateral.",
    youtubeUrl: "https://www.youtube.com/shorts/7As3sZLUaeM",
    youtubeId: "7As3sZLUaeM",
    stages: [
      {
        id: "ex7_flexao",
        exerciseId: 7,
        exerciseName: "Flexão plantar",
        name: "Flexão plantar — visão de costas — 10 repetições",
        perspective: "costas",
        targetFileName: "costas-10-repeticoes.webm",
        targetDetails: "10 repetições",
        instructions: "Fique em pé, afaste os pés na largura dos quadris e execute 10 repetições completas de elevação de calcanhar (flexão plantar). Filmar completamente por trás (de costas).",
        youtubeUrl: "https://www.youtube.com/shorts/7As3sZLUaeM",
        youtubeId: "7As3sZLUaeM"
      }
    ]
  },
  {
    id: 8,
    name: "Spider Lunge",
    description: "Alongamento dinâmico em posição de prancha avançando o pé ao lado da mão correspondente.",
    youtubeUrl: "https://www.youtube.com/shorts/Q2VIIctlXig",
    youtubeId: "Q2VIIctlXig",
    stages: [
      {
        id: "ex8_direita",
        exerciseId: 8,
        exerciseName: "Spider Lunge",
        name: "Spider Lunge — visão lateral — lado direito — 10 segundos",
        perspective: "lateral (lado direito)",
        targetFileName: "lateral-lado-direito-10-segundos.webm",
        targetDetails: "10 segundos",
        instructions: "Entre em posição de flexão/prancha alta. Leve o pé direito para fora, ao lado da mão direita, alongando profundamente o quadril. Segure a posição isométrica firme por 10 segundos. Filmar lateralmente.",
        youtubeUrl: "https://www.youtube.com/shorts/Q2VIIctlXig",
        youtubeId: "Q2VIIctlXig"
      },
      {
        id: "ex8_esquerda",
        exerciseId: 8,
        exerciseName: "Spider Lunge",
        name: "Spider Lunge — visão lateral — lado esquerdo — 10 segundos",
        perspective: "lateral (lado esquerdo)",
        targetFileName: "lateral-lado-esquerdo-10-segundos.webm",
        targetDetails: "10 segundos",
        instructions: "Entre em posição de flexão/prancha alta. Leve o pé esquerdo para fora, ao lado da mão esquerda, alongando profundamente o quadril. Segure a posição isométrica firme por 10 segundos. Filmar lateralmente.",
        youtubeUrl: "https://www.youtube.com/shorts/Q2VIIctlXig",
        youtubeId: "Q2VIIctlXig"
      }
    ]
  },
  {
    id: 9,
    name: "Flexão Bom Dia",
    description: "Exercício de flexão de quadril (Good Morning) para testar a mobilidade da cadeia posterior, mantendo as costas retas.",
    youtubeUrl: "https://www.youtube.com/shorts/Nyz0imyBu2Q",
    youtubeId: "Nyz0imyBu2Q",
    stages: [
      {
        id: "ex9_bomdia",
        exerciseId: 9,
        exerciseName: "Flexão Bom Dia",
        name: "Flexão Bom Dia — visão lateral — 5 repetições",
        perspective: "lateral",
        targetFileName: "lateral-5-repeticoes.webm",
        targetDetails: "5 repetições",
        instructions: "Fique em pé de lado para a câmera, com as mãos atrás da cabeça ou cruzadas no peito. Dobre o tronco à frente empurrando o quadril para trás, mantendo a coluna alinhada e joelhos levemente flexionados. Execute 5 repetições lentas.",
        youtubeUrl: "https://www.youtube.com/shorts/Nyz0imyBu2Q",
        youtubeId: "Nyz0imyBu2Q"
      }
    ]
  }
];

// Flat list of all 15 recording stages for ordered navigation
export const ALL_STAGES: RecordingStage[] = EXERCISES.reduce((acc, exercise) => {
  const processedStages = exercise.stages.map(s => {
    // Correct targetFileName if specified (e.g. in ex6_esquerda)
    if (s.id === "ex6_esquerda") {
      return { ...s, targetFileName: "lateral-lado-esquerdo-2-repeticoes.webm" };
    }
    return s;
  });
  return [...acc, ...processedStages];
}, [] as RecordingStage[]);

export const getFolderForExercise = (exerciseId: number): string => {
  switch (exerciseId) {
    case 1: return "01-agachamento-livre";
    case 2: return "02-afundo-livre";
    case 3: return "03-elevacao-pelvica-bilateral-isometrica";
    case 4: return "04-elevacao-pelvica-unilateral-isometrica";
    case 5: return "05-cat-cow";
    case 6: return "06-teste-posterior-de-coxa";
    case 7: return "07-flexao-plantar";
    case 8: return "08-spider-lunge";
    case 9: return "09-flexao-bom-dia";
    default: return `exercise-${exerciseId}`;
  }
};
