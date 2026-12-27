import type { Metadata } from "next";
import { QuizExplorer } from "@/components/quiz-explorer";
import { PageHeader } from "@/components/ui";
import { stats } from "@/lib/site";

export const metadata: Metadata = {
  title: "Quizzes",
  description:
    "Thirty-six multiple-choice questions across the six handbook modules, with instant explanations and saved scores.",
};

export default function QuizPage() {
  return (
    <>
      <PageHeader
        kicker="Practice · quiz"
        title="Check the gate,"
        em="one question at a time."
        lede={`${stats.quiz} questions across all six modules. Pick a module or take the full set. Every answer comes with an explanation, and your best score is saved in your browser.`}
      />
      <div className="container-page py-10 md:py-14">
        <QuizExplorer />
      </div>
    </>
  );
}
