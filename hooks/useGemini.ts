
import { GoogleGenAI, GenerateContentResponse } from '@google/genai';
import { GEMINI_MODEL, THREAT_MODEL_PROMPT, CONTROLS_PROMPT, RESIDUAL_RISK_PROMPT, CONTROLS_SCHEMA } from '../constants.ts';
import type { Control } from '../types.ts';

const API_KEY = process.env.API_KEY;
if (!API_KEY) {
  throw new Error("API_KEY environment variable not set.");
}

const ai = new GoogleGenAI({ apiKey: API_KEY, vertexai: true });

const fileToGenerativePart = async (file: File) => {
  const base64EncodedData = await new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.onloadend = () => resolve((reader.result as string).split(',')[1]);
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });

  return {
    inlineData: {
      data: base64EncodedData,
      mimeType: file.type,
    },
  };
};

export const useGemini = () => {
  const generateThreatModelAndControls = async (
    description: string,
    architectureDiagram: File | null,
    dataFlowDiagram: File | null
  ): Promise<{ threatModel: string; recommendedControls: Control[] }> => {
    const parts: any[] = [{ text: `Application Description:\n${description}` }];

    if (architectureDiagram) {
      parts.push(await fileToGenerativePart(architectureDiagram));
    }
    if (dataFlowDiagram) {
      parts.push(await fileToGenerativePart(dataFlowDiagram));
    }

    const response: GenerateContentResponse = await ai.models.generateContent({
      model: GEMINI_MODEL,
      contents: {
        role: 'user',
        parts: parts,
      },
      config: {
        systemInstruction: `${THREAT_MODEL_PROMPT}\n${CONTROLS_PROMPT}\nOutput a single JSON object matching the provided schema.`,
        responseMimeType: 'application/json',
        responseSchema: CONTROLS_SCHEMA,
      },
    });
    
    const jsonString = response.text.trim();
    const result = JSON.parse(jsonString);

    if (!result.threatModel || !result.recommendedControls) {
      throw new Error('Invalid response format from AI. Missing required fields.');
    }

    return {
      threatModel: result.threatModel,
      recommendedControls: result.recommendedControls,
    };
  };

  const generateResidualRiskReport = async (
    threatModel: string,
    recommendedControls: Control[],
    attestedControls: Set<string>
  ): Promise<string> => {
    const attestedControlsList = recommendedControls.filter(c => attestedControls.has(c.id));
    const nonAttestedControlsList = recommendedControls.filter(c => !attestedControls.has(c.id));

    const prompt = `
      **Original Threat Model:**
      ${threatModel}

      **All Recommended Controls (${recommendedControls.length} total):**
      ${recommendedControls.map(c => `- ${c.category}: ${c.description}`).join('\n')}

      **Attested Controls In Place (${attestedControlsList.length} total):**
      ${attestedControlsList.length > 0 ? attestedControlsList.map(c => `- ${c.description}`).join('\n') : 'None'}

      **Missing Controls (${nonAttestedControlsList.length} total):**
      ${nonAttestedControlsList.length > 0 ? nonAttestedControlsList.map(c => `- ${c.description}`).join('\n') : 'All recommended controls are in place.'}
    `;

    const response: GenerateContentResponse = await ai.models.generateContent({
      model: GEMINI_MODEL,
      contents: { role: 'user', parts: [{ text: prompt }] },
      config: {
        systemInstruction: RESIDUAL_RISK_PROMPT,
      },
    });

    return response.text;
  };

  return { generateThreatModelAndControls, generateResidualRiskReport };
};
