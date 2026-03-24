export const dynamic = "force-dynamic";

import { auth } from "@clerk/nextjs/server";
import { NextResponse } from "next/server";
import { SCOPES } from "@/lib/scopes";

// Scope: ai:read
export async function GET() {
  const { isAuthenticated, subject, scopes } = await auth({
    acceptsToken: "api_key",
  });

  if (!isAuthenticated) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  if (!scopes?.includes(SCOPES.AI_READ)) {
    return NextResponse.json(
      { error: `Insufficient permissions. Required scope: ${SCOPES.AI_READ}` },
      { status: 403 }
    );
  }

  return NextResponse.json({
    totalGenerations: 142,
    tokensUsed: 58320,
    plan: "pro",
    period: "2026-03",
    user: subject,
  });
}
