import { ResearchPaper } from "@/lib/types";

type PaperCardProps = {
  paper: ResearchPaper;
  onPaperClick?: () => void;
};

export function PaperCard({ paper, onPaperClick }: PaperCardProps) {
  return (
    <article className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm hover:-translate-y-0.5 hover:shadow-md">
      <div className="mb-2 flex flex-wrap items-center gap-2">
        <span className="pill border-cyan-100 bg-cyan-50 text-cyan-800">{paper.field}</span>
        {paper.year && (
          <span className="pill border-amber-100 bg-amber-50 text-amber-800">
            {paper.year}
          </span>
        )}
        {paper.difficulty && (
          <span className="pill border-slate-200 bg-slate-50 text-slate-700">
            {paper.difficulty}
          </span>
        )}
      </div>

      <a
        className="text-base font-semibold leading-snug text-slate-900 hover:text-accent hover:underline"
        href={paper.url}
        target="_blank"
        rel="noreferrer"
        onClick={onPaperClick}
      >
        {paper.title}
      </a>

      {(paper.year || paper.venue) && (
        <p className="mt-2 text-xs text-slate-500">
          {[paper.year, paper.venue].filter(Boolean).join(" · ")}
        </p>
      )}

      {paper.authors && paper.authors.length > 0 && (
        <p className="mt-1 text-xs text-slate-500">Authors: {paper.authors.join(", ")}</p>
      )}

      {paper.abstract && (
        <p className="mt-3 text-sm leading-relaxed text-slate-700">
          {paper.abstract}
        </p>
      )}
    </article>
  );
}
