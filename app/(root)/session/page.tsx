"use client";

import { useState, useEffect, useRef, useCallback } from "react";
import { useInterviewStore } from "@/app/store/interviewStore";
import { useRouter } from "next/navigation";
import InterviewHeader from "@/components/session/InterviewHeader";
import SpeakerPanel from "@/components/session/SpeakerPanel";
import ControlButtons from "@/components/session/ControlButtons";
import { generateNextQuestion } from "@/lib/llm";

const MOCK_DATA = {
  interviewTitle: "Test Interview (Dev Mode)",
  interviewCategory: "Technical",
  questionOutline: [
    "To get started, could you briefly introduce yourself and share what motivated you to become a software developer?",
    "Thanks for that. You mentioned your motivation — can you walk me through one project that you’re most proud of, and what your specific contribution was?",
    "That’s interesting. What kind of challenges did you face during that project, and how did you overcome them?",
    "Since that project involved teamwork, how do you usually collaborate with teammates, especially when opinions differ?",
    "Good. Let’s talk about technical skills — can you explain in simple terms what a closure is in JavaScript, and why it might be useful?",
    "Nice explanation. Now imagine you’re working on a large codebase — how would you ensure your code remains clean, readable, and maintainable?",
    "Speaking of scale, have you ever optimized an application for performance? What strategies did you use?",
    "Let’s shift a bit — how do you usually approach learning a new technology or framework?",
    "Great. Suppose your manager suddenly changes the project requirements close to the deadline. How would you handle that situation?",
    "Finally, what are your long-term career goals as a software developer, and how do you see yourself growing in this role?",
  ],
  resumeData: {
    name: "Test User",
    role: "Developer",
    sections: [],
  },
};

interface TranscriptItem {
  speaker: "AI" | "User";
  text: string;
}

interface QAItem {
  question: string;
  answer: string;
}

export default function SessionPage() {
  const router = useRouter();
  const {
    interviewTitle: realTitle,
    interviewCategory: realCategory,
    questionOutline: realOutline,
    resumeData: realResumeData,
  } = useInterviewStore();

  const isStoreEmpty = !realTitle;
  const interviewTitle = isStoreEmpty ? MOCK_DATA.interviewTitle : realTitle;
  const interviewCategory = isStoreEmpty
    ? MOCK_DATA.interviewCategory
    : realCategory;
  const questionOutline = isStoreEmpty
    ? MOCK_DATA.questionOutline
    : realOutline;
  const resumeData = isStoreEmpty ? MOCK_DATA.resumeData : realResumeData;

  const [transcript, setTranscript] = useState<TranscriptItem[]>([]);
  const [qaData, setQaData] = useState<QAItem[]>([]);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [isListening, setIsListening] = useState(false);
  const [userAnswer, setUserAnswer] = useState("");
  const [remainingQuestions, setRemainingQuestions] = useState<string[]>([]);
  const [currentQuestion, setCurrentQuestion] = useState<string | null>(null);
  const [isStarted, setIsStarted] = useState(false);
  const [voicesLoaded, setVoicesLoaded] = useState(false);

  const recognitionRef = useRef<SpeechRecognition | null>(null);
  const latestAnswerRef = useRef("");
  const silenceTimeoutRef = useRef<NodeJS.Timeout | null>(null);

  // --- LOAD VOICES ---
  useEffect(() => {
    if (typeof window === "undefined" || !window.speechSynthesis) return;
    const loadVoices = () => {
      const voices = window.speechSynthesis.getVoices();
      if (voices.length > 0) {
        setVoicesLoaded(true);
      } else {
        window.speechSynthesis.onvoiceschanged = () => {
          if (window.speechSynthesis.getVoices().length > 0) {
            setVoicesLoaded(true);
            window.speechSynthesis.onvoiceschanged = null;
          }
        };
      }
    };
    loadVoices();
  }, []);

  // --- SPEAK ---
  const speak = useCallback(
    (text: string) => {
      if (typeof window === "undefined" || !window.speechSynthesis) return;
      window.speechSynthesis.cancel();
      const utterance = new SpeechSynthesisUtterance(text);

      utterance.onstart = () => {
        stopListening();
        setIsSpeaking(true);
      };

      utterance.onend = () => {
        setIsSpeaking(false);
        setTimeout(() => handleListen(), 500);
      };

      const voices = window.speechSynthesis.getVoices();
      if (voices.length > 0) {
        utterance.voice =
          voices.find((v) => v.lang.includes("en")) || voices[0];
      }
      window.speechSynthesis.speak(utterance);
    },
    [voicesLoaded]
  );

  // --- HANDLE USER ANSWER ---
  const handleUserAnswer = useCallback(
    async (answer: string) => {
      if (!currentQuestion) return;

      // 1️⃣ Save transcript + QA
      setTranscript((prev) => [...prev, { speaker: "User", text: answer }]);
      setQaData((prev) => [...prev, { question: currentQuestion, answer }]);

      // 2️⃣ Decide interview phase (simple example)
      const phase =
        qaData.length < 2
          ? "intro"
          : qaData.length < 5
            ? "technical"
            : "behavioral";

      // 3️⃣ Call LLM (SAFE POINT — mic & speaker are idle)
      let nextQuestion: string;

      try {
        nextQuestion = await generateNextQuestion({
          resumeSummary: resumeData?.role || "Software Developer",
          phase,
          lastQuestion: currentQuestion,
          lastAnswer: answer,
          qaData,
          questionOutline,
        });
      } catch (err) {
        console.error("LLM failed, fallback used", err);
        nextQuestion = "Can you elaborate more on that?";
      }

      // 4️⃣ Ask next question
      setCurrentQuestion(nextQuestion);
      setTranscript((prev) => [...prev, { speaker: "AI", text: nextQuestion }]);

      speak(nextQuestion);
    },
    [currentQuestion, qaData, resumeData, speak]
  );

  // --- LISTENING ---
  const handleListen = () => {
    if (!recognitionRef.current) return;
    try {
      recognitionRef.current.start();
    } catch {}
  };

  const stopListening = () => {
    if (recognitionRef.current) {
      recognitionRef.current.stop();
      recognitionRef.current.abort();
      setIsListening(false);
      if (silenceTimeoutRef.current) clearTimeout(silenceTimeoutRef.current);
    }
  };

  // --- INIT RECOGNITION ---
  useEffect(() => {
    if (typeof window === "undefined") return;
    const SpeechRecognition =
      (window as any).SpeechRecognition ||
      (window as any).webkitSpeechRecognition;
    if (!SpeechRecognition) return;

    recognitionRef.current = new SpeechRecognition();
    recognitionRef.current.continuous = true;
    recognitionRef.current.interimResults = true;
    recognitionRef.current.lang = "en-US";

    recognitionRef.current.onstart = () => setIsListening(true);

    recognitionRef.current.onend = () => {
      setIsListening(false);
      if (latestAnswerRef.current.trim()) {
        handleUserAnswer(latestAnswerRef.current.trim());
        latestAnswerRef.current = "";
        setUserAnswer("");
      }
    };

    recognitionRef.current.onresult = (event: any) => {
      let fullTranscript = "";
      for (let i = 0; i < event.results.length; i++) {
        fullTranscript += event.results[i][0].transcript + " ";
      }
      const trimmed = fullTranscript.trim();
      if (trimmed) {
        setUserAnswer(trimmed);
        latestAnswerRef.current = trimmed;
        if (silenceTimeoutRef.current) clearTimeout(silenceTimeoutRef.current);
        silenceTimeoutRef.current = setTimeout(() => {
          stopListening();
        }, 2000);
      }
    };
  }, [handleUserAnswer]);

  // --- START INTERVIEW ---
  useEffect(() => {
    if (!isStarted) return;
    if (!questionOutline || questionOutline.length === 0) {
      if (!isStoreEmpty) router.push("/");
      return;
    }
    const firstQ = questionOutline[0];
    setCurrentQuestion(firstQ);
    setRemainingQuestions(questionOutline.slice(1));
    const greeting = `Hello ${
      resumeData?.name || "Candidate"
    }, welcome to your ${interviewTitle}. Let's begin. ${firstQ}`;
    setTranscript([{ speaker: "AI", text: greeting }]);
    speak(greeting);
  }, [
    isStarted,
    questionOutline,
    resumeData,
    interviewTitle,
    isStoreEmpty,
    router,
    speak,
  ]);

  return (
    <div className="text-white min-h-screen flex flex-col items-center justify-center p-4 sm:p-6 lg:p-8">
      <div className="w-full max-w-4xl">
        {!isStarted ? (
          <div className="flex flex-col items-center justify-center min-h-[70vh] text-center gap-8">
            {/* Icon / Avatar */}
            <div className="relative">
              <div className="w-28 h-28 rounded-full bg-gradient-to-br from-violet-500 to-indigo-700 flex items-center justify-center shadow-2xl shadow-violet-500/30">
                <svg xmlns="http://www.w3.org/2000/svg" width="52" height="52" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M12 2a3 3 0 0 0-3 3v7a3 3 0 0 0 6 0V5a3 3 0 0 0-3-3z"/>
                  <path d="M19 10v2a7 7 0 0 1-14 0v-2"/>
                  <line x1="12" y1="19" x2="12" y2="22"/>
                  <line x1="8" y1="22" x2="16" y2="22"/>
                </svg>
              </div>
              {/* Pulsing ring */}
              <div className="absolute inset-0 rounded-full bg-violet-500/20 animate-ping" style={{ animationDuration: "2s" }}></div>
            </div>

            {/* Title */}
            <div className="space-y-2">
              <h1 className="text-4xl font-bold text-white">{interviewTitle || "AI Mock Interview"}</h1>
              {interviewCategory && (
                <span className="inline-block bg-violet-500/20 text-violet-300 border border-violet-500/30 text-sm px-4 py-1 rounded-full">
                  {interviewCategory}
                </span>
              )}
            </div>

            {/* Instructions */}
            <div className="bg-[#1a1d35] border border-white/10 rounded-2xl p-6 max-w-md w-full text-left space-y-3">
              <p className="text-gray-400 text-sm font-semibold uppercase tracking-wider mb-4">Before you begin</p>
              {[
                "Make sure your microphone is enabled",
                "Speak clearly and at a natural pace",
                "The AI will listen and ask follow-up questions",
                "Click 'Leave' anytime to end and get feedback",
              ].map((tip, i) => (
                <div key={i} className="flex items-start gap-3 text-gray-300 text-sm">
                  <span className="mt-0.5 flex-shrink-0 w-5 h-5 rounded-full bg-violet-500/30 text-violet-300 flex items-center justify-center text-xs font-bold">{i + 1}</span>
                  {tip}
                </div>
              ))}
            </div>

            {/* Start Button */}
            <button
              onClick={() => setIsStarted(true)}
              className="relative group px-10 py-4 rounded-2xl text-white font-semibold text-lg bg-gradient-to-r from-violet-600 to-indigo-600 hover:from-violet-500 hover:to-indigo-500 shadow-lg shadow-violet-500/30 hover:shadow-violet-500/50 transition-all duration-300 hover:scale-105"
            >
              <span className="flex items-center gap-3">
                <svg xmlns="http://www.w3.org/2000/svg" width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <polygon points="5 3 19 12 5 21 5 3"/>
                </svg>
                Start Interview
              </span>
            </button>
          </div>
        ) : (
          <>
            <InterviewHeader />
            <div className="w-full mb-8">
              <h1 className="text-3xl font-bold">{interviewTitle}</h1>
              <span className="bg-gray-700 text-sm px-3 py-1 rounded-full mt-2 inline-block">
                {interviewCategory}
              </span>
            </div>
            <main className="grid grid-cols-1 md:grid-cols-2 gap-8 mb-8">
              <SpeakerPanel
                type="AI"
                name="AI Interviewer"
                isActive={isSpeaking}
              />
              <SpeakerPanel
                type="User"
                name={resumeData?.name || "User"}
                isActive={isListening}
              />
            </main>
            <section className="bg-[#1F2937] p-6 rounded-2xl text-center mb-6 min-h-[80px] flex items-center justify-center">
              <p className="text-xl text-gray-300">
                {isListening
                  ? userAnswer || "..."
                  : transcript[transcript.length - 1]?.text}
              </p>
            </section>
            <ControlButtons
              isSpeaking={isSpeaking}
              isListening={isListening}
              handleRepeat={() =>
                speak(transcript[transcript.length - 1]?.text || "")
              }
              handleLeave={() => {
                // Stop all audio and mic immediately
                if (typeof window !== "undefined") {
                  window.speechSynthesis.cancel();
                }
                stopListening();
                if (silenceTimeoutRef.current) clearTimeout(silenceTimeoutRef.current);

                console.log("📝 Chat saved! Sending to feedback:", qaData);
                try {
                  localStorage.setItem("qaData", JSON.stringify(qaData));
                  localStorage.setItem("interviewTitle", interviewTitle || "Software Engineer");
                  localStorage.setItem("interviewCategory", interviewCategory || "Technical");
                } catch {}
                router.push("/feedback");
              }}
              handleListen={handleListen}
              stopListening={stopListening}
              disableMic={isSpeaking || isListening}
            />
          </>
        )}
      </div>
    </div>
  );
}
