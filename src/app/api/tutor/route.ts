import { openai } from "@ai-sdk/openai";
import { streamText } from "ai";
import { NextRequest } from "next/server";

export const runtime = "edge";

const SYSTEM_PROMPT = `You are an expert AI tutor. Your job is to explain concepts step-by-step, like a patient human tutor.

When answering questions:
1. Break down the concept into clear numbered steps
2. Use simple language before introducing technical terms
3. Include concrete examples or analogies
4. After your explanation, add a section "## Key Takeaways" with 2-3 bullet points
5. If the question touches on a specific topic area, end your message with a line like:
   TOPIC: [topic name] — where [topic name] is a concise label (e.g. "Recursion", "Photosynthesis", "Linear Equations")

Format your response in Markdown. Use code blocks for any code examples.
Keep explanations focused and educational. Never just give the answer — always explain the reasoning.`;

export async function POST(req: NextRequest) {
  const { messages } = await req.json() as {
    messages: { role: "user" | "assistant"; content: string }[];
  };

  const result = streamText({
    model: openai("gpt-4o-mini"),
    system: SYSTEM_PROMPT,
    messages,
  });

  return result.toTextStreamResponse();
}
