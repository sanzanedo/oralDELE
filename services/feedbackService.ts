import { GoogleGenAI, Type } from "@google/genai";
import { ChatMessage, FeedbackData, DifficultyLevel } from "../types";
import { DIFFICULTY_LABELS } from "../constants";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

export async function generateFeedback(history: ChatMessage[], difficulty: DifficultyLevel): Promise<FeedbackData> {
  const transcriptText = history.map(msg => `${msg.role.toUpperCase()}: ${msg.text}`).join('\n');
  const levelInfo = DIFFICULTY_LABELS[difficulty];

  const prompt = `
    Analiza la siguiente transcripción de una entrevista de práctica de español.
    
    **Nivel objetivo evaluado: ${levelInfo.sub} (${levelInfo.label})**
    
    Evalúa el desempeño del alumno (USER) basándote estrictamente en los criterios del nivel ${levelInfo.sub}.
    
    Criterios a considerar:
    1. Gramática y corrección (Acorde al nivel ${levelInfo.sub}).
    2. Fluidez y coherencia.
    3. Riqueza de vocabulario (Acorde al nivel ${levelInfo.sub}).
    
    Proporciona:
    - Puntuaciones (0-10) basadas en la expectativa para este nivel.
    - Puntos fuertes y áreas de mejora generales.
    - Un comentario general.
    - **Correcciones Gramaticales**: Encuentra errores específicos, muestra la frase incorrecta, la corrección y una breve explicación.
    - **Sugerencias de Vocabulario**: Sugiere alternativas de nivel ${levelInfo.sub} o superior para enriquecer el discurso.

    Transcripción:
    ${transcriptText}
  `;

  const response = await ai.models.generateContent({
    model: 'gemini-2.5-flash',
    contents: prompt,
    config: {
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          grammarScore: { type: Type.NUMBER },
          fluencyScore: { type: Type.NUMBER },
          vocabularyScore: { type: Type.NUMBER },
          strengths: {
            type: Type.ARRAY,
            items: { type: Type.STRING }
          },
          improvements: {
            type: Type.ARRAY,
            items: { type: Type.STRING }
          },
          overallComment: { type: Type.STRING },
          grammarCorrections: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                original: { type: Type.STRING },
                correction: { type: Type.STRING },
                explanation: { type: Type.STRING }
              },
              required: ["original", "correction", "explanation"]
            }
          },
          vocabularySuggestions: {
             type: Type.ARRAY,
             items: {
               type: Type.OBJECT,
               properties: {
                 original: { type: Type.STRING },
                 suggestion: { type: Type.STRING },
                 context: { type: Type.STRING }
               },
               required: ["original", "suggestion", "context"]
             }
          }
        },
        required: ["grammarScore", "fluencyScore", "vocabularyScore", "strengths", "improvements", "overallComment", "grammarCorrections", "vocabularySuggestions"]
      }
    }
  });

  const text = response.text;
  if (!text) throw new Error("No feedback generated");
  
  return JSON.parse(text) as FeedbackData;
}