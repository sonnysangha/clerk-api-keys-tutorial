import Link from "next/link";
import { auth } from "@clerk/nextjs/server";
import { redirect } from "next/navigation";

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
          Ready for your API keys demo
        </h1>
        <p className="mt-4 text-slate-400">
          Sign in to access the dashboard, test the AI chat flow, and continue building
          the API key management experience live on camera.
        </p>
        <div className="mt-8 flex flex-wrap gap-3">
          <Link
            href="/sign-in"
            className="rounded-lg bg-indigo-500 px-5 py-2.5 text-sm font-medium text-white transition hover:bg-indigo-400"
          >
            Sign in
          </Link>
          <Link
            href="/sign-up"
            className="rounded-lg border border-slate-700 px-5 py-2.5 text-sm font-medium text-slate-200 transition hover:bg-slate-800"
          >
            Create account
          </Link>
        </div>
      </div>
    </main>
  );
}
