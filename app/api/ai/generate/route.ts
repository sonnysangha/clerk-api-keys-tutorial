import { auth } from "@clerk/nextjs/server";
import OpenAI from "openai";
import { NextResponse } from "next/server";

export const dynamic = "force-dynamic";

type GenerateRequestBody = {
  prompt: string;
};

function isGenerateRequestBody(value: unknown): value is GenerateRequestBody {
  if (typeof value !== "object" || value === null) {
    return false;
  }

  const maybePrompt = (value as { prompt?: unknown }).prompt;
  return typeof maybePrompt === "string";
}

// Scope: ai:generate
export async function POST(request: Request) {
  const { userId } = await auth();

  if (!userId) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const payload = (await request.json()) as unknown;

  if (!isGenerateRequestBody(payload)) {
    return NextResponse.json({ error: "Invalid request body" }, { status: 400 });
  }

  const prompt = payload.prompt.trim();

  if (!prompt) {
    return NextResponse.json({ error: "Prompt is required" }, { status: 400 });
  }

  const openAiApiKey = process.env.OPENAI_API_KEY;

  if (!openAiApiKey) {
    return NextResponse.json({
      result: `Mock response for: "${prompt}". Add OPENAI_API_KEY to enable live model output.`,
    });
  }

  try {
    const client = new OpenAI({ apiKey: openAiApiKey });

    const completion = await client.responses.create({
      model: "gpt-4.1-mini",
      input: [
        {
          role: "system",
          content: "You are an AI assistant inside a SaaS product chat interface.",
        },
        {
          role: "user",
          content: prompt,
        },
      ],
    });

    const result = completion.output_text.trim() || "No response generated.";

    return NextResponse.json({ result });
  } catch {
    return NextResponse.json(
      { error: "Failed to generate AI response" },
      { status: 500 },
    );
  }
}
