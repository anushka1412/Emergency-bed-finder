
import { GoogleGenAI, Type } from "@google/genai";
import { Hospital, TriageResult } from "../types";

const API_KEY = process.env.API_KEY || '';

export const getHospitalsNearby = async (lat: number, lng: number, query: string = "emergency hospital"): Promise<{ hospitals: Hospital[], sources: any[] }> => {
  const ai = new GoogleGenAI({ apiKey: API_KEY });
  
  try {
    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: `Find hospitals and emergency care centers near coordinates: ${lat}, ${lng}. 
                 The query is: "${query}". 
                 Return details about their specialty, location, and phone numbers if available.`,
      config: {
        tools: [{ googleMaps: {} }, { googleSearch: {} }],
        toolConfig: {
          retrievalConfig: {
            latLng: {
              latitude: lat,
              longitude: lng
            }
          }
        }
      },
    });

    const text = response.text || "";
    const chunks = response.candidates?.[0]?.groundingMetadata?.groundingChunks || [];

    // Map the grounded response to our Hospital interface
    // Since availability is usually private, we simulate realistic values for demo purposes
    const hospitals: Hospital[] = chunks
      .filter(chunk => chunk.maps || chunk.web)
      .map((chunk, idx) => {
        const title = chunk.maps?.title || chunk.web?.title || "Unknown Hospital";
        const uri = chunk.maps?.uri || chunk.web?.uri || "";
        
        return {
          id: `hosp-${idx}`,
          name: title,
          address: chunk.maps?.address || "Nearby location",
          distance: `${(Math.random() * 5 + 0.5).toFixed(1)} km`,
          phone: "Contact via maps",
          rating: 4 + Math.random(),
          type: Math.random() > 0.4 ? 'Private' : 'Public',
          availability: {
            icu: Math.floor(Math.random() * 5),
            general: Math.floor(Math.random() * 20),
            ventilator: Math.floor(Math.random() * 3),
            total: 25
          },
          lastUpdated: "5 mins ago",
          tags: ["ER", "Trauma", "24/7"],
          mapUri: uri
        };
      });

    return { hospitals, sources: chunks };
  } catch (error) {
    console.error("Error fetching hospitals:", error);
    return { hospitals: [], sources: [] };
  }
};

export const runTriageAssistant = async (symptoms: string): Promise<TriageResult> => {
  const ai = new GoogleGenAI({ apiKey: API_KEY });
  
  try {
    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: `You are an emergency medical triage assistant. Analyze these symptoms: "${symptoms}". 
                 Provide a severity level (Low, Medium, High, Emergency), a short recommendation, and the type of facility needed.
                 Do not provide medical diagnosis, only triage levels.`,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            severity: { type: Type.STRING },
            recommendation: { type: Type.STRING },
            suggestedFacilityType: { type: Type.STRING }
          },
          required: ["severity", "recommendation", "suggestedFacilityType"]
        }
      }
    });

    return JSON.parse(response.text) as TriageResult;
  } catch (error) {
    console.error("Error running triage:", error);
    return {
      severity: 'Medium',
      recommendation: "Please consult a medical professional immediately.",
      suggestedFacilityType: "General Hospital"
    };
  }
};
