import { v } from "convex/values";
import { mutation, query } from "./_generated/server";

export const SaveInterviewQuestion = mutation({
  args: {
    questions: v.any(),
    uid: v.id("UserTable"),
    // Allow callers to pass a string, null, or omit the field entirely.
    // v.optional(...) alone doesn't accept explicit `null` values, so
    // wrap a union with v.null() to accept null as well.
    resumeUrl: v.optional(v.union(v.string(), v.null())),
    jobTitle: v.optional(v.union(v.string(), v.null())),
    jobDescription: v.optional(v.union(v.string(), v.null())),
  },
  handler: async (ctx, args) => {
    const result = await ctx.db.insert("InterviewSessionTable", {
      interviewQuestions: args.questions,
      resumeUrl: args.resumeUrl,
      jobTitle: args.jobTitle,
      jobDescription: args.jobDescription,
      userId: args.uid,
      status: "draft",
    });
    return result;
  },
});

export const GetInterviewQuestions = query({
  args: {
    interviewRecordId: v.id('InterviewSessionTable'),
  },
  handler: async (ctx, args) => {
    const result = await ctx.db
      .query("InterviewSessionTable")
      .filter((q) => q.eq(q.field("_id"), args.interviewRecordId))
      .collect();

    return result[0];
  },
});
