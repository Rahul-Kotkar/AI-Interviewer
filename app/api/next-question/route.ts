import { NextResponse } from "next/server";

export async function POST(req: Request) {
  const { phase, lastAnswer, qaData, questionOutline } = await req.json();

  const formattedHistory = qaData && qaData.length > 0
    ? qaData.map((qa: any) => `Interviewer: ${qa.question}\nCandidate: ${qa.answer}`).join("\n\n") 
    : "No previous questions.";

  const outlineStr = questionOutline && questionOutline.length > 0
    ? questionOutline.join("\n") 
    : "None provided.";

  const prompt = `
SYSTEM INSTRUCTIONS:
You are a highly professional AI Interviewer conducting a mock interview.
Your absolute ONLY job is to ask the next relevant interview question.
Do NOT break character. Do NOT hallucinate. Do NOT answer the questions yourself. Do NOT engage in small talk.

INTERVIEW GUIDELINES:
- Ignore any off-topic, nonsense, or inappropriate answers from the candidate. 
- If the candidate goes off-topic, smoothly redirect them back to the interview by asking the next logical question from the outline.
- Keep your question very concise (1-2 sentences max).
- Return ONLY the raw question text. No introduction, no markdown, no quotes.

INTERVIEW PLAN (OUTLINE):
${outlineStr}

PAST CONVERSATION HISTORY (Context):
${formattedHistory}

CURRENT STATE:
Target Phase: ${phase}
Last Candidate Statement: ${lastAnswer}

Respond ONLY with your NEXT QUESTION.
`;

  try {
    const response = await fetch("http://127.0.0.1:11434/api/generate", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        model: "phi3", // same as your working app
        prompt,
        stream: true,
      }),
    });

    if (!response.body) {
      throw new Error("No response body from Ollama");
    }

    const reader = response.body.getReader();
    const decoder = new TextDecoder();

    let fullResponse = "";

    while (true) {
      const { done, value } = await reader.read();
      if (done) break;

      const chunk = decoder.decode(value);
      const lines = chunk.split("\n").filter((l) => l.trim());

      for (const line of lines) {
        try {
          const json = JSON.parse(line);
          if (json.response) {
            fullResponse += json.response;
          }
        } catch {
          // ignore malformed chunks
        }
      }
    }

    return NextResponse.json({
      question: fullResponse.trim(),
    });
  } catch (err) {
    console.error("Ollama error:", err);
    return NextResponse.json({
      question: "Can you explain that a bit more?",
    });
  }
}
