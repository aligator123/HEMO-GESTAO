import { GoogleGenAI, GenerateContentResponse } from "@google/genai";
import { InventoryState, Transaction, CRITICAL_THRESHOLD } from "../types";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

const MODEL_NAME = 'gemini-2.5-flash';

export const analyzeInventory = async (
  inventory: InventoryState,
  transactions: Transaction[]
): Promise<string> => {
  try {
    const prompt = `
      You are an expert Hematology Supply Chain Manager for a Blood Bank. 
      Analyze the following current inventory levels (in milliliters) and recent transaction history.
      
      Current Inventory:
      ${JSON.stringify(inventory, null, 2)}
      
      Recent Transactions (Last 5):
      ${JSON.stringify(transactions.slice(0, 5), null, 2)}
      
      Provide a concise, actionable report in markdown format. 
      1. Highlight any blood types that are Critical (< 1500ml) or Low (< 3000ml).
      2. Suggest specific donor campaigns if needed.
      3. Comment on recent movement trends if apparent.
      4. Use a professional but urgent tone if stocks are low.
      5. Keep it under 200 words.
    `;

    const response: GenerateContentResponse = await ai.models.generateContent({
      model: MODEL_NAME,
      contents: prompt,
    });

    return response.text || "Unable to generate analysis at this time.";
  } catch (error) {
    console.error("Gemini Analysis Error:", error);
    return "Error connecting to AI service. Please try again later.";
  }
};

export const askAssistant = async (
  question: string,
  inventory: InventoryState
): Promise<string> => {
  try {
    const prompt = `
      Context: You are a helpful assistant for a Blood Bank inventory system.
      Current Inventory Data (ml): ${JSON.stringify(inventory)}
      
      User Question: "${question}"
      
      Answer the user's question directly based on the data. If they ask for a draft message (e.g., for donors), write it. Keep it helpful and precise.
    `;

    const response: GenerateContentResponse = await ai.models.generateContent({
      model: MODEL_NAME,
      contents: prompt,
    });

    return response.text || "I couldn't understand that.";
  } catch (error) {
    console.error("Gemini Chat Error:", error);
    return "Sorry, I'm having trouble connecting right now.";
  }
};

export const generateDonationDraft = async (
  inventory: InventoryState
): Promise<string> => {
  try {
    const criticalTypes = Object.entries(inventory)
      .filter(([_, qty]) => qty < CRITICAL_THRESHOLD)
      .map(([type]) => type);

    const prompt = `
      You are the communications director for a Blood Bank.
      
      Current Status:
      - Critical Blood Types (Urgent Need): ${criticalTypes.length > 0 ? criticalTypes.join(', ') : 'None (Precautionary Call)'}
      - Full Inventory: ${JSON.stringify(inventory)}
      
      Task:
      Write a short, urgent, and compelling message to send to registered donors via SMS or WhatsApp.
      
      Requirements:
      1. If there are critical types, explicitly mention them and ask for immediate help.
      2. If no critical types, ask for donations to maintain safe levels.
      3. Include a placeholder [Link para Agendamento].
      4. Tone: Urgent, Empathetic, Community-focused.
      5. Language: Portuguese.
      6. Length: Under 60 words for quick reading.
      
      Do not include markdown formatting, just the plain text message.
    `;

    const response: GenerateContentResponse = await ai.models.generateContent({
      model: MODEL_NAME,
      contents: prompt,
    });

    return response.text || "Não foi possível gerar o rascunho.";
  } catch (error) {
    console.error("Gemini Draft Error:", error);
    return "Erro ao conectar com o serviço de IA.";
  }
};