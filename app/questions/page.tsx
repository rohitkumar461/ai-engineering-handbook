import type { Metadata } from "next";
import { QuestionBank } from "@/components/question-bank";
import { PageHeader } from "@/components/ui";
import { stats } from "@/lib/site";

export const metadata: Metadata = {
  title: "Question bank",
  description:
    "Forty warm-up to staff-level questions with model answers and follow-ups, covering foundations, the model layer, retrieval, agents, evals, and shipping.",
};

export default function QuestionsPage() {
  return (
    <>
      <PageHeader
        kicker="Practice · question bank"
        title="The questions a senior AI engineer should be able to"
        em="answer."
        lede={`${stats.questions} open-ended questions from warm-up to staff level, each with a model answer and a follow-up. Use them for interview prep, study groups, or design reviews.`}
      />
      <div className="container-page py-10 md:py-14">
        <QuestionBank />
      </div>
    </>
  );
}
