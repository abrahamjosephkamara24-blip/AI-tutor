import { openai } from "@ai-sdk/openai";
import { generateText } from "ai";
import { NextRequest, NextResponse } from "next/server";
import type { QuizQuestion } from "@/types";

export const runtime = "edge";

const QUIZ_SYSTEM_PROMPT = `You are an expert quiz generator. Generate multiple-choice questions to test understanding of a given topic.

For each question:
- Make it test conceptual understanding, not memorization
- Provide exactly 4 options (A, B, C, D)
- Include a brief explanation for the correct answer

Respond ONLY with a valid JSON array of questions, no other text. Format:
[
  {
    "question": "...",
    "options": ["option A", "option B", "option C", "option D"],
    "correctIndex": 0,
    "explanation": "...",
    "topic": "..."
  }
]`;

export async function POST(req: NextRequest) {
  const { topics, count = 3 } = await req.json() as {
    topics: string[];
    count?: number;
  };

  if (!topics || topics.length === 0) {
    return NextResponse.json(
      { error: "No topics provided" },
      { status: 400 }
    );
  }

  const topicList = topics.slice(0, 5).join(", ");
  const prompt = `Generate ${count} multiple-choice questions covering these topics: ${topicList}.
Focus more on the topics that appear first in the list (they are the student's weakest areas).`;

  try {
    const { text } = await generateText({
      model: openai("gpt-4o-mini"),
      system: QUIZ_SYSTEM_PROMPT,
      prompt,
    });

    // Extract JSON from the response
    const jsonMatch = text.match(/\[[\s\S]*\]/);
    if (!jsonMatch) {
      throw new Error("No JSON array found in response");
    }

    const questions: QuizQuestion[] = JSON.parse(jsonMatch[0]).map(
      (q: Omit<QuizQuestion, "id">, i: number) => ({
        ...q,
        id: `q-${Date.now()}-${i}`,
      })
    );

    return NextResponse.json({ questions });
  } catch (err) {
    console.error("Quiz generation error:", err);
    return NextResponse.json(
      { error: "Failed to generate quiz" },
      { status: 500 }
    );
  }
}
