import { readFile } from "node:fs/promises";
import path from "node:path";
import { NextRequest, NextResponse } from "next/server";
import { paperBank } from "@/lib/papers";
import { ResearchPaper } from "@/lib/types";

type ChatMessage = {
  role: "user" | "assistant";
  content: string;
};

function rankPaperFromText(text: string): ResearchPaper {
  const queryTerms = text
    .toLowerCase()
    .split(/[^a-z0-9]+/)
    .map((part) => part.trim())
    .filter(Boolean);

  let bestPaper = paperBank[0];
  let bestScore = -1;

  for (const paper of paperBank) {
    let score = 0;
    const title = paper.title.toLowerCase();
    const field = paper.field.toLowerCase();
    const abstract = (paper.abstract ?? "").toLowerCase();
    const venue = (paper.venue ?? "").toLowerCase();
    const authors = (paper.authors ?? []).join(" ").toLowerCase();

    for (const term of queryTerms) {
      if (title.includes(term)) {
        score += 3;
      }
      if (field.includes(term)) {
        score += 2;
      }
      if (abstract.includes(term)) {
        score += 2;
      }
      if (venue.includes(term)) {
        score += 1;
      }
      if (authors.includes(term)) {
        score += 1;
      }
    }

    if (score > bestScore) {
      bestScore = score;
      bestPaper = paper;
    }
  }

  return bestPaper;
}

async function getApiKey(): Promise<string | null> {
  if (process.env.OPENAI_API_KEY) {
    return process.env.OPENAI_API_KEY;
  }

  try {
    const filePath = path.join(process.cwd(), ".gitignore.tmp");
    const content = await readFile(filePath, "utf8");

    const fromEnvLine = content.match(/OPENAI_API_KEY\s*=\s*([^\s]+)/i);
    if (fromEnvLine?.[1]) {
      return fromEnvLine[1].trim();
    }

    const tokenMatch = content.match(/(sk-[A-Za-z0-9_-]{20,})/);
    if (tokenMatch?.[1]) {
      return tokenMatch[1];
    }
  } catch {
    return null;
  }

  return null;
}

export async function POST(request: NextRequest) {
  const body = (await request.json()) as { messages?: ChatMessage[] };
  const messages = body.messages ?? [];
  const latestUserMessage = [...messages].reverse().find((m) => m.role === "user");
  const userText = latestUserMessage?.content ?? "";

  const fallbackPaper = rankPaperFromText(userText);
  const fallbackReply = `A strong starting point is \"${fallbackPaper.title}\" in ${fallbackPaper.field}. It aligns with your interests and gives a focused topic to explore next.`;

  const apiKey = await getApiKey();
  if (!apiKey) {
    return NextResponse.json({ reply: fallbackReply, paper: fallbackPaper });
  }

  try {
    const aiResponse = await fetch("https://api.openai.com/v1/chat/completions", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${apiKey}`,
      },
      body: JSON.stringify({
        model: "gpt-4o-mini",
        response_format: { type: "json_object" },
        messages: [
          {
            role: "system",
            content:
              "You are a research topic assistant. Use the user's messages to suggest one best-fit paper from the given bank. Return JSON with keys: reply (string), paperId (number).",
          },
          {
            role: "system",
            content: `Paper bank: ${JSON.stringify(
              paperBank.map((paper) => ({
                id: paper.id,
                title: paper.title,
                field: paper.field,
                authors: paper.authors,
                year: paper.year,
                venue: paper.venue,
                abstract: paper.abstract,
              })),
            )}`,
          },
          ...messages.map((message) => ({
            role: message.role,
            content: message.content,
          })),
        ],
      }),
    });

    if (!aiResponse.ok) {
      return NextResponse.json({ reply: fallbackReply, paper: fallbackPaper });
    }

    const payload = (await aiResponse.json()) as {
      choices?: Array<{ message?: { content?: string } }>;
    };
    const content = payload.choices?.[0]?.message?.content;

    if (!content) {
      return NextResponse.json({ reply: fallbackReply, paper: fallbackPaper });
    }

    const parsed = JSON.parse(content) as { reply?: string; paperId?: number };
    const selectedPaper =
      paperBank.find((paper) => paper.id === parsed.paperId) ?? fallbackPaper;

    return NextResponse.json({
      reply: parsed.reply ?? fallbackReply,
      paper: selectedPaper,
    });
  } catch {
    return NextResponse.json({ reply: fallbackReply, paper: fallbackPaper });
  }
}