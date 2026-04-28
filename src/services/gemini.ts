import { GoogleGenAI, Type } from "@google/genai";

// const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY || "" });
const apiKey = import.meta.env.VITE_GEMINI_API_KEY || process.env.GEMINI_API_KEY|| "";

const ai = new GoogleGenAI({ apiKey });

export interface GeminiAnalysis {
  score: number;
  verdict: string;
  findings: string[];
  description: string;
  labels: string[];
  sceneDetails: string;
  objectsDetected: string[];
}

export async function analyzeMedia(file: File): Promise<GeminiAnalysis> {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    console.error("GEMINI_API_KEY is missing in the environment");
    throw new Error("MISSING_API_KEY");
  }

  try {
    // Convert file to base64
    const imageData = await fileToDataURL(file);
    const base64Data = imageData.split(',')[1];
    
    const prompt = `Analyze the attached image for authenticity and provide a descriptive summary. 
Check for signs of AI generation, manipulation, or digital tampering.
Identify the scene and major objects to help establish provenance.
Return the result strictly as a valid JSON object matching the provided schema.`;

    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: {
        parts: [
          { text: prompt },
          { 
            inlineData: {
              data: base64Data,
              mimeType: file.type || "image/jpeg"
            }
          }
        ]
      },
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            score: { type: Type.NUMBER, description: "Authenticity score 0-100" },
            verdict: { type: Type.STRING },
            findings: { type: Type.ARRAY, items: { type: Type.STRING } },
            description: { type: Type.STRING },
            labels: { type: Type.ARRAY, items: { type: Type.STRING } },
            sceneDetails: { type: Type.STRING },
            objectsDetected: { type: Type.ARRAY, items: { type: Type.STRING } }
          },
          required: ["score", "verdict", "findings", "description", "labels", "sceneDetails", "objectsDetected"]
        }
      }
    });

    let text = response.text || "";
    
    if (!text) {
      console.error("Empty response from Gemini. Response object:", response);
      throw new Error("SERVER_MAINTENANCE");
    }
    
    // Safety check for markdown wrapping if any
    if (text.includes("```json")) {
      text = text.split("```json")[1].split("```")[0].trim();
    } else if (text.includes("```")) {
      text = text.split("```")[1].split("```")[0].trim();
    }
    
    try {
      return JSON.parse(text) as GeminiAnalysis;
    } catch (e) {
      console.error("Failed to parse Gemini response JSON:", text);
      throw new Error("SERVER_MAINTENANCE");
    }
  } catch (error: any) {
    console.error("Gemini API Error Detail:", error);
    // Log the actual error structure to help debugging
    const errorMsg = error?.message || error?.statusText || "UNKNOWN_API_ERROR";
    if (errorMsg.includes("API_KEY_INVALID") || errorMsg.includes("401") || errorMsg.includes("403")) {
      throw new Error("SERVER_MAINTENANCE");
    }
    throw new Error("SERVER_MAINTENANCE");
  }
}

async function fileToDataURL(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result as string);
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
}
