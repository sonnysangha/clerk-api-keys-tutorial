export const SCOPES = {
  AI_GENERATE: "ai:generate",
  AI_READ: "ai:read",
  AI_DELETE: "ai:delete",
} as const;

export const AVAILABLE_SCOPES = [
  { id: SCOPES.AI_GENERATE, label: "ai:generate", description: "Trigger AI generations" },
  { id: SCOPES.AI_READ, label: "ai:read", description: "Read generation history and usage stats" },
  { id: SCOPES.AI_DELETE, label: "ai:delete", description: "Delete generations from history" },
] as const;
