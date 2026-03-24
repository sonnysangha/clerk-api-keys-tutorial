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
    history: [
      {
        id: "gen_9f3d1b",
        prompt: "Write product launch copy for a new AI coding assistant.",
        result: "Introducing ForgeFlow: an AI coding assistant that ships clean, production-ready code 3x faster.",
        createdAt: "2026-03-23T18:42:11.000Z",
      },
      {
        id: "gen_31ac74",
        prompt: "Summarize this meeting transcript into 5 action items.",
        result: "1) Finalize onboarding flow 2) Add audit logs 3) Ship v2 docs 4) Prepare launch email 5) Record demo.",
        createdAt: "2026-03-23T15:10:03.000Z",
      },
      {
        id: "gen_ba1e27",
        prompt: "Generate SEO meta description for an AI SaaS dashboard.",
        result: "Manage prompts, usage, and secure API access in one modern AI SaaS dashboard built for teams.",
        createdAt: "2026-03-22T11:27:39.000Z",
      },
      {
        id: "gen_7cc921",
        prompt: "Create a concise changelog entry for API key scopes.",
        result: "Added scoped API keys with endpoint-level permissions for read, generate, and delete operations.",
        createdAt: "2026-03-21T09:53:17.000Z",
      },
      {
        id: "gen_d448ef",
        prompt: "Draft an onboarding tooltip for first-time users.",
        result: "Start by sending a prompt in AI Chat, then review results and usage metrics in your dashboard.",
        createdAt: "2026-03-20T20:14:52.000Z",
      },
    ],
    user: subject,
  });
}
