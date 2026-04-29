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

  return paperBank
    .filter((paper) => {
      const authorBlob = (paper.authors ?? []).join(" ").toLowerCase();
      const abstract = (paper.abstract ?? "").toLowerCase();
      const venue = (paper.venue ?? "").toLowerCase();

    const matchesSearch =
      paper.title.toLowerCase().includes(normalizedSearch) ||
        paper.field.toLowerCase().includes(normalizedSearch) ||
        authorBlob.includes(normalizedSearch) ||
        abstract.includes(normalizedSearch) ||
        venue.includes(normalizedSearch);

    if (!matchesSearch) {
      return false;
    }

    if (selectedFields.length === 0) {
      return true;
    }

      return selectedFields.includes(paper.field);
    })
    .sort((a, b) => (b.year ?? 0) - (a.year ?? 0));
}
