import dayjs from "dayjs";
import Image from "next/image";
import React from "react";
import { Button } from "./ui/button";
import Link from "next/link";
import DisplayTechicons from "./DisplayTechicons";

type InterviewCardProps = {
  interviewId: string;
  userId?: string;
  role: string;
  techstack: string[];
  createdAt: string | number | Date;
  type: string;
  overallScore?: number;
  feedbackSummary?: string;
  finalized?: boolean;
};

const InterviewCard = ({
  interviewId,
  userId,
  role,
  techstack,
  createdAt,
  type,
  overallScore,
  feedbackSummary,
  finalized,
}: InterviewCardProps) => {
  const normalizedType = /mix/gi.test(type) ? "Mixed" : type;
  const formattedDate = dayjs(createdAt || Date.now()).format("MMM DD YYYY");
  const displayScore = overallScore !== undefined ? overallScore * 10 : null;

  // Generate a deterministic gradient color from the role name
  const gradients = [
    "from-violet-500 to-purple-700",
    "from-blue-500 to-cyan-700",
    "from-emerald-500 to-teal-700",
    "from-orange-500 to-amber-700",
    "from-pink-500 to-rose-700",
    "from-indigo-500 to-blue-700",
  ];
  const gradientIndex = role.charCodeAt(0) % gradients.length;
  const gradient = gradients[gradientIndex];
  const initial = role.charAt(0).toUpperCase();

  return (
    <div className="card-border w-[360px] max-sm:w-full min-h-96">
      <div className="card-interview">
        <div>
          <div className="absolute top-0 right-0 w-fit px-4 py-2 rounded-bl-lg bg-light-600">
            <p className="badge-text"> {normalizedType}</p>
          </div>
          <div
            className={`bg-gradient-to-br ${gradient} rounded-full size-[90px] flex items-center justify-center shadow-lg`}
          >
            <span className="text-white text-3xl font-bold">{initial}</span>
          </div>

          <h3 className="mt-5 capitalize">{role} Interview</h3>

          <div className="flex flex-row gap-5 mt-3">
            <div className="flex flex-row gap-2">
              <Image
                src="/calendar.svg"
                alt="calendar"
                width={22}
                height={22}
              ></Image>
              <p>{formattedDate}</p>
            </div>

            <div className="flex flex-row gap-2 items-center">
              <Image src="/star.svg" alt="star" width={22} height={22}></Image>
              <p>{displayScore !== null ? displayScore : "---"}/100</p>
            </div>
          </div>
          <p className="line-clamp-2 mt-5">
            {feedbackSummary ||
              "You haven't taken the interview yet. Take it now to improve your skills."}
          </p>
        </div>
        <div className="flex flex-row justify-between">
          <DisplayTechicons techStack={techstack || []} />
          <Button asChild className="btn-primary">
            <Link href={finalized ? `/feedback?id=${interviewId}` : `/interview?id=${interviewId}`}>
              {finalized ? "Check Feedback" : "View Interview"}
            </Link>
          </Button>
        </div>
      </div>
    </div>
  );
};

export default InterviewCard;
