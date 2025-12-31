import { GoogleGenAI, Type } from "@google/genai";

const apiKey = process.env.API_KEY || '';
const ai = new GoogleGenAI({ apiKey });

// Helper to convert file to Base64
export const fileToGenerativePart = async (file: File): Promise<{ inlineData: { data: string; mimeType: string } }> => {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onloadend = () => {
      const base64String = reader.result as string;
      const base64Data = base64String.split(',')[1];
      resolve({
        inlineData: {
          data: base64Data,
          mimeType: file.type,
        },
      });
    };
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
};

export const analyzeMedicineImage = async (file: File): Promise<any> => {
  if (!apiKey) {
    console.warn("API Key is missing. Returning mock data.");
    return {
      name: "AI 识别结果: 阿司匹林肠溶片",
      dosagePerDay: 1,
      totalStock: 30,
      unit: "片",
      expiryDate: "2025-12-31"
    };
  }

  try {
    const imagePart = await fileToGenerativePart(file);

    const prompt = `
      Analyze this image of a medicine box. Extract the following information in JSON format:
      1. Medicine Name (Chinese and generic name if available)
      2. Unit type (e.g., 片, 粒, ml)
      3. Total quantity in the package (estimate if not visible, default to 20)
      4. Expiry date (YYYY-MM-DD format, estimate 1 year from now if not visible)
      5. Standard daily dosage (estimate 1 if unknown)
    `;

    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash-image', // Using the vision model
      contents: {
        parts: [imagePart, { text: prompt }],
      },
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            name: { type: Type.STRING },
            unit: { type: Type.STRING },
            totalStock: { type: Type.NUMBER },
            expiryDate: { type: Type.STRING },
            dosagePerDay: { type: Type.NUMBER }
          }
        }
      }
    });

    return JSON.parse(response.text || '{}');
  } catch (error) {
    console.error("Gemini Vision Error:", error);
    throw new Error("Failed to analyze image");
  }
};

export const getHealthAdvice = async (medicineName: string, condition: string): Promise<string> => {
  if (!apiKey) return "请配置 API Key 以获取 AI 建议。";

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: `Provide a short, friendly health tip (in Chinese) for a patient taking ${medicineName}. The patient has ${condition}. Keep it under 50 words.`,
    });
    return response.text || "暂无建议";
  } catch (error) {
    console.error("Gemini Text Error:", error);
    return "无法连接至 AI 助手";
  }
};
