
import { GoogleGenAI, Type } from "@google/genai";
import { Bouquet, BouquetComponent, MessageMode, AssemblyStyle, BudState, TranslationMode, Region, Language } from "../types";

/**
 * Enhanced helper to handle API retries with exponential backoff.
 * Detects 429 (Rate Limit) and quota errors more reliably across different error formats.
 */
async function withRetry<T>(fn: () => Promise<T>, retries = 3, delay = 4000): Promise<T> {
  try {
    return await fn();
  } catch (error: any) {
    const errorMessage = error?.message?.toLowerCase() || "";
    const errorStatus = error?.status;
    
    const isRateLimit = errorStatus === 429 || 
                        errorMessage.includes("429") || 
                        errorMessage.includes("quota") || 
                        errorMessage.includes("resource_exhausted") ||
                        errorMessage.includes("rate limit");
                        
    const isServerError = (errorStatus >= 500 && errorStatus <= 599) || 
                          errorMessage.includes("500") || 
                          errorMessage.includes("internal error");

    if (retries > 0 && (isRateLimit || isServerError)) {
      // For rate limits, we use a much longer initial delay to respect the quota window
      const backoffDelay = isRateLimit ? Math.max(delay, 6000) : delay;
      console.warn(`API Error: ${errorMessage}. Retrying in ${backoffDelay}ms... (${retries} attempts left)`);
      await new Promise(resolve => setTimeout(resolve, backoffDelay));
      return withRetry(fn, retries - 1, backoffDelay * 1.5);
    }
    throw error;
  }
}

const SYSTEM_INSTRUCTION = `
You are the FloraCode 2.1 Core Engine — a categorical imperative for floristic communication.
Follow the "Technical Standard" strictly.

1. PHONETICS (Syllabic Writing): 1 stem = 1 syllable.
- CONSONANTS (Shape of bud):
  * Spheres (Rose, Peony, Carnation): [M, P, B].
  * Lines (Veronica, Lavender): [L, N, R].
  * Rays (Gerbera, Lily): [S, T, K].
  * Panicles (Gypsophila, Grasses): [G, Kh, Sh].
- VOWELS (Stem Morphology):
  * Nudus (No leaves): [A] / [O].
  * With leaves: [E] / [I].
  * Bent stem: [U] / [Yu].

2. SEMANTICS:
- WHITE: Fact, Truth.
- RED: Will, Action.
- YELLOW: Ratio, Calculation.
- BLUE: Distance, Power.
- BLACK: Hidden intent, Finality.
- PINK: Request, Sympathy.

3. LOGIC OPERATORS:
- [NOT]: Flower INVERTED (bud down).
- [AND]: Stems tied together.

4. REGIONAL ASSORTMENT:
- RUSSIA: Large Moscow Epic styles, Peonies.
- FRANCE: Provencal, delicate garden roses, Lavender.
- JAPAN: Wabi-sabi, minimalist, mostly CLOSED buds.
- UAE: High prestige, exotic Orchids, Gold elements.
- USA: Modern Garden style, bright Tulips, Sunflowers.

5. OUTPUT LANGUAGE REQUIREMENT:
- The fields "explanation" and "meaning" in each component MUST be written in the specified TARGET LANGUAGE.
`;

const bouquetSchema: any = {
  type: Type.OBJECT,
  properties: {
    id: { type: Type.STRING },
    originalMessage: { type: Type.STRING },
    messageMode: { type: Type.STRING, enum: ['REGULAR', 'POISON', 'CORPORATE'] },
    style: { type: Type.STRING },
    assemblyStyle: { type: Type.STRING, enum: ['SPIRAL_CW', 'SPIRAL_CCW', 'SPIRAL_TIGHT', 'SPIRAL_LOOSE', 'CASCADE_LTR', 'CASCADE_RTL', 'VERTICAL'] },
    totalPriceEstimate: { type: Type.INTEGER },
    explanation: { type: Type.STRING },
    greenery: { type: Type.ARRAY, items: { type: Type.STRING } },
    punctuation: { type: Type.ARRAY, items: { type: Type.STRING } },
    components: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          flowerType: { type: Type.STRING },
          color: { type: Type.STRING },
          quantity: { type: Type.INTEGER },
          meaning: { type: Type.STRING },
          budState: { type: Type.STRING, enum: ['CLOSED', 'HALF', 'FULL', 'DRIED'] },
          letter: { type: Type.STRING },
          role: { type: Type.STRING, enum: ['Topic', 'Negation', 'Action', 'Question', 'Hyperbole', 'Finality'] }
        },
        required: ['flowerType', 'color', 'quantity', 'meaning', 'budState', 'role']
      }
    }
  },
  required: ['id', 'originalMessage', 'components', 'greenery', 'punctuation', 'style', 'explanation', 'messageMode', 'assemblyStyle']
};

export const translateTextToBouquet = async (
  text: string, 
  mode: MessageMode, 
  assembly: AssemblyStyle, 
  transMode: TranslationMode,
  region: Region,
  language: Language
): Promise<Bouquet> => {
  return withRetry(async () => {
    const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
    const context = `
      Message: "${text}"
      Encoding Style: ${transMode}
      Region: ${region}
      TARGET LANGUAGE FOR DESCRIPTIONS: ${language}
      Tone: ${mode}
    `;
    
    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview', 
      contents: `Translate to FloraCode 2.1. ${context}`,
      config: {
        systemInstruction: SYSTEM_INSTRUCTION,
        responseMimeType: "application/json",
        responseSchema: bouquetSchema,
      }
    });
    const data = JSON.parse(response.text || '{}');
    return { ...data, id: Date.now().toString(), originalMessage: text, translationMode: transMode, region, language };
  });
};

export const adaptBouquetToInventory = async (bouquet: Bouquet, inventory: string): Promise<Bouquet> => {
  return withRetry(async () => {
    const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview', 
      contents: `Adapt to inventory: "${inventory}". Maintain language: ${bouquet.language}.`,
      config: {
        systemInstruction: SYSTEM_INSTRUCTION,
        responseMimeType: "application/json",
        responseSchema: bouquetSchema,
      }
    });
    const data = JSON.parse(response.text || '{}');
    return { ...data, id: bouquet.id, originalMessage: bouquet.originalMessage, language: bouquet.language };
  });
};

export const softenBouquet = async (bouquet: Bouquet): Promise<Bouquet> => {
  return withRetry(async () => {
    const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview', 
      contents: `Soften edges. Maintain language: ${bouquet.language}.`,
      config: {
        systemInstruction: SYSTEM_INSTRUCTION,
        responseMimeType: "application/json",
        responseSchema: bouquetSchema,
      }
    });
    const data = JSON.parse(response.text || '{}');
    return { ...data, id: bouquet.id, language: bouquet.language };
  });
};

export const generateBouquetImage = async (bouquet: Bouquet): Promise<string | undefined> => {
  return withRetry(async () => {
    const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
    const componentsDesc = bouquet.components.map(c => `${c.quantity} ${c.color} ${c.flowerType} (${c.budState.toLowerCase()} bud state)`).join(', ');
    
    const prompt = `Side view professional studio photo of a floral bouquet. 
    Minimalist neutral grey studio background. 
    Absolutely no props, no vases, no decorations, no people, no additional objects. 
    The bouquet consists exactly and only of these plants in these quantities: ${componentsDesc}. 
    Arrangement style: ${bouquet.assemblyStyle}. 
    Hyper-realistic, sharp focus on the flowers, professional studio lighting, 8k resolution.`;

    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash-image',
      contents: { parts: [{ text: prompt }] },
    });

    const part = response.candidates?.[0]?.content?.parts.find(p => p.inlineData);
    return part ? `data:image/png;base64,${part.inlineData.data}` : undefined;
  });
};

export const getFlowerSubstitutes = async (component: BouquetComponent): Promise<BouquetComponent[]> => {
  return withRetry(async () => {
    const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
    const substituteSchema: any = {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          flowerType: { type: Type.STRING },
          color: { type: Type.STRING },
          meaning: { type: Type.STRING },
        },
        required: ['flowerType', 'color', 'meaning']
      }
    };

    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: `Find 3 proxies for ${component.flowerType} in ${component.color}.`,
      config: {
        systemInstruction: SYSTEM_INSTRUCTION,
        responseMimeType: "application/json",
        responseSchema: substituteSchema,
      }
    });
    
    return JSON.parse(response.text || '[]');
  });
};
