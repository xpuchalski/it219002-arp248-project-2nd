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
    <main className="space-y-4">
      <h2 className="text-lg font-semibold text-accent">Explore (Raw Mode)</h2>
      <p className="text-sm opacity-80">
        Search papers and use field toggles to narrow options.
      </p>

      <div className="flex flex-wrap items-center gap-3">
        <input
          className="w-full rounded border border-black/20 px-3 py-2 sm:max-w-md dark:border-white/20"
          placeholder="Search papers..."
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

      <div className="flex flex-wrap gap-2">
        {allFields.map((field) => {
          const active = selectedFields.includes(field);
          return (
            <button
              key={field}
              className={`rounded border px-3 py-1 text-sm ${
                active
                  ? "border-accent bg-accent text-black"
                  : "border-black/20 dark:border-white/20"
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

      <p className="text-sm opacity-80">Paper clicks: {paperClicks}</p>

      <ul className="space-y-2">
        {filteredPapers.map((paper) => (
          <li key={paper.id}>
            <PaperCard
              paper={paper}
              onPaperClick={() => setPaperClicks((value) => value + 1)}
            />
          </li>
        ))}
      </ul>
    </main>
  );
}
