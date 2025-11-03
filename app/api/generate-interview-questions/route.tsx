import { NextRequest, NextResponse } from "next/server";
import ImageKit from "imagekit";
import { Buffer } from "buffer";
import axios from "axios";
import { aj } from "@/utils/arcjet";
import { currentUser } from "@clerk/nextjs/server";

const imagikPublicKey = process.env.IMAGEKIT_URL_PUBLIC_KEY;
const imagikPrivateKey = process.env.IMAGEKIT_URL_PRIVATE_KEY;
const imagikUrlEndpoint = process.env.IMAGEKIT_URL_ENDPOINT;

export async function POST(req: NextRequest) {
  try {
    const user = await currentUser();
    const formData = await req.formData();
    const file = formData.get("file") as File;
    const jobTitle = formData.get("jobTitle") as string;
    const jobDescription = formData.get("jobDescription") as string;

    // console.log("Received file:", file);

    const decision = await aj.protect(req, {
      userId: user?.primaryEmailAddress?.emailAddress ?? "",
      requested: 5,
    }); // Deduct 5 token from the bucket
    console.log("Arcjet decision", decision);

    //@ts-ignore
    if (decision?.reason?.remaining == 0) {
      return NextResponse.json({
        result: "No free credit remaining, Try again after 24 hours",
        status: 429,
      });
    }
    if (file) {
      const arrayBuffer = await file.arrayBuffer();
      const buffer = Buffer.from(arrayBuffer);

      if (!imagikPublicKey || !imagikPrivateKey || !imagikUrlEndpoint) {
        console.error(
          "Missing IMAGEKIT environment variables: IMAGEKIT_URL_PUBLIC_KEY, IMAGEKIT_URL_PRIVATE_KEY and IMAGEKIT_URL_ENDPOINT are required."
        );
        return NextResponse.json(
          { error: "Missing IMAGEKIT environment variables" },
          { status: 500 }
        );
      }

      const imagekit = new ImageKit({
        publicKey: imagikPublicKey,
        privateKey: imagikPrivateKey,
        urlEndpoint: imagikUrlEndpoint,
      });

      const uploadResponse = await imagekit.upload({
        file: buffer,
        fileName: `upload-${Date.now()}.pdf`,
        isPublished: true,
        useUniqueFileName: true,
      });

      console.log("ImageKit upload response:", uploadResponse);

      // call n8n webHook
      const result = await axios.post(
        "http://localhost:5678/webhook/generate-interview-questions",
        {
          resumeUrl: uploadResponse.url,
        }
      );
      // collect interview questions from response data to n8n webhook
      const rawData = result.data.raw;

      // Step 1: Access the text field inside the nested structure
      const textContent = rawData.output[0].content[0].text;

      // Step 2: Parse it (because it's a string containing JSON)
      const parsed = JSON.parse(textContent);

      // Step 3: Extract the interview questions
      const questions = parsed.interview_questions;

      // Step 4: Log them cleanly
      questions.forEach((item: any, index: any) => {
        console.log(`Q${index + 1}: ${item.question}`);
        console.log(`A${index + 1}: ${item.answer}`);
        console.log("--------------------------------");
      });

      console.log("n8n webhook response:", result.data.raw);
      return NextResponse.json({
        questions: questions,
        resumeUrl: uploadResponse.url,
        status: 200,
      });
    } else {
      const result = await axios.post(
        "http://localhost:5678/webhook/generate-interview-questions",
        {
          resumeUrl: null,
          jobTitle: jobTitle,
          jobDescription: jobDescription,
        }
      );
      // collect interview questions from response data to n8n webhook
      const rawData = result.data.raw;

      // Step 1: Access the text field inside the nested structure
      const textContent = rawData.output[0].content[0].text;

      // Step 2: Parse it (because it's a string containing JSON)
      const parsed = JSON.parse(textContent);

      // Step 3: Extract the interview questions
      const questions = parsed.interview_questions;

      // Step 4: Log them cleanly
      questions.forEach((item: any, index: any) => {
        console.log(`Q${index + 1}: ${item.question}`);
        console.log(`A${index + 1}: ${item.answer}`);
        console.log("--------------------------------");
      });

      console.log("n8n webhook response:", result.data.raw);
      return NextResponse.json({
        questions: questions,
        resumeUrl: null,
        status: 200,
      });
    }
  } catch (error) {
    let message = "Unknown error";
    if (error instanceof Error) {
      message = error.message;
    } else if (typeof error === "string") {
      message = error;
    } else {
      try {
        message = JSON.stringify(error);
      } catch {
        // ignore stringify errors and keep the default message
      }
    }
    console.error("Error uploading file to ImageKit:", error);
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
