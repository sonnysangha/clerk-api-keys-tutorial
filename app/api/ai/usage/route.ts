import { auth } from "@clerk/nextjs/server";
import { NextResponse } from "next/server";

export const dynamic = "force-dynamic";

// Scope: ai:read
export async function GET() {
  const { userId } = await auth();

  if (!userId) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  return NextResponse.json({
    totalGenerations: 142,
    tokensUsed: 58320,
    plan: "pro",
    period: "2026-03",
    averageLatencyMs: 842,
  });
}
