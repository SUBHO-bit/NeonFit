import { GoogleGenAI, Type } from "@google/genai";
import { WorkoutPlan, Exercise } from "../types";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

export const generateAIWorkoutPlan = async (
  goal: string,
  level: string,
  daysPerWeek: number
): Promise<Partial<WorkoutPlan>> => {
  try {
    const prompt = `Create a gym workout plan for a ${level} level person with the goal: "${goal}". 
    Target ${daysPerWeek} days per week. Return a JSON object with a catchy name, a short motivating description, and a list of 5-7 key exercises.`;

    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            name: { type: Type.STRING },
            description: { type: Type.STRING },
            exercises: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  name: { type: Type.STRING },
                  sets: { type: Type.NUMBER },
                  reps: { type: Type.STRING },
                }
              }
            }
          }
        }
      }
    });

    if (response.text) {
        return JSON.parse(response.text);
    }
    throw new Error("No data returned");
  } catch (error) {
    console.error("AI Generation Error:", error);
    // Fallback if AI fails (e.g., API key missing)
    return {
      name: "AI Generated Plan (Fallback)",
      description: "Could not connect to AI. Please customize manually.",
      exercises: [
        { name: "Push Ups", sets: 3, reps: "10" },
        { name: "Squats", sets: 3, reps: "10" }
      ]
    };
  }
};