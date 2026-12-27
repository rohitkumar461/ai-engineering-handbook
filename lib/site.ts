import { modules } from "./content";
import { checklistStages } from "./content/checklist";
import { quizQuestions } from "./content/quiz";
import { questionBank } from "./content/questions";
import { glossary } from "./content/glossary";
import { projectPhases } from "./content/project";

export const site = {
  name: "AI Engineering Handbook",
  short: "The AI Engineer's Production Handbook",
  description:
    "An interactive, deployable learning portal for shipping LLMs, RAG, agents, and evals to production. Built from The AI Engineer's Production Checklist.",
  url: "https://ai-eng-handbook.vercel.app",
  author:
    "Built on The AI Engineer's Production Checklist by Aki Wijesundara & Manu Jayawardana",
  sourceNote:
    "Adapted from The AI Engineer's Production Checklist by Aki Wijesundara, PhD & Manu Jayawardana (Snapdrum, The AI Internship). All explanations, diagrams, code, labs, and the Signal Desk project are original teaching material.",
};

export const stats = {
  modules: modules.length,
  lessons: modules.reduce((n, m) => n + m.lessons.length, 0),
  quiz: quizQuestions.length,
  questions: questionBank.length,
  terms: glossary.length,
  checklist: checklistStages.reduce(
    (n, s) => n + s.groups.reduce((k, g) => k + g.items.length, 0),
    0,
  ),
  labSteps: modules.reduce((n, m) => n + m.lab.steps.length, 0),
  weeks: projectPhases.length,
};
