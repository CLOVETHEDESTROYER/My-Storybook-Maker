import { GoogleGenAI, Type, Modality } from "@google/genai";
import type { StoryOption, StoryPage } from '../types';

if (!process.env.API_KEY) {
    // In a real app, you'd want to handle this more gracefully.
    // Perhaps showing a message to the user or having a fallback.
    alert("API_KEY environment variable not set. Please set it to use the Gemini API.");
}

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY! });

export const generateWelcomeImage = async (): Promise<string> => {
  const prompt = "A magical, whimsical, and enchanting background for a children's storybook website. A gentle, dreamy landscape with rolling hills, a friendly sun, sparkling stars, and a castle in the distance. The style should be soft, inviting, and vibrant, like a children's book cover. Watercolor and gentle textures. No text or characters.";
  try {
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash-image',
      contents: { parts: [{ text: prompt }] },
      config: {
        responseModalities: [Modality.IMAGE],
      },
    });

    for (const part of response.candidates?.[0]?.content?.parts || []) {
      if (part.inlineData) {
        return part.inlineData.data;
      }
    }
    throw new Error("No image data found in welcome image response.");
  } catch (error) {
    console.error("Error generating welcome image:", error);
    throw new Error("Failed to create the welcome background.");
  }
};


export const generateStoryOptions = async (name: string, age: string, interests: string): Promise<StoryOption[]> => {
  const prompt = `My child's name is ${name}, they are ${age} years old, and they are interested in ${interests}. 
  Please generate 3 unique, engaging, and age-appropriate story ideas for them. 
  Each idea should have a catchy title and a short summary (2-3 sentences).`;

  try {
    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            stories: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  title: { type: Type.STRING },
                  summary: { type: Type.STRING },
                },
                required: ["title", "summary"],
              },
            },
          },
        },
      },
    });

    const json = JSON.parse(response.text);
    return json.stories as StoryOption[];
  } catch (error) {
    console.error("Error generating story options:", error);
    throw new Error("Failed to generate story ideas. Please try again.");
  }
};

export const generateFullStory = async (option: StoryOption, name: string, age: string): Promise<StoryPage[]> => {
  const prompt = `Create a full story for a ${age}-year-old child named ${name}. 
  The story is titled "${option.title}" and the summary is: "${option.summary}".
  Expand this idea into a complete story. The story should be uplifting and age-appropriate.
  Divide the story into 15 short parts. Each part will be a page in a book.`;

  try {
    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            book: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  page: { type: Type.NUMBER },
                  text: { type: Type.STRING },
                },
                required: ["page", "text"],
              },
            },
          },
        },
      },
    });

    const json = JSON.parse(response.text);
    return json.book as StoryPage[];
  } catch (error) {
    console.error("Error generating full story:", error);
    throw new Error("Failed to write the story. Please try again.");
  }
};

export const generateIllustration = async (
  pageText: string,
  childDescription: string,
  stylePrompt: string,
  childImageBase64?: string,
  mimeType?: string,
  previousImageBase64?: string
): Promise<string> => {
  const prompt = `Illustrate this scene from a storybook: "${pageText}".
The main character is a child described as: "${childDescription}".
The requested art style is: "${stylePrompt}".

Attached are reference images. The user's photo (if present) helps establish the child's general likeness. The other image (if present) is the illustration from the immediately preceding page and should be used for character consistency.

**Rules for Illustration:**

1.  **Strict Character Consistency:** You MUST maintain strict visual consistency of the main character from the previous page's illustration. The character's clothing, hairstyle, and overall appearance must remain IDENTICAL unless the story text for this specific scene ("${pageText}") explicitly describes a change. This continuity is paramount.

2.  **Vary the Pose:** CRITICAL: Do NOT reuse the character's exact pose or position from the previous illustration. You must draw the character in a NEW and DYNAMIC pose that fits the context of "${pageText}". Even a small change like a different head tilt, arm position, facial expression, or body angle is required to make the story feel alive. Do not just copy the character into a new background.

3.  **Child-Friendly Art:** The final image must be child-friendly, vibrant, and engaging.`;

  const textPart = { text: prompt };
  
  const parts: ({ text: string } | { inlineData: { data: string; mimeType: string } })[] = [];

  // User's photo is a good base reference.
  if (childImageBase64 && mimeType) {
    parts.push({
      inlineData: {
        data: childImageBase64,
        mimeType: mimeType,
      },
    });
  }
  
  // Previous illustration provides continuity.
  if (previousImageBase64) {
    parts.push({
      inlineData: {
        data: previousImageBase64,
        mimeType: 'image/png',
      },
    });
  }

  parts.push(textPart);

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash-image',
      contents: { parts },
      config: {
        responseModalities: [Modality.IMAGE],
      },
    });

    for (const part of response.candidates?.[0]?.content?.parts || []) {
      if (part.inlineData) {
        return part.inlineData.data;
      }
    }
    throw new Error("No image data found in response.");
  } catch (error) {
    console.error("Error generating illustration:", error);
    throw new Error("Failed to create an illustration for a page.");
  }
};
