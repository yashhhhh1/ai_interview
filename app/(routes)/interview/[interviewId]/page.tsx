"use client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { ArrowRight, Send } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useParams } from "next/navigation";

const Interview = () => {
  const { interviewId } = useParams();

  return (
    <div className="flex flex-col justify-center items-center mt-16">
      <div className="max-w-3xl w-full border rounded-lg shadow-lg">
        <Image
          src="/interview.png"
          alt="Interview"
          width={200}
          height={500}
          className="w-full h-[550px] object-cover rounded-t-lg"
        />

        <div className="p-6 flex flex-col items-center space-y-6  ">
          <h2 className="font-bold text-3xl">Ready to Start Your Interview?</h2>
          <p className="text-gray-500 text-center">
            This interview will last 30 minutes. Are you ready to begin?
          </p>
          <Link href={`/interview/` + interviewId + `/start`}>
            <Button>
              Start Interview <ArrowRight />
            </Button>
          </Link>
          <hr />

          <h2 className="font-semibold text-2xl">
            Want to send interview links to someone?
          </h2>
          <div className=" flex gap-5 w-full max-w-xl">
            <Input
              placeholder="Enter email address"
              className="w-full max-w-3xl"
            />
            <Button className="">
              <Send />
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Interview;
