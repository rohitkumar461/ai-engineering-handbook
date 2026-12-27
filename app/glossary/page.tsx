import type { Metadata } from "next";
import { GlossaryBrowser } from "@/components/glossary-browser";
import { PageHeader } from "@/components/ui";
import { stats } from "@/lib/site";

export const metadata: Metadata = {
  title: "Glossary",
  description:
    "Forty-eight AI engineering terms, from token and context window to calibrated judge, trajectory eval, and kill switch.",
};

export default function GlossaryPage() {
  return (
    <>
      <PageHeader
        kicker="Reference · glossary"
        title="The vocabulary of AI engineering,"
        em="defined."
        lede={`${stats.terms} terms used consistently across the handbook. Search by keyword, filter by category, or jump to a letter.`}
      />
      <div className="container-page py-10 md:py-14">
        <GlossaryBrowser />
      </div>
    </>
  );
}
