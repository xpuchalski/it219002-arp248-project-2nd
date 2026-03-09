import papers from "@/data/research-papers.json";
import { ResearchPaper } from "@/lib/types";

export const paperBank = papers as ResearchPaper[];

export function getAllFields(): string[] {
  const fieldSet = new Set<string>();
  for (const paper of paperBank) {
    fieldSet.add(paper.field);
  }

  return Array.from(fieldSet).sort((first, second) => first.localeCompare(second));
}

export function filterRawPapers(searchTerm: string, selectedFields: string[]) {
  const normalizedSearch = searchTerm.toLowerCase().trim();

  return paperBank.filter((paper) => {
    const matchesSearch =
      paper.title.toLowerCase().includes(normalizedSearch) ||
      paper.field.toLowerCase().includes(normalizedSearch);

    if (!matchesSearch) {
      return false;
    }

    if (selectedFields.length === 0) {
      return true;
    }

    return selectedFields.includes(paper.field);
  });
}
