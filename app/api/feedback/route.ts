import { NextResponse } from "next/server";
import { GoogleGenerativeAI } from "@google/generative-ai";

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY!);

export async function POST(req: Request) {
  const qaData = await req.json();
  
  console.log("📝 Received qaData for feedback:", JSON.stringify(qaData, null, 2));

  const prompt = `
You are an AI interviewer.

Analyze the following interview Q&A and return ONLY valid JSON.

Evaluate:
- Overall performance
- English communication (clarity, fluency, grammar; DO NOT judge accent)
- Strengths
- Weaknesses
- Suggestions
- Overall score (0–10)

Return JSON in this exact format:

{
  "summary": "",
  "englishCommunication": {
    "level": "",
    "fluencyScore": 0,
    "feedback": ""
  },
  "strengths": [],
  "weaknesses": [],
  "suggestions": [],
  "overallScore": 0
}

Interview Data:
${JSON.stringify(qaData, null, 2)}
`;

  const model = genAI.getGenerativeModel({
    model: "gemini-2.5-flash",
    generationConfig: { responseMimeType: "application/json" },
  });
  const result = await model.generateContent(prompt);

  let text = result.response.text();
  
  // Strip Markdown json block if the model ignores the responseMimeType
  text = text.replace(/```json\n?/gi, "").replace(/```/g, "").trim();

  try {
    return NextResponse.json(JSON.parse(text));
  } catch {
    return NextResponse.json(
      { error: "Invalid AI response", raw: text },
      { status: 500 }
    );
  }
}
