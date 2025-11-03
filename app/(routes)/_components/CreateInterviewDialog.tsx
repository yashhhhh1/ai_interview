"use client";

import React, { use, useContext, useState } from "react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import ResumeUpload from "./ResumeUpload";
import JobDescription from "./JobDescription";
import { DialogClose } from "@radix-ui/react-dialog";
import axios from "axios";
import { Loader2Icon } from "lucide-react";
import { UserDetailContext } from "@/context/UserDetailContext";
import { api } from "@/convex/_generated/api";
import { useMutation } from "convex/react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";


const CreateInterviewDialog = () => {
  const [file, setFile] = useState<File | null>();
  const [formData, setFormData] = useState<any>();
  const [loading, setLoading] = useState(false);
  const router = useRouter();
  // Convex mutation for saving interview questions
  const saveInterviewQuestion = useMutation(
    api.Interview.SaveInterviewQuestion
  );
  // Provider exposes `userDetail` (singular). Use a resilient uid extractor
  const { userDetail, setUserDetails } = useContext(UserDetailContext);
  const onHnadleInputeChange = (field: string, value: string) => {
    setFormData((prev: any) => ({
      ...prev,
      [field]: value,
    }));
  };

  const onSubmit = async () => {
    setLoading(true);
    const formData_ = new FormData();
    formData_.append("file", file ?? "");
    formData_.append("jobTitle", formData?.jobTitle || "");
    formData_.append("jobDescription", formData?.jobDescription || "");
    try {
      const res = await axios.post(
        "api/generate-interview-questions",
        formData_
      );

      console.log(res.data);

      if (res?.data?.status === 429) {
        // Handle rate limiting
        console.error("Rate limit exceeded");
        toast.warning(res?.data?.result || "Rate limit exceeded");
        console.log(res?.data?.result);
        return;
      }

      // Save interview questions to database
      // Provider's CreateNewUser returns either an existing user object or
      // an object with `result` from an insert. Extract possible id fields.
      const uid =
        userDetail?.result?.id ?? userDetail?._id ?? userDetail?.id ?? null;

      const interviewId = await saveInterviewQuestion({
        questions: res.data?.questions,
        resumeUrl: res.data?.resumeUrl,
        uid,
        jobTitle: formData?.jobTitle,
        jobDescription: formData?.jobDescription,
      });

      // `interviewId` is the id returned from Convex insert (an Id type),
      // coerce it to a string for the route.
      router.push(`/interview/${interviewId}`);
      console.log("Saved interview questions:", interviewId);
      setLoading(false);
    } catch (error) {
      console.log(error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <Dialog>
      <DialogTrigger asChild>
        <Button size={"lg"}>Create Interview</Button>
      </DialogTrigger>
      <DialogContent className="min-w-3xl">
        <DialogHeader>
          <DialogTitle>Please submit following details</DialogTitle>
          <DialogDescription>
            <Tabs defaultValue="account" className="w-full mt-5">
              <TabsList>
                <TabsTrigger value="resume-upload">Resume Upload</TabsTrigger>
                <TabsTrigger value="job-description">
                  Job Description
                </TabsTrigger>
              </TabsList>
              <TabsContent value="resume-upload">
                <ResumeUpload setFiles={(file: File) => setFile(file)} />
              </TabsContent>
              <TabsContent value="job-description">
                <JobDescription onHnadleInputeChange={onHnadleInputeChange} />
              </TabsContent>
            </Tabs>
          </DialogDescription>
        </DialogHeader>
        <DialogFooter className="flex gap-5">
          <DialogClose asChild>
            <Button variant={"ghost"}> Cancel</Button>
          </DialogClose>
          <Button onClick={onSubmit} disabled={loading}>
            {loading ? <Loader2Icon className="animate-spin" /> : null}
            Submit
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};

export default CreateInterviewDialog;
