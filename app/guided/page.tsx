"use client";

import { FormEvent, useCallback, useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { FoundTopicButton } from "@/components/found-topic-button";
import { PaperCard } from "@/components/paper-card";
import { saveSessionRecord } from "@/lib/session";
import { ResearchPaper } from "@/lib/types";

const MIN_SAVE_SECONDS = 1;

export default function GuidedExplorePage() {
  const router = useRouter();
  const startTimeRef = useRef(Date.now());
  const finalizedRef = useRef(false);
  const paperClicksRef = useRef(0);
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      role: "assistant",
      content:
        "Tell me what research topic you are interested in, and I will recommend one paper from the dataset.",
    },
  ]);
  const [draft, setDraft] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [recommendedPaper, setRecommendedPaper] = useState<ResearchPaper | null>(
    null,
  );
  const [paperClicks, setPaperClicks] = useState(0);

  type ChatMessage = {
    role: "user" | "assistant";
    content: string;
  };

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
      paperClicksRef.current === 0 &&
      messages.length <= 1
    ) {
      return;
    }

    finalizedRef.current = true;
    saveSessionRecord({
      id: crypto.randomUUID(),
      mode: "guided",
      startedAt: new Date(startTimeRef.current).toISOString(),
      endedAt: new Date().toISOString(),
      durationSeconds,
      paperClicks: paperClicksRef.current,
      filtersUsed: 0,
      foundTopic,
    });
  }, [messages.length]);

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const prompt = draft.trim();

    if (!prompt || isLoading) {
      return;
    }

    const nextMessages: ChatMessage[] = [
      ...messages,
      { role: "user", content: prompt },
    ];

    setMessages(nextMessages);
    setDraft("");
    setIsLoading(true);

    try {
      const response = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ messages: nextMessages }),
      });

      const payload = (await response.json()) as {
        reply?: string;
        paper?: ResearchPaper;
      };

      const assistantReply = payload.reply ?? "I could not generate a response.";
      setMessages((current) => [
        ...current,
        { role: "assistant", content: assistantReply },
      ]);
      setRecommendedPaper(payload.paper ?? null);
    } catch {
      setMessages((current) => [
        ...current,
        {
          role: "assistant",
          content:
            "There was a problem reaching the chatbot service. Please try again.",
        },
      ]);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    return () => {
      finalizeSession(false);
    };
  }, [finalizeSession]);

  return (
    <main className="space-y-6">
      <section className="glass-panel p-5 fade-up-delay-2">
        <h2 className="section-title">Guided Explore</h2>
        <p className="section-subtitle mt-2">
          Describe your interests in plain language and get one focused paper
          recommendation.
        </p>

        <div className="mt-4 flex flex-wrap items-center gap-3">
        <FoundTopicButton
          onClick={() => {
            finalizeSession(true);
            router.push("/results");
          }}
        />
        <p className="rounded-full bg-cyan-50 px-3 py-1 text-xs font-medium text-cyan-800">
          Paper clicks: {paperClicks}
        </p>
        </div>
      </section>

      <div className="grid gap-4 md:grid-cols-2">
        <section className="glass-panel p-4 fade-up-delay-3">
          <h3 className="mb-3 text-lg font-semibold text-slate-900">Chat Assistant</h3>
          <div className="mb-3 h-80 overflow-y-auto rounded-xl border border-slate-200 bg-white p-3 text-sm">
            {messages.map((message, index) => (
              <div
                key={`${message.role}-${index}`}
                className={`mb-3 rounded-lg p-2 ${
                  message.role === "assistant"
                    ? "bg-slate-50 text-slate-700"
                    : "bg-cyan-50 text-slate-800"
                }`}
              >
                <span className="font-semibold">
                  {message.role === "assistant" ? "Assistant" : "You"}:
                </span>{" "}
                <span>{message.content}</span>
              </div>
            ))}
            {isLoading && <p className="text-sm text-slate-500">Assistant is thinking...</p>}
          </div>

          <form className="flex gap-2" onSubmit={handleSubmit}>
            <input
              className="fancy-input"
              placeholder="Example: sustainable architecture and heat islands"
              value={draft}
              onChange={(event) => setDraft(event.target.value)}
            />
            <button
              className="rounded-xl bg-slate-900 px-4 py-2 text-sm font-medium text-white hover:bg-slate-800 disabled:cursor-not-allowed disabled:opacity-60"
              type="submit"
              disabled={isLoading}
            >
              Send
            </button>
          </form>
        </section>

        <section className="glass-panel p-4 fade-up-delay-3">
          <h3 className="mb-3 text-lg font-semibold text-slate-900">Recommended Paper</h3>
          {!recommendedPaper && (
            <p className="rounded-xl border border-dashed border-slate-300 bg-white p-4 text-sm text-slate-600">
              Ask the assistant a question to receive a recommendation.
            </p>
          )}
          {recommendedPaper && (
            <PaperCard
              paper={recommendedPaper}
              onPaperClick={() => setPaperClicks((value) => value + 1)}
            />
          )}
        </section>
      </div>
    </main>
  );
}