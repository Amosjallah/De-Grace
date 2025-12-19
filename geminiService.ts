
import { GoogleGenAI, Type } from "@google/genai";

// Initialize the Google GenAI client using the API key from environment variables.
const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

export const getBusinessInsights = async (data: {
  occupancy: number;
  revenue: number;
  bookings: any[];
  feedback?: string[];
}) => {
  try {
    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: `Analyze this hospitality data for "De Gracemanuel Terrace" and provide a brief strategic summary (max 3 bullet points). 
      Occupancy: ${data.occupancy}%, Total Revenue: GHS ${data.revenue}. 
      Recent Bookings: ${JSON.stringify(data.bookings.slice(0, 5))}.`,
      config: {
        systemInstruction: "You are an expert hospitality consultant. Focus on occupancy optimization and revenue growth for a luxury short-stay in Ghana.",
      }
    });
    return response.text || "No insights available at this moment.";
  } catch (error) {
    console.error("Gemini Error:", error);
    return "Unable to fetch AI insights.";
  }
};

export const generateGuestWelcomeEmail = async (guestName: string, bookingRef: string, roomType: string) => {
  try {
    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: `Generate a luxury welcome email for ${guestName} staying at De Gracemanuel Terrace in a ${roomType}. Reference ID: ${bookingRef}. Mention the serene Weija Gbawe location.`,
    });
    return response.text;
  } catch (error) {
    return "Error generating email.";
  }
};
