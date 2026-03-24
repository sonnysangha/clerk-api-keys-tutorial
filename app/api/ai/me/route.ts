export const dynamic = "force-dynamic";

import { auth } from "@clerk/nextjs/server";
import { NextResponse } from "next/server";

// No scope required — any valid API key works
export async function GET() {
  const { isAuthenticated, subject } = await auth({
    acceptsToken: "api_key",
  });

  if (!isAuthenticated) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  return NextResponse.json({
    user: subject,
    message: "Your API key is valid!",
    timestamp: new Date().toISOString(),
  });
}
