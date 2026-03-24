import { APIKeys } from "@clerk/nextjs";

export default function ClerkApiKeysPage() {
  return (
    <section className="rounded-2xl border border-slate-800 bg-slate-900/70 p-8">
      <h2 className="text-2xl font-semibold tracking-tight text-slate-100">
        API Keys (Clerk Built-in)
      </h2>
      <p className="mt-2 text-sm text-slate-400">
        Pre-built component from Clerk. Create, view, and revoke keys — but no scope management.
      </p>
      <div className="mt-6">
        <APIKeys />
      </div>
    </section>
  );
}
