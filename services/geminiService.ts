import { GoogleGenAI, Type } from "@google/genai";
import { ImageSize, Scene } from "../types";

// Helper to get a fresh client instance (important if key changes)
const getClient = () => {
  const apiKey = process.env.API_KEY;
  if (!apiKey) {
    throw new Error("API Key not found. Please select a key.");
  }
  return new GoogleGenAI({ apiKey });
};

export const analyzeScript = async (scriptText: string): Promise<Scene[]> => {
  const ai = getClient();
  
  // We use the text model to parse the script into scenes
  const model = "gemini-3-pro-preview";
  
  const prompt = `
    You are an expert storyboard artist. Analyze the following script and break it down into distinct visual scenes (panels).
    For each scene, provide a highly detailed 'visualDescription' suitable for an image generation model (include lighting, camera angle, style, and subjects) and a short 'caption' describing the action.
    Return a JSON array of scenes.
    
    Script:
    ${scriptText}
  `;

  const response = await ai.models.generateContent({
    model,
    contents: prompt,
    config: {
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.ARRAY,
        items: {
          type: Type.OBJECT,
          properties: {
            sceneId: { type: Type.INTEGER },
            visualDescription: { type: Type.STRING },
            caption: { type: Type.STRING },
          },
          required: ["sceneId", "visualDescription", "caption"],
        },
      },
    },
  });

  const text = response.text;
  if (!text) {
    throw new Error("No response from model");
  }

  try {
    return JSON.parse(text) as Scene[];
  } catch (e) {
    console.error("Failed to parse JSON", e);
    throw new Error("Failed to parse script analysis");
  }
};

export const generateSceneImage = async (
  visualDescription: string,
  size: ImageSize
): Promise<string> => {
  const ai = getClient();
  const model = "gemini-3-pro-image-preview";

  try {
    const response = await ai.models.generateContent({
      model,
      contents: {
        parts: [{ text: visualDescription }],
      },
      config: {
        imageConfig: {
          imageSize: size,
          aspectRatio: "16:9",
        },
      },
    });

    // Extract image from parts
    const parts = response.candidates?.[0]?.content?.parts;
    if (parts) {
      for (const part of parts) {
        if (part.inlineData && part.inlineData.data) {
           const mimeType = part.inlineData.mimeType || "image/png";
           return `data:${mimeType};base64,${part.inlineData.data}`;
        }
      }
    }
    
    throw new Error("No image data found in response");
  } catch (error: any) {
    // If we get a 404 or similar that implies the key is invalid or model not found
    if (error.message?.includes("Requested entity was not found")) {
      throw new Error("API Key or Model Issue: Please re-select your API key.");
    }
    throw error;
  }
};

export const sendChatMessage = async (history: {role: string, parts: {text: string}[]}[], message: string): Promise<string> => {
  const ai = getClient();
  const model = "gemini-3-pro-preview";

  const chat = ai.chats.create({
    model,
    history,
    config: {
        systemInstruction: "You are a helpful assistant for a storyboard app. You help users refine their scripts and ideas.",
    }
  });

  const result = await chat.sendMessage({ message });
  return result.text || "I couldn't generate a response.";
};