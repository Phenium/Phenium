
import { GoogleGenAI, Type } from "@google/genai";
import { TimeEntry, Project } from "../types";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY || '' });

export const analyzeProductivity = async (entries: TimeEntry[], projects: Project[]) => {
  if (entries.length === 0) return "Dados insuficientes para análise. Comece a registrar seu tempo!";

  const dataSummary = entries.map(e => {
    const project = projects.find(p => p.id === e.projectId);
    const duration = e.endTime ? (e.endTime - e.startTime) / (1000 * 60 * 60) : 0;
    return `${project?.name || 'Desconhecido'}: ${duration.toFixed(2)} horas - ${e.description}`;
  }).join('\n');

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: `Analise estes logs de trabalho e forneça um resumo profissional curto de 2 frases sobre a produtividade e uma dica prática para melhorar a gestão do tempo. RESPONDA EM PORTUGUÊS DO BRASIL:\n\n${dataSummary}`,
      config: {
        temperature: 0.7,
      }
    });

    return response.text || "Não foi possível gerar a análise.";
  } catch (error) {
    console.error("Gemini Analysis Error:", error);
    return "O assistente de IA está em pausa para o café. Por favor, tente novamente mais tarde.";
  }
};
