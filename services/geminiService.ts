import { GoogleGenAI, Type } from "@google/genai";
import { AnalysisResult } from '../types';

const API_KEY = process.env.API_KEY;

if (!API_KEY) {
  throw new Error("API_KEY environment variable is not set.");
}

const ai = new GoogleGenAI({ apiKey: API_KEY });

const analysisSchema = {
  type: Type.OBJECT,
  properties: {
    suggestedTitle: {
        type: Type.STRING,
        description: "A concise, descriptive title for the instructional material, under 10 words."
    },
    predictedAchievability: { 
      type: Type.INTEGER,
      description: "An integer from 0-100 representing the predicted percentage chance that a complete beginner will successfully achieve their goal with this tutorial." 
    },
    cognitiveLoad: { 
      type: Type.INTEGER,
      description: "A score from 1-10 for the subjective mental effort required. 1=Very Low Effort/Intuitive, 10=Very High Effort/Confusing."
    },
    predictedEnablement: {
      type: Type.INTEGER,
      description: "A score from 1-10 representing the user's likely feeling of enablement after completing the task. 1=Still confused, 10=Fully enabled and ready to act."
    },
    errorPotential: {
      type: Type.INTEGER,
      description: "A score from 1-10 representing the likelihood of a user making a mistake. 1=Very Unlikely to Make an Error, 10=Very Likely to Make an Error."
    },
    estimatedTime: {
      type: Type.STRING,
      description: "An estimation of how long the task would take for a complete beginner, e.g., '5-10 minutes' or 'about 1 hour'."
    },
    estimatedMinutes: {
        type: Type.NUMBER,
        description: "An estimation in total minutes for a beginner. If a range is given, use the average. e.g., for '5-10 minutes' return 7.5."
    },
    stuckPoints: {
      type: Type.ARRAY,
      items: { type: Type.STRING },
      description: "A list of 2-3 specific sentences, steps, or jargon-filled phrases where a beginner would most likely get confused."
    },
    commonErrors: {
      type: Type.ARRAY,
      items: { type: Type.STRING },
      description: "A list of 2-3 common errors a beginner might make while following these instructions."
    }
  },
  required: ["suggestedTitle", "predictedAchievability", "cognitiveLoad", "predictedEnablement", "errorPotential", "estimatedTime", "estimatedMinutes", "stuckPoints", "commonErrors"]
};


const basePromptInstructions = `
    Act as an expert in instructional design, referencing established usability principles to evaluate educational material. Your goal is to quantitatively predict how effective this material would be for a complete beginner.

    Analyze the material based on the following core metrics and provide your analysis in a structured JSON format:

    1.  **Suggested Title:** Create a short, descriptive title for this material (under 10 words).
    2.  **Predicted Achievability (0-100):** What is the percentage chance a beginner will achieve their goal using this guide?
    3.  **Cognitive Workload (1-10):** How much mental effort is required? (1 = very low, 10 = very high). A high score means it is confusing, uses jargon, or is poorly structured.
    4.  **Predicted User Enablement (1-10):** How enabled will the user feel to perform the task after finishing? (1 = still confused, 10 = fully enabled).
    5.  **Error Potential (1-10):** How likely is the user to make a mistake? (1 = very unlikely, 10 = very likely).
    6.  **Time on Task:** Provide a text estimate (e.g., "15-20 minutes") and a numerical average in minutes (e.g., 17.5).
    7.  **Stuck Points:** List specific phrases or steps where a beginner would likely get confused.
    8.  **Common Errors:** List common mistakes a beginner might make following these instructions.
`;

const getMasterPromptForContent = (task: string, instructionalMaterial: string): string => {
  return `
    ${basePromptInstructions}

    The Specific Task: "${task}"

    The Instructional Material:
    """
    ${instructionalMaterial}
    """
  `;
}

const getMasterPromptForUrl = (task: string, url: string): string => {
  return `
    ${basePromptInstructions}

    The Specific Task: "${task}"
    The URL of the Instructional Material: ${url}

    First, access the URL and retrieve the full text content of the article or the full transcript of the video.
    If the page appears to be from an educational institution, prioritize extracting and analyzing the course syllabus. Look for content within common syllabus-related HTML elements, such as those with IDs or classes like 'syllabus', '.syllabus-content', 'div[id*="syllabus"]', 'article[class*="syllabus"]', or 'course-outline'.
    Then, analyze that retrieved material.
  `;
};

const performAnalysis = async (prompt: string): Promise<AnalysisResult> => {
  try {
    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: analysisSchema,
      },
    });

    const jsonText = response.text.trim();
    const result = JSON.parse(jsonText) as AnalysisResult;
    
    if (
        typeof result.suggestedTitle !== 'string' ||
        typeof result.predictedAchievability !== 'number' || 
        typeof result.cognitiveLoad !== 'number' || 
        typeof result.predictedEnablement !== 'number' || 
        typeof result.errorPotential !== 'number' ||
        typeof result.estimatedTime !== 'string' ||
        typeof result.estimatedMinutes !== 'number' ||
        !Array.isArray(result.stuckPoints) || 
        !Array.isArray(result.commonErrors)
    ) {
        throw new Error("AI response is not in the expected format.");
    }
    
    return result;

  } catch (error) {
    console.error("Error analyzing tutorial:", error);
    throw new Error("Failed to get a valid analysis from the AI. The model may have been unable to access the URL or the content was not in a recognizable format.");
  }
};

export const analyzeTutorial = async (task: string, content: string): Promise<AnalysisResult> => {
    const prompt = getMasterPromptForContent(task, content);
    return performAnalysis(prompt);
};

export const analyzeUrl = async (task: string, url: string): Promise<AnalysisResult> => {
    const prompt = getMasterPromptForUrl(task, url);
    return performAnalysis(prompt);
};