<div align="center">

<img src="./public/logo.svg" alt="AI Interview Platform Logo" width="80" />

# 🤖 AI Interview Platform

**An intelligent, voice-driven mock interview platform powered by Google Gemini AI**

[![Next.js](https://img.shields.io/badge/Next.js-15.5-black?style=for-the-badge&logo=next.js)](https://nextjs.org/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5-3178C6?style=for-the-badge&logo=typescript)](https://www.typescriptlang.org/)
[![Firebase](https://img.shields.io/badge/Firebase-FFCA28?style=for-the-badge&logo=firebase&logoColor=black)](https://firebase.google.com/)
[![Google Gemini](https://img.shields.io/badge/Google%20Gemini%20AI-4285F4?style=for-the-badge&logo=google&logoColor=white)](https://ai.google.dev/)
[![TailwindCSS](https://img.shields.io/badge/Tailwind%20CSS-4-06B6D4?style=for-the-badge&logo=tailwindcss)](https://tailwindcss.com/)

</div>

---

## 📽️ Demo Video

> 🎬 **Click the thumbnail below to watch the full demo**

[![Watch Demo Video](./public/robot.png)](./demo/demo-video.mp4)

> 📌 *If the video doesn't play inline, open [`demo/demo-video.mp4`](./demo/demo-video.mp4) directly.*

---

## 📸 Screenshots

### 🏠 Home Dashboard
> Users can view their past interviews and browse public interview templates.

![Home Dashboard](./demo/screenshots/01-home-dashboard.png)

---

### 📄 Resume Upload & Interview Setup
> Users upload their resume (PDF), which is parsed via OCR to personalize interview questions.

![Resume Upload](./demo/screenshots/02-resume-upload.png)

---

### 🎙️ Live Interview Session
> Real-time, voice-driven interview with the AI. The AI speaks questions aloud and listens to your verbal responses.

![Interview Session](./demo/screenshots/03-interview-session.png)

---

### 📊 AI Feedback Report
> After the session, Gemini AI generates a detailed performance report including scores, strengths, weaknesses, and suggestions.

![Feedback Report](./demo/screenshots/04-feedback-report.png)

---

### 🔐 Authentication
> Secure sign-in and sign-up powered by Firebase Authentication.

![Auth Page](./demo/screenshots/05-auth-page.png)

---

## 🚀 Features

| Feature | Description |
|--------|-------------|
| 🎙️ **Voice-Driven Interview** | AI speaks questions; your spoken answers are captured via the Web Speech API |
| 📄 **Resume Parsing** | PDF resume uploaded and parsed using `pdf-parse` + `Tesseract.js` OCR |
| 🤖 **AI-Generated Questions** | Google Gemini dynamically generates contextual follow-up questions based on your answers |
| 📊 **Detailed Feedback** | Structured feedback report with overall score, English fluency rating, strengths, weaknesses, and suggestions |
| 🔐 **Auth System** | Firebase Authentication (Email/Password) with protected routes |
| 💾 **Persistent History** | All completed interviews and feedback stored in Firebase Firestore |
| 🌐 **Public Interview Templates** | Pre-seeded interview templates available to all users |
| 📱 **Responsive UI** | Fully responsive dark-themed UI built with Tailwind CSS |

---

## 🧠 How It Works

```
User Uploads Resume (PDF)
         ↓
Resume Parsed → Skills & Role Extracted
         ↓
AI Generates Interview Outline (10 Questions)
         ↓
Live Session: AI Speaks → User Answers (Voice) → AI Listens
         ↓
Each Answer Analyzed → LLM Generates Contextual Follow-Up
         ↓
Session Ends → Gemini Generates Full Feedback Report
         ↓
Report Saved to Firebase Firestore
```

---

## 🛠️ Tech Stack

### Frontend
- **Next.js 15** (App Router) — Framework
- **TypeScript** — Type safety
- **Tailwind CSS 4** — Styling
- **Zustand** — Client state management
- **React Hook Form + Zod** — Form validation

### AI & Processing
- **Google Gemini AI** (`@google/generative-ai`) — Question generation & feedback
- **Web Speech API** — Text-to-speech (AI interviewer voice) & Speech recognition (user answers)
- **pdf-parse + Tesseract.js** — Resume PDF parsing & OCR

### Backend & Database
- **Next.js API Routes** — Serverless backend
- **Firebase Admin SDK** — Firestore database (server-side)
- **Firebase Auth** — Authentication

---

## 📁 Project Structure

```
interview_platform/
├── app/
│   ├── (auth)/          # Sign-in & Sign-up pages
│   ├── (root)/
│   │   ├── page.tsx     # Home dashboard
│   │   ├── interview/   # Interview setup page
│   │   ├── session/     # Live interview session
│   │   └── feedback/    # Post-interview feedback report
│   ├── api/
│   │   ├── feedback/         # AI feedback generation endpoint
│   │   ├── generate-outline/ # Interview question outline generation
│   │   ├── next-question/    # Dynamic follow-up question generation
│   │   ├── parse-resume/     # Resume PDF parsing endpoint
│   │   └── process-answer/   # Answer analysis endpoint
│   └── store/           # Zustand interview state store
├── components/          # Reusable UI components
│   ├── session/         # InterviewHeader, SpeakerPanel, ControlButtons
│   ├── ResumeUploader.tsx
│   └── InterviewCard.tsx
├── firebase/            # Firebase client & admin config
├── lib/
│   ├── actions/         # Server actions (auth, interview CRUD)
│   └── llm.ts           # Gemini AI integration
└── public/              # Static assets
```

---

## ⚙️ Local Setup

### Prerequisites
- Node.js 18+
- A Firebase project (Firestore + Authentication enabled)
- A Google Gemini API key

### 1. Clone the repository

```bash
git clone https://github.com/Rahul-Kotkar/AI-Interviewer.git
cd AI-Interviewer
```

### 2. Install dependencies

```bash
npm install
```

### 3. Configure environment variables

Create a `.env.local` file in the root directory:

```env
# Firebase Client SDK
NEXT_PUBLIC_FIREBASE_API_KEY=your_api_key
NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN=your_auth_domain
NEXT_PUBLIC_FIREBASE_PROJECT_ID=your_project_id
NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET=your_storage_bucket
NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID=your_sender_id
NEXT_PUBLIC_FIREBASE_APP_ID=your_app_id

# Firebase Admin SDK (for server-side)
FIREBASE_PROJECT_ID=your_project_id
FIREBASE_CLIENT_EMAIL=your_client_email
FIREBASE_PRIVATE_KEY="your_private_key"

# Google Gemini AI
GEMINI_API_KEY=your_gemini_api_key
```

### 4. Run the development server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

---

## 👨‍💻 Author

**Rahul Kotkar**
- 🎓 Final Year Computer Science Student
- 💼 [LinkedIn](https://linkedin.com/in/rahul-kotkar)
- 🐙 [GitHub](https://github.com/Rahul-Kotkar)

---

## 📜 License

This project was developed as a Final Year Project for academic purposes.

---

<div align="center">
  <i>⭐ If you find this project interesting, please consider giving it a star!</i>
</div>
