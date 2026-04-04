export async function generateNextQuestion({
  resumeSummary,
  phase,
  lastQuestion,
  lastAnswer,
  qaData,
  questionOutline,
}: {
  resumeSummary: string;
  phase: string;
  lastQuestion: string;
  lastAnswer: string;
  qaData?: { question: string; answer: string }[];
  questionOutline?: string[];
}): Promise<string> {
  // 🔥 Replace this with local LLM call later
  // Example: Ollama / LM Studio / llama.cpp API

  const response = await fetch("/api/next-question", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      resumeSummary,
      phase,
      lastQuestion,
      lastAnswer,
      qaData,
      questionOutline,
    }),
  });

  const data = await response.json();
  return data.question;
}
