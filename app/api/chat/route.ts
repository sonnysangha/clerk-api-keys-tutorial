export const dynamic = "force-dynamic";

import { auth } from "@clerk/nextjs/server";
import OpenAI from "openai";
import { NextResponse } from "next/server";

// Session-only route for dashboard chat UI
export async function POST(request: Request) {
  const { userId } = await auth();

  if (!userId) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { prompt } = await request.json();

  const client = new OpenAI();
  const completion = await client.chat.completions.create({
    model: "gpt-4.1-mini",
    messages: [
      { role: "system", content: "You are a helpful AI assistant inside a SaaS dashboard." },
      { role: "user", content: prompt },
    ],
  });

  return NextResponse.json({
    result: completion.choices[0].message.content,
  });
}
