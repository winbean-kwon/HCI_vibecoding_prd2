
import { GoogleGenAI } from "@google/genai";
import { Coordinates, Preferences, Recommendation, GroundingChunk } from '../types';

function parseRecommendation(text: string): Recommendation {
  const menuNameMatch = text.match(/\*\*(.*?)\*\*/);
  const restaurantNameMatch = text.match(/at \*\*(.*?)\*\*/) || text.match(/의 \*\*(.*?)\*\*/);

  const menuName = menuNameMatch ? menuNameMatch[1] : "추천 메뉴";
  const restaurantName = restaurantNameMatch ? restaurantNameMatch[1] : "주변 식당";
  
  const description = text
    .replace(/\*\*(.*?)\*\*/g, '$1')
    .split('\n')
    .filter(line => line.trim() !== '')
    .join(' ');

  return { menuName, restaurantName, description };
}

export const fetchRecommendation = async (
  location: Coordinates,
  preferences: Preferences
): Promise<{ recommendation: Recommendation; groundingChunks: GroundingChunk[] }> => {
  if (!process.env.API_KEY) {
    throw new Error("API_KEY environment variable not set");
  }

  try {
    const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
    let prompt = `근처 점심 메뉴를 추천해줘.`;
    if (preferences.cuisine !== '아무거나') {
      prompt += ` ${preferences.cuisine} 종류로.`;
    }
    if (preferences.spiceLevel !== '상관없음') {
      prompt += ` ${preferences.spiceLevel} 좋겠어.`;
    }
    prompt += ` 특정 메뉴 하나와 그 메뉴를 파는 식당 이름을 추천해줘.`;

    const response = await ai.models.generateContent({
        model: "gemini-2.5-flash",
        contents: prompt,
        config: {
            tools: [{googleMaps: {}}],
            toolConfig: {
                retrievalConfig: {
                    latLng: {
                        latitude: location.latitude,
                        longitude: location.longitude
                    }
                }
            }
        },
    });

    const recommendationText = response.text;
    const recommendation = parseRecommendation(recommendationText);
    
    const groundingChunks = response.candidates?.[0]?.groundingMetadata?.groundingChunks as GroundingChunk[] || [];

    return { recommendation, groundingChunks };

  } catch (error) {
    console.error("Error fetching recommendation from Gemini API:", error);
    throw new Error("메뉴 추천을 받아오는 데 실패했습니다. 잠시 후 다시 시도해주세요.");
  }
};
