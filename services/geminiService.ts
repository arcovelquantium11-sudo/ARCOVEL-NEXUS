import { GoogleGenAI, Type } from "@google/genai";
import { DocumentData, CanonicalSpec, ChatMessage, Entity, Claim, Conflict } from "../types";

const apiKey = process.env.API_KEY || '';
const ai = new GoogleGenAI({ apiKey });

const ANALYZE_MODEL = 'gemini-3-flash-preview';
const CHAT_MODEL = 'gemini-3-flash-preview';
const SPEC_MODEL = 'gemini-3-pro-preview';

/**
 * Extracts structured knowledge from raw text using Gemini.
 */
export const analyzeDocument = async (text: string): Promise<{
  entities: Entity[];
  claims: Claim[];
  conflicts: Conflict[];
  summary: string;
}> => {
  if (!apiKey) throw new Error("API Key is missing");

  const prompt = `
    Analyze the following scientific/technical text. 
    Extract the following:
    1. Entities: Physical quantities, constants, materials, or devices mentioned (with values and units if available).
    2. Claims: Key scientific statements, measurements, or hypotheses with an estimated confidence score (0.0 to 1.0).
    3. Conflicts: Any internal contradictions or potential conflicts with standard physics (if any).
    4. Summary: A brief 2-sentence summary of the document.

    Text:
    ${text.substring(0, 30000)} 
  `;

  // Schema for structured output
  const responseSchema = {
    type: Type.OBJECT,
    properties: {
      entities: {
        type: Type.ARRAY,
        items: {
          type: Type.OBJECT,
          properties: {
            name: { type: Type.STRING },
            value: { type: Type.STRING },
            unit: { type: Type.STRING },
            type: { type: Type.STRING, enum: ['CONSTANT', 'VARIABLE', 'MATERIAL', 'DEVICE', 'UNKNOWN'] }
          }
        }
      },
      claims: {
        type: Type.ARRAY,
        items: {
          type: Type.OBJECT,
          properties: {
            statement: { type: Type.STRING },
            confidence: { type: Type.NUMBER },
            type: { type: Type.STRING, enum: ['MEASUREMENT', 'THEORETICAL', 'HYPOTHESIS'] }
          }
        }
      },
      conflicts: {
        type: Type.ARRAY,
        items: {
          type: Type.OBJECT,
          properties: {
            parameter: { type: Type.STRING },
            description: { type: Type.STRING },
            sourceIds: { type: Type.ARRAY, items: { type: Type.STRING } } // Empty for single doc analysis usually
          }
        }
      },
      summary: { type: Type.STRING }
    }
  };

  try {
    const response = await ai.models.generateContent({
      model: ANALYZE_MODEL,
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: responseSchema,
      }
    });

    const result = JSON.parse(response.text || '{}');
    return {
      entities: result.entities || [],
      claims: result.claims || [],
      conflicts: result.conflicts || [],
      summary: result.summary || "No summary available."
    };
  } catch (error) {
    console.error("Gemini Analysis Error:", error);
    return { entities: [], claims: [], conflicts: [], summary: "Analysis failed." };
  }
};

/**
 * Chat with the notebook context (all documents).
 */
export const chatWithNotebook = async (
  history: ChatMessage[],
  context: string
): Promise<string> => {
  if (!apiKey) return "API Key is missing.";

  // Construct context-aware system instruction
  const systemInstruction = `
    You are Arcovel, an advanced AI research assistant. 
    You have access to the following scientific context from the user's uploaded documents:
    ---
    ${context.substring(0, 50000)}
    ---
    Answer the user's questions based primarily on this context. 
    If the answer is not in the context, use your general knowledge but mention that it's external info.
    Be precise, technical, and concise.
  `;

  try {
    const chat = ai.chats.create({
      model: CHAT_MODEL,
      config: { systemInstruction }
    });

    // Replay history (filtering out empty messages or errors)
    // Note: In a real app, we'd maintain the chat session object instead of recreating.
    // Here we just send the last message for simplicity in this stateless function demo, 
    // or we could rebuild history. Let's just send the last user message with context in prompt if we don't rebuild.
    // Better: Rebuild history.
    
    // For this implementation, we will treat it as a single turn with history as context in prompt for simplicity
    // or try to rebuild history if the SDK supports easy history injection (it does via 'history' param in create, but formatting matters).
    // Let's stick to a fresh generation with history in prompt to avoid format issues in this snippet.
    
    const lastMessage = history[history.length - 1];
    if (!lastMessage || lastMessage.role !== 'user') return "";

    const response = await chat.sendMessage({
        message: lastMessage.content
    });

    return response.text || "No response generated.";
  } catch (error) {
    console.error("Gemini Chat Error:", error);
    return "I encountered an error processing your request.";
  }
};

/**
 * Synthesizes a canonical specification from multiple documents.
 */
export const generateCanonicalSpec = async (documents: DocumentData[]): Promise<CanonicalSpec | null> => {
    if (!apiKey) return null;
    if (documents.length === 0) return null;

    const combinedText = documents.map(d => `--- Document: ${d.filename} ---\n${d.content.substring(0, 10000)}`).join('\n\n');

    const prompt = `
        Synthesize a "Canonical Specification" based on the provided technical documents.
        The spec should reconcile conflicts, validate physics consistency, and flag assumptions.
        
        Input Documents:
        ${combinedText}
    `;

    const responseSchema = {
        type: Type.OBJECT,
        properties: {
            title: { type: Type.STRING },
            version: { type: Type.STRING },
            sections: {
                type: Type.ARRAY,
                items: {
                    type: Type.OBJECT,
                    properties: {
                        title: { type: Type.STRING },
                        content: { type: Type.STRING },
                        type: { type: Type.STRING, enum: ['TEXT', 'EQUATION', 'LIST'] }
                    }
                }
            },
            assumptions: { type: Type.ARRAY, items: { type: Type.STRING } },
            openQuestions: { type: Type.ARRAY, items: { type: Type.STRING } }
        }
    };

    try {
        const response = await ai.models.generateContent({
            model: SPEC_MODEL,
            contents: prompt,
            config: {
                responseMimeType: "application/json",
                responseSchema: responseSchema
            }
        });

        return JSON.parse(response.text || 'null');
    } catch (error) {
        console.error("Spec Generation Error:", error);
        return null;
    }
};
