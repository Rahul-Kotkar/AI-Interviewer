"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { 
  Loader2, 
  CheckCircle2, 
  AlertCircle, 
  Trophy, 
  Target, 
  BarChart3,
  Home,
  RefreshCw,
  Share2
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

interface FeedbackData {
  overallScore: number;
  overallFeedback: string;
  parameters: {
    name: string;
    score: number;
    feedback: string;
  }[];
  strengths: string[];
  improvements: string[];
}

export default function FeedbackPage() {
  const router = useRouter();
  const [qaData, setQaData] = useState<any[]>([]);
  const [feedback, setFeedback] = useState<FeedbackData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchFeedback = async () => {
      try {
        const saved = localStorage.getItem("qaData");
        
        if (!saved) {
          // If no data, maybe redirect or show empty state
          setLoading(false);
          return;
        }

        const parsedData = JSON.parse(saved);
        setQaData(parsedData);

        // Fetch analysis from API
        const response = await fetch("/api/generate-feedback", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ qaData: parsedData }),
        });

        if (!response.ok) {
          throw new Error("Failed to generate feedback");
        }

        const data: FeedbackData = await response.json();
        setFeedback(data);
      } catch (err: any) {
        console.error("Error loading feedback:", err);
        setError("Failed to analyze interview. Please try again.");
      } finally {
        setLoading(false);
      }
    };

    fetchFeedback();
  }, []);

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[80vh] gap-4">
        <div className="relative flex items-center justify-center p-4">
          <div className="absolute w-full h-full bg-primary-200/20 rounded-full animate-ping"></div>
          <Loader2 className="w-12 h-12 text-primary-200 animate-spin relative z-10" />
        </div>
        <h2 className="text-2xl font-semibold animate-pulse text-white">Analyzing your Interview...</h2>
        <p className="text-gray-400">Our AI is evaluating your technical accuracy, communication, and confidence.</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[80vh] gap-4">
        <div className="bg-destructive-100/10 p-4 rounded-full">
          <AlertCircle className="w-12 h-12 text-destructive-100" />
        </div>
        <h2 className="text-xl font-semibold text-white">{error}</h2>
        <Button onClick={() => window.location.reload()} className="btn-primary">
          Try Again
        </Button>
      </div>
    );
  }

  if (!feedback) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[80vh] gap-4">
        <h2 className="text-xl font-semibold text-white">No Interview Data Found</h2>
        <Link href="/interview">
          <Button className="btn-primary">Start New Interview</Button>
        </Link>
      </div>
    );
  }

  // Determine color based on score
  const getScoreColor = (score: number) => {
    if (score >= 80) return "text-success-100";
    if (score >= 60) return "text-yellow-400";
    return "text-destructive-100";
  };

  const getProgressColor = (score: number) => {
    if (score >= 80) return "bg-success-100";
    if (score >= 60) return "bg-yellow-400";
    return "bg-destructive-100";
  };

  return (
    <div className="min-h-screen p-4 sm:p-8 space-y-8 max-w-7xl mx-auto">
      {/* Header */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h1 className="text-3xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-white to-gray-400">
            Interview Analysis
          </h1>
          <p className="text-gray-400 mt-1">
            Here's how you performed in your AI-driven session.
          </p>
        </div>
        <div className="flex gap-3">
          <Link href="/">
            <Button variant="outline" className="gap-2 border-primary-200/20 hover:bg-white/5">
              <Home className="w-4 h-4" />
              Home
            </Button>
          </Link>
          <Link href="/interview">
            <Button className="btn-primary gap-2">
              <RefreshCw className="w-4 h-4" />
              Retake
            </Button>
          </Link>
        </div>
      </div>

      {/* Main Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        
        {/* Left Col: Overall Score & Summary */}
        <div className="lg:col-span-1 space-y-8">
          {/* Score Card */}
          <div className="card-border">
            <div className="card p-8 flex flex-col items-center justify-center text-center gap-6">
              <h3 className="text-xl font-medium text-gray-300">Overall Score</h3>
              <div className="relative flex items-center justify-center w-48 h-48">
                {/* SVG Ring */}
                <svg className="w-full h-full transform -rotate-90">
                  <circle
                    cx="96"
                    cy="96"
                    r="88"
                    stroke="currentColor"
                    strokeWidth="12"
                    fill="transparent"
                    className="text-gray-800"
                  />
                  <circle
                    cx="96"
                    cy="96"
                    r="88"
                    stroke="currentColor"
                    strokeWidth="12"
                    fill="transparent"
                    strokeDasharray={2 * Math.PI * 88}
                    strokeDashoffset={2 * Math.PI * 88 * (1 - feedback.overallScore / 100)}
                    className={cn("transition-all duration-1000 ease-out", getScoreColor(feedback.overallScore))}
                    strokeLinecap="round"
                  />
                </svg>
                <div className="absolute flex flex-col items-center">
                  <span className={cn("text-5xl font-bold", getScoreColor(feedback.overallScore))}>
                    {feedback.overallScore}%
                  </span>
                  <span className="text-sm text-gray-400 uppercase tracking-wider mt-1">
                    Performance
                  </span>
                </div>
              </div>
              <p className="text-gray-400 text-sm leading-relaxed">
                {feedback.overallFeedback}
              </p>
            </div>
          </div>

          {/* Strengths Card */}
          <div className="card-border">
            <div className="card p-6 space-y-4">
              <div className="flex items-center gap-3 mb-2">
                <div className="p-2 bg-success-100/10 rounded-lg">
                  <Trophy className="w-5 h-5 text-success-100" />
                </div>
                <h3 className="font-semibold text-lg text-white">Top Strengths</h3>
              </div>
              <ul className="space-y-3">
                {feedback.strengths.map((str, i) => (
                  <li key={i} className="flex gap-3 text-sm text-gray-300">
                    <CheckCircle2 className="w-4 h-4 text-success-100 shrink-0 mt-0.5" />
                    <span>{str}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>

        {/* Right Col: Parameters & Improvements */}
        <div className="lg:col-span-2 space-y-8">
          
          {/* Parameters Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {feedback.parameters.map((param, index) => (
              <div key={index} className="card-border">
                <div className="card p-5 space-y-4 hover:bg-white/5 transition-colors">
                  <div className="flex justify-between items-center mb-1">
                    <span className="font-medium text-gray-200">{param.name}</span>
                    <span className={cn("font-bold", getScoreColor(param.score))}>
                      {param.score}%
                    </span>
                  </div>
                  <div className="h-2 w-full bg-gray-800 rounded-full overflow-hidden">
                    <div 
                      className={cn("h-full rounded-full transition-all duration-1000", getProgressColor(param.score))}
                      style={{ width: `${param.score}%` }}
                    />
                  </div>
                  <p className="text-xs text-gray-400 mt-2">
                    {param.feedback}
                  </p>
                </div>
              </div>
            ))}
          </div>

          {/* Improvements Area */}
          <div className="card-border w-full">
            <div className="card p-8">
              <div className="flex items-center gap-3 mb-6">
                <div className="p-2 bg-yellow-400/10 rounded-lg">
                  <Target className="w-5 h-5 text-yellow-400" />
                </div>
                <h3 className="font-semibold text-lg text-white">Areas for Improvement</h3>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {feedback.improvements.map((imp, i) => (
                  <div key={i} className="flex gap-4 p-4 rounded-xl bg-white/5 border border-white/5">
                    <AlertCircle className="w-5 h-5 text-yellow-400 shrink-0 mt-0.5" />
                    <span className="text-sm text-gray-300">{imp}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
