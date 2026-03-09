import { ResearchPaper } from "@/lib/types";

type PaperCardProps = {
  paper: ResearchPaper;
  onPaperClick?: () => void;
};

export function PaperCard({ paper, onPaperClick }: PaperCardProps) {
  return (
    <article className="rounded border border-black/10 p-3 dark:border-white/20">
      <a
        className="font-medium text-accent hover:underline"
        href={paper.url}
        target="_blank"
        rel="noreferrer"
        onClick={onPaperClick}
      >
        {paper.title}
      </a>
      <p className="text-sm opacity-80">{paper.field}</p>
      {(paper.year || paper.venue) && (
        <p className="text-xs opacity-70">
          {[paper.year, paper.venue].filter(Boolean).join(" · ")}
        </p>
      )}
      {paper.authors && paper.authors.length > 0 && (
        <p className="text-xs opacity-70">Authors: {paper.authors.join(", ")}</p>
      )}
      {paper.abstract && <p className="text-xs opacity-80">{paper.abstract}</p>}
    </article>
  );
}
