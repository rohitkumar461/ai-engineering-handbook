import type { Module } from "../types";
import { foundations } from "./foundations";
import { modelLayer } from "./model-layer";
import { retrieval } from "./retrieval";
import { agents } from "./agents";
import { evals } from "./evals";
import { memory } from "./memory";

export const modules: Module[] = [
  foundations,
  modelLayer,
  retrieval,
  agents,
  evals,
  memory,
];

export function getModule(slug: string): Module | undefined {
  return modules.find((m) => m.slug === slug);
}

export function getModuleByNo(no: string): Module | undefined {
  return modules.find((m) => m.no === no);
}

export function adjacentModules(slug: string) {
  const i = modules.findIndex((m) => m.slug === slug);
  return {
    prev: i > 0 ? modules[i - 1] : null,
    next: i >= 0 && i < modules.length - 1 ? modules[i + 1] : null,
  };
}
