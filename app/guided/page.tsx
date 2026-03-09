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
    <main className="space-y-4">
      <h2 className="text-lg font-semibold text-accent">Guided Explore</h2>
      <p className="text-sm opacity-80">
        Chat with the assistant to find one paper/topic recommendation from the dataset.
      </p>

      <div className="flex flex-wrap items-center gap-3">
        <FoundTopicButton
          onClick={() => {
            finalizeSession(true);
            router.push("/results");
          }}
        />
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        <section className="rounded border border-black/10 p-4 dark:border-white/20">
          <h3 className="mb-3 font-medium">Chatbot</h3>
          <div className="mb-3 h-80 overflow-y-auto rounded border border-black/10 p-3 text-sm dark:border-white/20">
            {messages.map((message, index) => (
              <div key={`${message.role}-${index}`} className="mb-2">
                <span className="font-medium">
                  {message.role === "assistant" ? "Bot" : "You"}:
                </span>{" "}
                <span>{message.content}</span>
              </div>
            ))}
            {isLoading && <p className="text-sm opacity-70">Bot is thinking...</p>}
          </div>

          <form className="flex gap-2" onSubmit={handleSubmit}>
            <input
              className="w-full rounded border border-black/20 px-3 py-2 dark:border-white/20"
              placeholder="Describe your research interest..."
              value={draft}
              onChange={(event) => setDraft(event.target.value)}
            />
            <button
              className="rounded border border-accent px-3 py-2 text-sm text-accent"
              type="submit"
              disabled={isLoading}
            >
              Send
            </button>
          </form>
        </section>

        <section className="rounded border border-black/10 p-4 dark:border-white/20">
          <h3 className="mb-3 font-medium">Recommended Paper</h3>
          {!recommendedPaper && (
            <p className="text-sm opacity-80">
              Ask the chatbot a question to receive a paper recommendation.
            </p>
          )}
          {recommendedPaper && (
            <PaperCard
              paper={recommendedPaper}
              onPaperClick={() => setPaperClicks((value) => value + 1)}
            />
          )}
          <p className="mt-4 text-sm opacity-80">Paper clicks: {paperClicks}</p>
        </section>
      </div>
    </main>
  );
}