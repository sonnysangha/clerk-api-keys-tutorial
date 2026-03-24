# How to Add API Keys to Any App with Clerk

> ## 🚀 Get Started with Clerk
>
> **[Sign up for Clerk here →](https://go.clerk.com/sonny)**
>
> Use the link above to create your free Clerk account and follow along.

---

This repo shows you how to add **full API key management with custom scopes** to any Next.js app using Clerk. Your users can generate their own keys, choose what permissions each key has, and use them to access your API programmatically.

The example app is an AI SaaS dashboard, but the patterns work for **any app** — B2B, B2C, developer platforms, internal tools, whatever.

## What You'll Learn

- ✅ Enable Clerk's API Keys feature
- ✅ Accept API keys in your middleware and routes
- ✅ Define and enforce custom scopes (permissions)
- ✅ Build a custom UI for scoped key creation
- ✅ Use Clerk's pre-built `<APIKeys />` component
- ✅ Test keys with curl and a visual Token Tester

---

## Quick Start

### 1. Clone & Install

```bash
git clone https://github.com/sonnysangha/ai-saas-platform.git
cd ai-saas-platform
pnpm install
```

### 2. Set Up Clerk

1. **[Create a Clerk account →](https://go.clerk.com/sonny)**
2. Create a new application in the Clerk Dashboard
3. Grab your **Publishable Key** and **Secret Key**
4. Enable **API Keys**: Dashboard → Configure → Developer → API Keys

### 3. Environment Variables

```bash
cp .env.local.example .env.local
```

```env
NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY=pk_test_xxx
CLERK_SECRET_KEY=sk_test_xxx
OPENAI_API_KEY=sk-xxx  # optional, for AI chat demo
```

### 4. Run

```bash
pnpm dev
```

Open [http://localhost:3000](http://localhost:3000)

---

## The 3 Steps to Add API Keys

### Step 1: Accept API Keys in Your Middleware

Tell Clerk which routes should accept API keys:

```ts
// proxy.ts
const isProtectedRoute = createRouteMatcher(["/dashboard(.*)"]);
const isApiKeyAccessible = createRouteMatcher(["/api/ai(.*)"]);

export default clerkMiddleware(async (auth, req) => {
  if (isProtectedRoute(req)) await auth.protect();
  if (isApiKeyAccessible(req)) await auth.protect({ token: "api_key" });
});
```

Dashboard routes stay session-only (browser users). API routes accept API keys.

### Step 2: Verify API Keys in Your Routes

In each route handler, tell `auth()` to accept API keys and check scopes:

```ts
import { SCOPES } from "@/lib/scopes";

const { isAuthenticated, subject, scopes } = await auth({
  acceptsToken: "api_key",
});

if (!isAuthenticated) {
  return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
}

if (!scopes?.includes(SCOPES.AI_GENERATE)) {
  return NextResponse.json(
    { error: `Insufficient permissions. Required scope: ${SCOPES.AI_GENERATE}` },
    { status: 403 }
  );
}
```

### Step 3: Let Users Create Scoped Keys

Use Clerk's Backend SDK to create keys with scopes:

```ts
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

  return { secret: apiKey.secret, id: apiKey.id };
  // ⚠️ secret is shown ONE TIME only — store it immediately
}
```

That's it. Three steps. Your users can now generate scoped API keys and hit your API programmatically.

---

## Defining Scopes

Scopes are **your strings**. You invent them. Clerk stores and delivers them — you enforce them.

This repo defines scopes in a single file (`lib/scopes.ts`):

```ts
export const SCOPES = {
  AI_GENERATE: "ai:generate",
  AI_READ: "ai:read",
  AI_DELETE: "ai:delete",
} as const;
```

The `resource:action` naming convention (like `ai:generate`) is borrowed from OAuth/RBAC, but you could call them anything. Clerk doesn't care.

| Scope | What It Allows | Endpoints |
|-------|---------------|-----------|
| `ai:generate` | Trigger AI generations | `POST /api/ai/generate` |
| `ai:read` | Read history & usage stats | `GET /api/ai/history`, `GET /api/ai/usage` |
| `ai:delete` | Delete generation entries | `DELETE /api/ai/history/:id` |
| _(none)_ | Verify key is valid | `GET /api/ai/me` |

**Developer** defines what scopes exist. **User** picks which scopes to attach when creating a key. **Your API** enforces them.

---

## Two Ways to Manage Keys

### Option A: Clerk's Pre-Built Component

Zero code. Drop in the `<APIKeys />` component and your users can create, view, and revoke keys instantly. No scope selection — every key gets full access.

```tsx
import { APIKeys } from "@clerk/nextjs";

export default function Page() {
  return <APIKeys />;
}
```

### Option B: Custom UI with Scopes

Build your own form with scope checkboxes. Users pick a name and choose which permissions their key has. Uses the Backend SDK server action from Step 3.

See `/dashboard/api-keys` in this repo for the full implementation.

---

## Testing Your Keys

### Token Tester (Visual)

Navigate to `/dashboard/token-tester`, paste an API key, and hit **Test All**:

- 🟢 **Green** — 200 OK (scope allowed)
- 🟡 **Amber** — 403 Forbidden (missing scope)
- 🔴 **Red** — 401 Unauthorized (invalid key)

### curl

```bash
# Verify key works (no scope needed)
curl http://localhost:3000/api/ai/me \
  -H "Authorization: Bearer YOUR_API_KEY"

# Generate (needs ai:generate)
curl -X POST http://localhost:3000/api/ai/generate \
  -H "Authorization: Bearer YOUR_API_KEY" \
  -H "Content-Type: application/json" \
  -d '{"prompt": "Hello world"}'

# Read history (needs ai:read)
curl http://localhost:3000/api/ai/history \
  -H "Authorization: Bearer YOUR_API_KEY"

# Usage stats (needs ai:read)
curl http://localhost:3000/api/ai/usage \
  -H "Authorization: Bearer YOUR_API_KEY"

# Delete entry (needs ai:delete)
curl -X DELETE http://localhost:3000/api/ai/history/gen_9f3d1b \
  -H "Authorization: Bearer YOUR_API_KEY"
```

---

## Key Concepts

**Session Token vs API Key** — Browser users get session tokens (cookies, automatic). Scripts and integrations use API keys (`Authorization: Bearer ak_xxx`). Your app can support both.

**Opaque Tokens** — Clerk API keys are opaque tokens, not JWTs. This means revocation is **instant** — no cache delay, no waiting for expiration.

**One-Time Secret** — When a key is created, the secret is shown once. If the user loses it, they create a new key. Just like GitHub tokens or Stripe keys.

**Scopes Are Just Strings** — There's no "scope registry" in Clerk. No dashboard config. You define them in code, pass them when creating keys, and check them in your routes.

---

## Important Notes

- **API Keys is in early access** — free during beta, may change before GA
- **`acceptsToken`** goes in the route handler (`auth()`), **`token`** goes in the middleware (`auth.protect()`)
- **All routes should use `export const dynamic = "force-dynamic"`** to prevent caching

---

## Clerk Docs

- [API Keys Guide](https://clerk.com/docs/guides/development/machine-auth/api-keys)
- [Verifying API Keys](https://clerk.com/docs/guides/development/verifying-api-keys)
- [Backend SDK — Create Key](https://clerk.com/docs/reference/backend/api-keys/create)
- [Backend SDK — List Keys](https://clerk.com/docs/reference/backend/api-keys/list)
- [`<APIKeys />` Component](https://clerk.com/docs/nextjs/reference/components/api-keys)
- [Clerk Middleware](https://clerk.com/docs/reference/nextjs/clerk-middleware)

---

**[Get started with Clerk →](https://go.clerk.com/sonny)**
