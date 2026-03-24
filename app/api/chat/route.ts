import { auth } from "@clerk/nextjs/server";
import { NextResponse } from "next/server";

// Session-only route for dashboard chat UI
export async function POST(request: Request) {
  const { userId } = await auth();

  if (!userId) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { prompt } = await request.json();

  const responses: Record<string, string> = {
    default:
      "Quantum computing uses qubits that can exist in multiple states simultaneously, enabling parallel processing that classical computers can't match. This makes them ideal for complex optimization, cryptography, and molecular simulation tasks.",
  };

  // Simulate a slight delay for realism
  await new Promise((resolve) => setTimeout(resolve, 800));

  return NextResponse.json({
    result:
      responses[prompt.toLowerCase()] ||
      `Based on your query "${prompt}", here's what I found: This is a simulated AI response demonstrating how your SaaS processes user prompts through authenticated API endpoints. In production, this would connect to your AI model of choice.`,
  });
}
