import { auth } from "@clerk/nextjs/server";
import { NextResponse } from "next/server";

export const dynamic = "force-dynamic";

// Scope: ai:delete
export async function DELETE(
  _request: Request,
  context: { params: Promise<{ id: string }> },
) {
  const { userId } = await auth();

  if (!userId) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { id } = await context.params;

  if (!id.trim()) {
    return NextResponse.json({ error: "History ID is required" }, { status: 400 });
  }

  return NextResponse.json({ deleted: true, id });
}
