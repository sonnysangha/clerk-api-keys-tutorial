"use client";

import { UserProfile } from "@clerk/nextjs";

export default function SettingsPage() {
  return (
    <section className="rounded-2xl border border-slate-800 bg-slate-900/70 p-6">
      <h2 className="mb-6 text-2xl font-semibold tracking-tight text-slate-100">Settings</h2>
      <UserProfile
      routing="hash"
        appearance={{
          elements: {
            rootBox: "w-full",
            card: "shadow-none border border-slate-800 bg-slate-950",
          },
        }}
      />
    </section>
  );
}
