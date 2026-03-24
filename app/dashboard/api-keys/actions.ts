"use server";

import { auth, clerkClient } from "@clerk/nextjs/server";

export async function createScopedAPIKey(name: string, scopes: string[]) {
  const { userId } = await auth();
  if (!userId) throw new Error("Unauthorized");

  const client = await clerkClient();
  const apiKey = await client.apiKeys.create({
    name,
    subject: userId,
    scopes,
  });

  return { secret: apiKey.secret, id: apiKey.id, name: apiKey.name };
}

export async function listAPIKeys() {
  const { userId } = await auth();
  if (!userId) throw new Error("Unauthorized");

  const client = await clerkClient();
  const response = await client.apiKeys.list({ subject: userId });
  return response.data.map((key) => ({
    id: key.id,
    name: key.name,
    scopes: key.scopes,
    createdAt: key.createdAt,
    revoked: key.revoked,
    expired: key.expired,
  }));
}

export async function revokeAPIKey(apiKeyId: string) {
  const { userId } = await auth();
  if (!userId) throw new Error("Unauthorized");

  const client = await clerkClient();
  await client.apiKeys.revoke({ apiKeyId });
}
