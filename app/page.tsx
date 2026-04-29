"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { FoundTopicButton } from "@/components/found-topic-button";
import { PaperCard } from "@/components/paper-card";
import { filterRawPapers, getAllFields } from "@/lib/papers";
import { saveSessionRecord } from "@/lib/session";

const MIN_SAVE_SECONDS = 1;

export default function RawExplorePage() {
  const router = useRouter();
  const startTimeRef = useRef(Date.now());
  const finalizedRef = useRef(false);
  const paperClicksRef = useRef(0);
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedFields, setSelectedFields] = useState<string[]>([]);
  const [paperClicks, setPaperClicks] = useState(0);

  const allFields = useMemo(() => getAllFields(), []);

  const filteredPapers = useMemo(
    () => filterRawPapers(searchTerm, selectedFields),
    [searchTerm, selectedFields],
  );

  useEffect(() => {
    paperClicksRef.current = paperClicks;
  }, [paperClicks]);

  const finalizeSession = useCallback((foundTopic: boolean) => {
    if (finalizedRef.current) {
      return;
    }

    const durationSeconds = Math.round((Date.now() - startTimeRef.current) / 1000);
    if (
      !foundTopic &&
      durationSeconds < MIN_SAVE_SECONDS &&
      paperClicksRef.current === 0
    ) {
      return;
    }

    finalizedRef.current = true;
    saveSessionRecord({
      id: crypto.randomUUID(),
      mode: "raw",
      startedAt: new Date(startTimeRef.current).toISOString(),
      endedAt: new Date().toISOString(),
      durationSeconds,
      paperClicks: paperClicksRef.current,
      filtersUsed: 0,
      foundTopic,
    });
  }, []);

  useEffect(() => {
    return () => {
      finalizeSession(false);
    };
  }, [finalizeSession]);

  return (
    <main className="space-y-6">
      <section className="glass-panel p-5 fade-up-delay-2">
        <h2 className="section-title">Explore (Raw Mode)</h2>
        <p className="section-subtitle mt-2">
          Search directly through the full catalog, switch fields, and discover ideas
          on your own terms.
        </p>

        <div className="mt-4 flex flex-wrap items-center gap-3">
          <p className="rounded-full bg-amber-50 px-3 py-1 text-xs font-medium text-amber-800">
            {filteredPapers.length} papers found
          </p>
          <p className="rounded-full bg-cyan-50 px-3 py-1 text-xs font-medium text-cyan-800">
            Paper clicks: {paperClicks}
          </p>
        </div>
      </section>

      <section className="glass-panel p-5 fade-up-delay-3">
        <div className="flex flex-wrap items-center gap-3">
        <input
          className="fancy-input sm:max-w-lg"
          placeholder="Search title, field, abstract, venue, or author..."
          value={searchTerm}
          onChange={(event) => setSearchTerm(event.target.value)}
        />
        <FoundTopicButton
          onClick={() => {
            finalizeSession(true);
            router.push("/results");
          }}
        />
        </div>

        <div className="mt-4 flex flex-wrap gap-2">
          {allFields.map((field) => {
            const active = selectedFields.includes(field);
            return (
              <button
                key={field}
                className={`rounded-full border px-3 py-1.5 text-xs font-medium sm:text-sm ${
                  active
                    ? "border-accent bg-accent text-white"
                    : "border-slate-200 bg-white text-slate-700 hover:border-accent hover:text-accent"
                }`}
                onClick={() =>
                  setSelectedFields((current) =>
                    current.includes(field)
                      ? current.filter((item) => item !== field)
                      : [...current, field],
                  )
                }
              >
                {field}
              </button>
            );
          })}
        </div>
      </section>

      <section className="grid gap-3">
        {filteredPapers.map((paper) => (
          <PaperCard
            key={paper.id}
            paper={paper}
            onPaperClick={() => setPaperClicks((value) => value + 1)}
          />
        ))}
      </section>

      {filteredPapers.length === 0 && (
        <div className="rounded-2xl border border-dashed border-slate-300 bg-white/80 p-8 text-center text-sm text-slate-600">
          No papers match this search yet. Try fewer keywords or clear some field
          filters.
        </div>
      )}
    </main>
  );
}
