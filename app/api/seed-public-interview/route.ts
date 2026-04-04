import { NextResponse } from "next/server";
import { db } from "@/firebase/admin";

// ⚠️ This is a one-time seeding endpoint.
// Hit GET /api/seed-public-interview once to add a sample public interview, then DELETE this file.
export async function GET() {
  try {
    const interviews = [
      {
        role: "Frontend Developer",
        type: "Technical",
        level: "Junior",
        techstack: ["React", "TypeScript", "Next.js", "Tailwind CSS"],
        questions: [
          "Tell me about yourself.",
          "What is the difference between React state and props?",
          "Explain the React component lifecycle.",
          "What is server-side rendering and how does Next.js handle it?",
          "How does CSS specificity work?",
        ],
        createdAt: new Date().toISOString(),
        finalized: false,
        userId: "public",
      },
      {
        role: "Full Stack Developer",
        type: "Mixed",
        level: "Mid-level",
        techstack: ["Node.js", "Express", "MongoDB", "React"],
        questions: [
          "Walk me through a recent full-stack project you built.",
          "What is the difference between SQL and NoSQL databases?",
          "How do you handle authentication in a Node.js app?",
          "Explain the concept of RESTful APIs.",
          "How do you manage state in a React application?",
        ],
        createdAt: new Date().toISOString(),
        finalized: false,
        userId: "public",
      },
      {
        role: "Backend Developer",
        type: "Technical",
        level: "Senior",
        techstack: ["Python", "FastAPI", "PostgreSQL", "Redis"],
        questions: [
          "How would you design a scalable microservices architecture?",
          "What is database indexing and when should you use it?",
          "Explain the CAP theorem.",
          "How do you handle caching in a distributed system?",
          "What are the trade-offs between synchronous and asynchronous processing?",
        ],
        createdAt: new Date().toISOString(),
        finalized: false,
        userId: "public",
      },
    ];

    const batch = db.batch();
    interviews.forEach((interview) => {
      const ref = db.collection("public_interviews").doc();
      batch.set(ref, { ...interview, id: ref.id });
    });
    await batch.commit();

    return NextResponse.json({ success: true, message: `${interviews.length} public interviews seeded!` });
  } catch (error: any) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}
