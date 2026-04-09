"use client";

export default function InterviewHeader() {
  return (
    <header className="flex justify-between items-center w-full mb-6">
      <div className="text-2xl font-bold tracking-wider">PrepWise</div>
      <img
        src="/image.png"
        alt="User Profile"
        className="w-10 h-10 rounded-full"
      />
    </header>
  );
}
