import { Button } from "@/components/ui/button";
import Link from "next/link";
import Image from "next/image";

import React from "react";
import InterviewCard from "@/components/InterviewCard";
import { getUserInterviews, getPublicInterviews } from "@/lib/actions/interview.action";

const Page = async () => {
  const userInterviews = await getUserInterviews();
  const publicInterviews = await getPublicInterviews();

  return (
    <>
      <section className="card-cta">
        <div className="flex flex-col gap-6 max-w-lg">
          <h2>Get Interview-Ready with AI-Powered Practice & Feedback</h2>

          <p className="text-lg">
            {" "}
            Practice on real interview questions & get instant feedback
          </p>

          <Button asChild className="btn-primary max-sm:w-full">
            <Link href="/interview">Start an Interview</Link>
          </Button>
        </div>
        <Image
          src="/robot.png"
          alt="robo-dude"
          width={400}
          height={400}
          className="max-sm:hidden"
        ></Image>
      </section>

      <section className="flex flex-col gap-6 mt-8">
        <h2>Your Interviews</h2>

        <div className="interviews-section">
          {userInterviews.length > 0 ? (
            userInterviews.map((interview: any) => (
              <InterviewCard interviewId={interview.id} {...interview} key={interview.id}></InterviewCard>
            ))
          ) : (
            <p className="text-gray-400">You haven't taken any interviews yet. Click "Start an Interview" to begin!</p>
          )}
        </div>
      </section>

      <section className="flex flex-col gap-6 mt-8 mb-10">
        <h2>Take an Interview</h2>

        <div className="interviews-section">
          {publicInterviews.length > 0 ? (
            publicInterviews.map((interview: any) => (
              <InterviewCard interviewId={interview.id} {...interview} key={interview.id}></InterviewCard>
            ))
          ) : (
            <p className="text-gray-400">No public template interviews available right now.</p>
          )}
        </div>
      </section>
    </>
  );
};
export default Page;
