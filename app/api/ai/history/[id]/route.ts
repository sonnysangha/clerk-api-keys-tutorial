import { auth } from "@clerk/nextjs/server";
import { NextResponse } from "next/server";

// Scope: ai:delete
export async function DELETE(
  _request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { isAuthenticated, subject, scopes } = await auth({
    acceptsToken: "api_key",
  });

  if (!isAuthenticated) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  if (!scopes?.includes("ai:delete")) {
    return NextResponse.json(
      { error: "Insufficient permissions. Required scope: ai:delete" },
      { status: 403 }
    );
  }

  const { id } = await params;

  return NextResponse.json({ deleted: true, id, user: subject });
}
