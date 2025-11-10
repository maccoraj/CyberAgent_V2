
import { Type } from '@google/genai';

export const GEMINI_MODEL = 'gemini-2.5-flash';

export const THREAT_MODEL_PROMPT = `
  As an expert Information Security Analyst, your task is to perform a threat modeling exercise.
  Analyze the provided application description and any accompanying diagrams (e.g., system architecture, NPI data flow).
  If diagrams are not provided, base your analysis solely on the description.
  Based on this information, generate a comprehensive threat model using the STRIDE methodology (Spoofing, Tampering, Repudiation, Information Disclosure, Denial of Service, Elevation of Privilege).
  For each identified threat, provide a detailed description.
`;

export const CONTROLS_PROMPT = `
  Based on the provided threat model, act as a principal security architect.
  Your goal is to recommend a prioritized and deduplicated list of security controls to mitigate the identified threats.
  Compare the threat model against common information security risks and select relevant controls.
  Prioritize controls based on the risk reduction they provide.
  Categorize each control (e.g., 'Access Control', 'Encryption', 'Logging & Monitoring', 'Network Security', 'Incident Response').
`;

export const RESIDUAL_RISK_PROMPT = `
  As a senior risk analyst, your final task is to generate a residual risk assessment report.
  You are given:
  1. The original threat model.
  2. A list of all recommended security controls.
  3. A list of controls that the system owner has attested are currently in place.

  Your report should:
  1. Briefly summarize the initial risk posture based on the threat model.
  2. Acknowledge the risk reduction provided by the attested controls.
  3. Clearly identify and explain the residual risks that remain, focusing on the gaps left by the controls that are *not* in place.
  4. Provide a concluding statement on the system's current security posture.
  Format the output as clean Markdown.
`;

export const CONTROLS_SCHEMA = {
  type: Type.OBJECT,
  properties: {
    threatModel: {
      type: Type.STRING,
      description: "A comprehensive threat model in Markdown format based on the user's input, using the STRIDE methodology."
    },
    recommendedControls: {
      type: Type.ARRAY,
      description: "A deduplicated and prioritized list of security controls.",
      items: {
        type: Type.OBJECT,
        properties: {
          id: {
            type: Type.STRING,
            description: "A unique identifier for the control (e.g., 'AC-01')."
          },
          description: {
            type: Type.STRING,
            description: "A clear and concise description of the security control."
          },
          priority: {
            type: Type.STRING,
            description: "The priority of the control: Critical, High, Medium, or Low."
          },
          category: {
            type: Type.STRING,
            description: "The category of the control (e.g., 'Access Control', 'Encryption')."
          }
        },
        required: ['id', 'description', 'priority', 'category']
      }
    }
  },
  required: ['threatModel', 'recommendedControls']
};
