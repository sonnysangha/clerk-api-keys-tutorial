import { auth } from "@clerk/nextjs/server";
import OpenAI from "openai";
import { NextResponse } from "next/server";

// Scope: ai:generate
export async function POST(request: Request) {
  const { isAuthenticated, subject, scopes } = await auth({
    acceptsToken: "api_key",
  });

  if (!isAuthenticated) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  if (!scopes?.includes("ai:generate")) {
    return NextResponse.json(
      { error: "Insufficient permissions. Required scope: ai:generate" },
      { status: 403 }
    );
  }

  const { prompt } = await request.json();

  const client = new OpenAI();
  const completion = await client.chat.completions.create({
    model: "gpt-4.1-mini",
    messages: [
      { role: "system", content: "You are a helpful AI assistant." },
      { role: "user", content: prompt },
    ],
  });

  return NextResponse.json({
    result: completion.choices[0].message.content,
    user: subject,
  });
}
