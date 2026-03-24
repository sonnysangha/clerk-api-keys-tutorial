import { auth } from "@clerk/nextjs/server";
import { redirect } from "next/navigation";
import { SignInButton } from "@clerk/nextjs";

export default async function HomePage() {
  const { userId } = await auth();

  if (userId) {
    redirect("/dashboard");
  }

  return (
    <main className="flex min-h-screen items-center justify-center px-6">
      <div className="w-full max-w-xl rounded-2xl border border-slate-800 bg-slate-900/80 p-10 shadow-2xl backdrop-blur">
        <p className="text-sm font-medium text-indigo-400">AI SaaS Platform</p>
        <h1 className="mt-3 text-4xl font-semibold tracking-tight text-slate-100">
          AI-Powered SaaS with API Key Management
        </h1>
        <p className="mt-4 text-slate-400">
          A full-stack AI SaaS dashboard with scoped API keys, powered by Clerk.
          Generate keys, set permissions, and access AI endpoints programmatically.
        </p>
        <div className="mt-8">
          <SignInButton mode="modal">
            <button className="rounded-lg bg-indigo-500 px-5 py-2.5 text-sm font-medium text-white transition hover:bg-indigo-400">
              Get Started
            </button>
          </SignInButton>
        </div>
      </div>
    </main>
  );
}
