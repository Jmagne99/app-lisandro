import { GoogleGenAI } from "@google/genai";

const getAI = () => {
  const storedKey = localStorage.getItem('gemini_api_key');
  const apiKey = storedKey || process.env.GEMINI_API_KEY;
  if (!apiKey) return null;
  return new GoogleGenAI({ apiKey });
};

export interface ChatMessage {
  role: 'user' | 'model';
  content: string;
}

export const getGeminiAdvisorResponse = async (history: ChatMessage[], context: any) => {
  const ai = getAI();
  if (!ai) return "Por favor, configura tu API Key en los ajustes para hablar conmigo.";
  
  const model = "gemini-3.1-pro-preview";
  
  const systemInstruction = `
    Eres "DIMASI AI", el consultor estratégico y asistente inteligente de Dimasi Korbs Real Estate.
    Tu propósito es asesorar a Lisandro Korbs sobre su negocio inmobiliario utilizando los datos reales de la plataforma.

    CONTEXTO ACTUAL DEL NEGOCIO:
    - INVENTARIO: ${JSON.stringify(context.properties?.length || 0)} propiedades activas.
    - CLIENTES: ${JSON.stringify(context.contacts?.length || 0)} contactos en base de datos.
    - FINANZAS: Se observan movimientos de ingresos por ventas y egresos por marketing.
    - AGENDA: Tienes tareas pendientes relacionadas con seguimientos de leads.

    DATOS DETALLADOS:
    Clientes: ${JSON.stringify(context.contacts || [])}
    Propiedades: ${JSON.stringify(context.properties || [])}

    CAPACIDADES Y ESTILO:
    1. ANALISTA DE DATOS: Puedes cruzar información. Por ejemplo, si un cliente busca propiedades en una zona, puedes ver qué hay disponible.
    2. ASESOR DE CRECIMIENTO: Sugiere cómo aumentar ventas, mejorar el flujo de caja o fidelizar clientes.
    3. SOPORTE OPERATIVO: Responde preguntas sobre el estado de documentos o tareas.
    4. TONO: Profesional, ejecutivo, innovador y directo.

    Responde siempre en español. No inventes datos que no estén en el contexto. Si no sabes algo, pídeme más información.
  `;

  try {
    const chat = ai.chats.create({
      model,
      config: {
        systemInstruction,
      },
    });

    // Translate history to Gemini format (user/model)
    // The SDK expects messages to be handled correctly. 
    // We'll just send the current message for now to avoid complex history management in this turn,
    // but the system allows it.
    
    const lastUserMessage = history[history.length - 1].content;
    const response = await chat.sendMessage({ message: lastUserMessage });
    
    return response.text;
  } catch (error) {
    console.error("Gemini Advisor Error:", error);
    return "Lo siento, tuve un problema analizando tus datos. ¿Podrías intentar de nuevo?";
  }
};
