import { NextResponse } from "next/server";
import { GoogleGenerativeAI } from "@google/generative-ai";

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY || "");

function extractJson(text: string) {
  const jsonMatch = text.match(/```json([\s\S]*?)```/);
  if (jsonMatch && jsonMatch[1]) {
    try {
      return JSON.parse(jsonMatch[1].trim());
    } catch (e) {
      return null;
    }
  }
  try {
    return JSON.parse(text);
  } catch (e) {
    return null;
  }
}

export async function POST(req: Request) {
  try {
    const { qaData } = await req.json();

    if (!qaData || !Array.isArray(qaData)) {
      return NextResponse.json(
        { error: "Invalid interview data provided." },
        { status: 400 }
      );
    }

    const model = genAI.getGenerativeModel({ model: "gemini-2.5-flash" });

    const prompt = `
      You are an expert technical interviewer evaluator. Analyze the following interview transcript and provide a detailed structured feedback report.

      Interview Transcript:
      ${JSON.stringify(qaData)}

      Your task is to evaluate the candidate's performance and return a JSON object with the following structure:
      {
        "overallScore": number (0-100),
        "overallFeedback": string (2-3 sentences summary),
        "parameters": [
          { "name": "Technical Knowledge", "score": number (0-100), "feedback": "Brief comment" },
          { "name": "Communication Skills", "score": number (0-100), "feedback": "Brief comment" },
          { "name": "Problem Solving", "score": number (0-100), "feedback": "Brief comment" },
          { "name": "Professionalism", "score": number (0-100), "feedback": "Brief comment" }
        ],
        "strengths": ["string", "string", "string"],
        "improvements": ["string", "string", "string"]
      }

      Be strict but fair. If the answers are very short or irrelevant, give low scores.
      Return ONLY the valid JSON object.
    `;

    const result = await model.generateContent(prompt);
    const jsonData = extractJson(result.response.text());

    if (!jsonData) {
      throw new Error("Failed to generate feedback analysis.");
    }

    return NextResponse.json(jsonData);
  } catch (error: any) {
    console.error("Error in /api/generate-feedback:", error);
    return NextResponse.json(
      { error: error.message || "An error occurred during analysis." },
      { status: 500 }
    );
  }
}
