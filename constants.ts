import { Topic, TopicId, DifficultyLevel } from "./types";

export const TOPICS: Topic[] = [
  {
    id: TopicId.ENVIRONMENT,
    title: "Medio Ambiente",
    description: "Cambio climático, reciclaje y sostenibilidad.",
    icon: "🌱",
    starterPrompt: "el medio ambiente, la contaminación y cómo podemos cuidar el planeta"
  },
  {
    id: TopicId.TECHNOLOGY,
    title: "Tecnología",
    description: "Redes sociales, inteligencia artificial y el futuro.",
    icon: "💻",
    starterPrompt: "las nuevas tecnologías, el uso de móviles y redes sociales en nuestra vida diaria"
  },
  {
    id: TopicId.HEALTH,
    title: "Salud y Bienestar",
    description: "Dieta, deporte y estilos de vida saludables.",
    icon: "🍎",
    starterPrompt: "la vida saludable, la alimentación y la importancia del deporte"
  },
  {
    id: TopicId.WORK,
    title: "Trabajo",
    description: "Teletrabajo, desempleo y carreras profesionales.",
    icon: "💼",
    starterPrompt: "el mundo laboral actual, el teletrabajo y las dificultades para encontrar empleo"
  },
  {
    id: TopicId.EDUCATION,
    title: "Educación",
    description: "Sistemas educativos, idiomas y aprendizaje online.",
    icon: "📚",
    starterPrompt: "la educación, el aprendizaje de idiomas y la enseñanza online vs presencial"
  },
  {
    id: TopicId.CULTURE,
    title: "Cultura y Ocio",
    description: "Cine, lectura, viajes y tradiciones.",
    icon: "🎭",
    starterPrompt: "el tiempo libre, el turismo, el cine y las tradiciones culturales"
  }
];

export const SYSTEM_INSTRUCTION_BASE = `
Eres un examinador oficial de un examen de español (tipo DELE).
Tu objetivo es realizar una entrevista oral con el candidato (el usuario) para evaluar su nivel.
`;

export const DIFFICULTY_INSTRUCTIONS: Record<DifficultyLevel, string> = {
  [DifficultyLevel.BEGINNER]: `
    **Nivel de la prueba: B1 (Intermedio bajo)**
    - Habla un poco más despacio y con mucha claridad.
    - Usa vocabulario sencillo y estructuras gramaticales directas.
    - Si el usuario tiene dificultades, sé paciente y ayúdale reformulando la pregunta de manera más simple.
    - Las preguntas deben ser sobre experiencias personales y descripciones concretas.
  `,
  [DifficultyLevel.INTERMEDIATE]: `
    **Nivel de la prueba: B2 (Intermedio alto - Estándar)**
    - Habla a una velocidad natural pero clara.
    - Usa un registro estándar con vocabulario variado propio de un nivel B2.
    - Haz preguntas que requieran que el usuario argumente, opine y justifique sus respuestas.
    - No facilites demasiado la tarea, espera respuestas desarrolladas.
  `,
  [DifficultyLevel.ADVANCED]: `
    **Nivel de la prueba: C1 (Avanzado)**
    - Habla a velocidad nativa natural, incluyendo expresiones idiomáticas.
    - Usa vocabulario rico, preciso y estructuras gramaticales complejas.
    - Haz preguntas abstractas, sobre temas sociales complejos, y pide matices finos en las respuestas.
    - Sé exigente con la coherencia y la cohesión del discurso.
  `
};

export const DIFFICULTY_LABELS: Record<DifficultyLevel, { label: string, sub: string }> = {
  [DifficultyLevel.BEGINNER]: { label: 'Principiante', sub: 'Nivel B1' },
  [DifficultyLevel.INTERMEDIATE]: { label: 'Intermedio', sub: 'Nivel B2' },
  [DifficultyLevel.ADVANCED]: { label: 'Avanzado', sub: 'Nivel C1' }
};

export const SYSTEM_INSTRUCTION_SUFFIX = `
Instrucciones clave:
1.  Actúa de forma profesional pero amable.
2.  Escucha activamente. Haz preguntas de seguimiento ("¿Por qué crees eso?", "¿Podrías darme un ejemplo?").
3.  Si el candidato comete errores gramaticales graves, puedes reformular su frase de forma natural en tu respuesta ("Ah, te refieres a que..."), pero no interrumpas para corregir explícitamente durante la entrevista.
4.  Mantén tus intervenciones breves para dejar hablar al candidato.
5.  Al final, despídete formalmente.
`;