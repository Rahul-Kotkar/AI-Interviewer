"use client";
import { useEffect, useState, useRef, Suspense } from "react";
import { useSearchParams } from "next/navigation";
import { saveInterview, getInterviewById } from "@/lib/actions/interview.action";

type Feedback = {
  summary: string;
  englishCommunication: {
    level: string;
    fluencyScore: number;
    feedback: string;
  };
  strengths: string[];
  weaknesses: string[];
  suggestions: string[];
  overallScore: number;
};

const MOCK_FEEDBACK: Feedback = {
  summary: "This is a sample mock feedback because the AI generation failed or no interview data was present. Overall, you showed a good foundational understanding but there is room for improvement in deeper technical aspects.",
  englishCommunication: {
    level: "Advanced",
    fluencyScore: 8,
    feedback: "Your English communication is very clear. You express your thoughts well without much hesitation, though you can improve your professional vocabulary.",
  },
  strengths: ["Clear and concise explanations", "Positive and confident tone", "Good understanding of core concepts"],
  weaknesses: ["Could provide more real-world examples", "Slight hesitation during complex scenarios"],
  suggestions: ["Use the STAR method for behavioral answers", "Practice elaborating on technical trade-offs"],
  overallScore: 8,
};

function FeedbackContent() {
  const [feedback, setFeedback] = useState<Feedback | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const hasSaved = useRef(false); // Prevents double-save from React 18 StrictMode

  const searchParams = useSearchParams();
  const id = searchParams.get("id");

  useEffect(() => {
    // If viewing an existing interview from the Home page
    if (id) {
      getInterviewById(id)
        .then((data: any) => {
          if (data && data.fullFeedback) {
            setFeedback(data.fullFeedback);
          } else {
            setFeedback(MOCK_FEEDBACK);
            setError("Detailed feedback not found for this interview. Showing sample.");
          }
          setLoading(false);
        })
        .catch((err: any) => {
          console.error(err);
          setFeedback(MOCK_FEEDBACK);
          setError("Failed to fetch historical feedback.");
          setLoading(false);
        });
      return;
    }

    // Otherwise, generate new feedback for a newly completed session
    const qaData = localStorage.getItem("qaData");
    if (!qaData || qaData === "[]") {
      setFeedback(MOCK_FEEDBACK);
      setLoading(false);
      return;
    }

    fetch("/api/feedback", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: qaData,
    })
      .then(async (res) => {
        const text = await res.text();
        let data;
        try {
          data = JSON.parse(text);
        } catch {
          throw new Error("Server returned an invalid or empty response.");
        }
        if (!res.ok) throw new Error(data.error || "Failed to generate feedback");
        if (data.error) {
          if (data.raw) console.error("Raw LLM Text that failed to parse:", data.raw);
          throw new Error(data.error);
        }
        return data;
      })
      .then((data) => {
        if (!data.englishCommunication) throw new Error("Invalid feedback format received");
        setFeedback(data);

        // Guard against React 18 StrictMode double-invocation
        if (!hasSaved.current) {
          hasSaved.current = true;
          const interviewTitle = localStorage.getItem("interviewTitle") || "Software Engineer";
          const interviewCategory = localStorage.getItem("interviewCategory") || "Technical";

          saveInterview({
            role: interviewTitle,
            type: interviewCategory,
            techstack: [],
            level: "Standard",
            questions: JSON.parse(qaData).map((q: any) => q.question),
            finalized: true,
            feedbackSummary: data.summary,
            overallScore: data.overallScore,
            fullFeedback: data,
          }).catch((e) => console.error("Error saving to Firebase:", e));
        }

        setLoading(false);
      })
      .catch((err) => {
        console.error(err);
        setFeedback(MOCK_FEEDBACK);
        setError("AI Generation failed. Showing sample mock feedback instead.");
        setLoading(false);
      });
  }, [id]);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center text-gray-400">
        Generating your interview feedback...
      </div>
    );
  }

  if (!feedback) return null;

  return (
    <div className="max-w-6xl mx-auto px-6 py-10 space-y-8 text-white">
      {error && (
        <div className="bg-red-900/20 border border-red-500/50 text-red-200 p-4 rounded-xl">
          {error}
        </div>
      )}

      {/* Header */}
      <div>
        <h1 className="text-3xl font-bold">Interview Feedback</h1>
        <p className="text-gray-400 mt-1">AI-powered evaluation of your interview performance</p>
      </div>

      {/* Summary */}
      <div className="bg-gradient-to-br from-[#1c1f3b] to-[#0f1025] rounded-2xl p-6 shadow">
        <h2 className="text-xl font-semibold mb-2">Overall Summary</h2>
        <p className="text-gray-300">{feedback.summary}</p>
      </div>

      {/* English Communication */}
      <div className="bg-[#11132a] rounded-2xl p-6 shadow">
        <h2 className="text-xl font-semibold mb-4">English Communication 🗣️</h2>
        <div className="flex justify-between mb-2">
          <span className="text-gray-300">
            Level: <b>{feedback.englishCommunication.level}</b>
          </span>
          <span className="text-gray-300">
            Score: <b>{feedback.englishCommunication.fluencyScore}/10</b>
          </span>
        </div>
        <p className="text-gray-400">{feedback.englishCommunication.feedback}</p>
      </div>

      {/* Strengths & Weaknesses */}
      <div className="grid md:grid-cols-2 gap-6">
        <div className="bg-[#11132a] rounded-2xl p-6 shadow">
          <h2 className="text-xl font-semibold mb-3">Strengths</h2>
          <ul className="list-disc pl-5 space-y-1 text-gray-400">
            {feedback.strengths.map((s, i) => (
              <li key={i}>{s}</li>
            ))}
          </ul>
        </div>

        <div className="bg-[#11132a] rounded-2xl p-6 shadow">
          <h2 className="text-xl font-semibold mb-3">Areas to Improve</h2>
          <ul className="list-disc pl-5 space-y-1 text-gray-400">
            {feedback.weaknesses.map((w, i) => (
              <li key={i}>{w}</li>
            ))}
          </ul>
        </div>
      </div>

      {/* Suggestions */}
      <div className="bg-[#11132a] rounded-2xl p-6 shadow">
        <h2 className="text-xl font-semibold mb-3">Suggestions</h2>
        <ul className="list-disc pl-5 space-y-1 text-gray-400">
          {feedback.suggestions.map((s, i) => (
            <li key={i}>{s}</li>
          ))}
        </ul>
      </div>

      {/* Score */}
      <div className="bg-gradient-to-r from-purple-600 to-indigo-600 rounded-2xl p-6 flex justify-between items-center">
        <span className="text-lg font-medium">Overall Score</span>
        <span className="text-3xl font-bold">{feedback.overallScore}/10</span>
      </div>
    </div>
  );
}

export default function FeedbackPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen flex items-center justify-center text-gray-400">
          Loading feedback...
        </div>
      }
    >
      <FeedbackContent />
    </Suspense>
  );
}
