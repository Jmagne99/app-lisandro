import { GoogleGenAI, Type } from "@google/genai";

export interface ExtractedDocumentData {
  fullname: string;
  idNumber: string;
  address: string;
  documentType: 'dni' | 'deed' | 'other';
}

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

export const extractDataFromDocument = async (base64Image: string, mimeType: string): Promise<ExtractedDocumentData> => {
  const model = "gemini-3-flash-preview";
  
  const prompt = "Extrae la información relevante de este documento de identidad (DNI) o escritura. Necesito el nombre completo, el número de documento y el domicilio. Si es una escritura, extrae los datos del titular principal.";

  const response = await ai.models.generateContent({
    model,
    contents: [
      {
        parts: [
          { text: prompt },
          { inlineData: { data: base64Image.split(',')[1] || base64Image, mimeType } }
        ]
      }
    ],
    config: {
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          fullname: { type: Type.STRING },
          idNumber: { type: Type.STRING },
          address: { type: Type.STRING },
          documentType: { type: Type.STRING, enum: ["dni", "deed", "other"] }
        },
        required: ["fullname", "idNumber", "address", "documentType"]
      }
    }
  });

  return JSON.parse(response.text) as ExtractedDocumentData;
};
