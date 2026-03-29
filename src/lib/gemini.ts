import { GoogleGenAI } from '@google/genai';
import { SYSTEM_PROMPT } from '../prompt';

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

export interface ChatMessage {
  role: 'user' | 'model';
  text: string;
  file?: {
    data: string;
    mimeType: string;
    name: string;
  };
}

export async function sendChatMessage(history: ChatMessage[], newMessage: string, file?: { data: string; mimeType: string; name: string }) {
  const contents = history.map((msg) => {
    const parts: any[] = [];
    if (msg.file) {
      parts.push({
        inlineData: {
          data: msg.file.data.split(',')[1], // Remove data URL prefix
          mimeType: msg.file.mimeType,
        },
      });
    }
    if (msg.text) {
      parts.push({ text: msg.text });
    }
    return {
      role: msg.role,
      parts,
    };
  });

  // Add the new message
  const newParts: any[] = [];
  if (file) {
    newParts.push({
      inlineData: {
        data: file.data.split(',')[1],
        mimeType: file.mimeType,
      },
    });
  }
  if (newMessage) {
    newParts.push({ text: newMessage });
  }

  contents.push({
    role: 'user',
    parts: newParts,
  });

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-3.1-pro-preview',
      contents,
      config: {
        systemInstruction: SYSTEM_PROMPT,
        temperature: 0.7,
      },
    });

    return response.text;
  } catch (error) {
    console.error('Error calling Gemini:', error);
    throw error;
  }
}
