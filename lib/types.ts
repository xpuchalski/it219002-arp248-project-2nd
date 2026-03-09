export type ExplorationMode = "raw" | "guided";

export interface ResearchPaper {
  id: number;
  title: string;
  url: string;
  field: string;
  authors?: string[];
  year?: number;
  venue?: string;
  abstract?: string;
  methodology?: string;
  difficulty?: string;
  citedBy?: number;
}

export interface SessionRecord {
  id: string;
  mode: ExplorationMode;
  startedAt: string;
  endedAt: string;
  durationSeconds: number;
  paperClicks: number;
  filtersUsed: number;
  foundTopic: boolean;
}
