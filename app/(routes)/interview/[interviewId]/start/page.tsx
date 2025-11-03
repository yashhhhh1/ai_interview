"use client";
import { api } from "@/convex/_generated/api";
import { useConvex } from "convex/react";
import { useParams } from "next/navigation";
import { useEffect, useState } from "react";

type InterviewData = {
  interviewQuestions: InterviewQuestions[];
  resumeUrl?: string | null;
  jobTitle?: string | null;
  jobDescription?: string | null;
  userId?: any;
  _id: any;
};

type InterviewQuestions = {
  question: string;
  answer: string;
};

const StartInterview = () => {
  const { interviewId } = useParams();
  const convex = useConvex();
  const [interviewData, setInterviewData] = useState<InterviewData>();


  useEffect(() => {
    GetInterviewQuestions();
  }, [interviewId]);

  const GetInterviewQuestions = async () => {
    const result = await convex.query(api.Interview.GetInterviewQuestions, {
      // @ts-ignore
      interviewRecordId: interviewId,
    });
    console.log(result);

    setInterviewData(result);
  };
  return <div>StartInterview {interviewId}</div>;
};

export default StartInterview;
