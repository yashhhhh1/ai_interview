import { Label } from "@radix-ui/react-label";
import React from "react";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";

const JobDescription = ({ onHnadleInputeChange }: { onHnadleInputeChange: (field: string, value: string) => void }) => {



  return (
    <div className="border rounded-2xl p-10">
      <div className="">
        <Label htmlFor="tabs-demo-name">Job title</Label>
        <Input
          id="tabs-demo-name"
          placeholder="Ex. Full stack Developer"
          onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
            onHnadleInputeChange("jobTitle", e.currentTarget.value)
          }
        />
      </div>
      <div className="mt-6">
        <Label htmlFor="tabs-demo-name">Job Description</Label>
        <Textarea placeholder="Enter or pate Job Description" className="h-[200px]" 
          onChange={(e: React.ChangeEvent<HTMLTextAreaElement>) =>
            onHnadleInputeChange("jobDescription", e.currentTarget.value)
          }/>
      </div>
    </div>
  );
};

export default JobDescription;
