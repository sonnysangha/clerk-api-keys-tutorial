export default function DashboardHomePage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-100">Dashboard</h1>
        <p className="mt-1 text-sm text-slate-500">
          Your AI SaaS platform at a glance.
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {[
          { label: "Total Generations", value: "142", change: "+12 today", icon: "⚡" },
          { label: "Tokens Used", value: "58,320", change: "This month", icon: "📊" },
          { label: "Active API Keys", value: "3", change: "2 scoped", icon: "🔑" },
          { label: "Plan", value: "Pro", change: "Unlimited access", icon: "💎" },
        ].map((card) => (
          <div
            key={card.label}
            className="rounded-xl border border-slate-800 bg-slate-900/50 p-5 transition hover:border-slate-700 hover:bg-slate-900/80"
          >
            <div className="flex items-center justify-between">
              <p className="text-xs font-medium uppercase tracking-wider text-slate-500">
                {card.label}
              </p>
              <span className="text-lg">{card.icon}</span>
            </div>
            <p className="mt-3 text-3xl font-bold text-slate-100">{card.value}</p>
            <p className="mt-1 text-xs text-slate-500">{card.change}</p>
          </div>
        ))}
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        <div className="rounded-xl border border-slate-800 bg-slate-900/50 p-6">
          <h3 className="text-sm font-semibold text-slate-300">Quick Start</h3>
          <div className="mt-4 space-y-3">
            {[
              { step: "1", text: "Create an API key with scopes", link: "/dashboard/api-keys" },
              { step: "2", text: "Test your key against endpoints", link: "/dashboard/token-tester" },
              { step: "3", text: "Use the key in your scripts", link: "#" },
            ].map((item) => (
              <a
                key={item.step}
                href={item.link}
                className="flex items-center gap-3 rounded-lg border border-slate-800 bg-slate-950/50 px-4 py-3 transition hover:border-slate-700 hover:bg-slate-900"
              >
                <span className="flex h-7 w-7 items-center justify-center rounded-full bg-indigo-500/20 text-xs font-bold text-indigo-400">
                  {item.step}
                </span>
                <span className="text-sm text-slate-300">{item.text}</span>
              </a>
            ))}
          </div>
        </div>

        <div className="rounded-xl border border-slate-800 bg-slate-900/50 p-6">
          <h3 className="text-sm font-semibold text-slate-300">API Endpoints</h3>
          <div className="mt-4 space-y-2">
            {[
              { method: "POST", path: "/api/ai/generate", scope: "ai:generate" },
              { method: "GET", path: "/api/ai/history", scope: "ai:read" },
              { method: "GET", path: "/api/ai/usage", scope: "ai:read" },
              { method: "DELETE", path: "/api/ai/history/:id", scope: "ai:delete" },
              { method: "GET", path: "/api/ai/me", scope: "none" },
            ].map((ep) => (
              <div
                key={ep.path}
                className="flex items-center justify-between rounded-lg bg-slate-950/50 px-4 py-2.5"
              >
                <div className="flex items-center gap-3">
                  <span className={`rounded px-1.5 py-0.5 font-mono text-xs font-bold ${
                    ep.method === "POST" ? "bg-blue-500/20 text-blue-400" :
                    ep.method === "DELETE" ? "bg-red-500/20 text-red-400" :
                    "bg-green-500/20 text-green-400"
                  }`}>
                    {ep.method}
                  </span>
                  <span className="font-mono text-xs text-slate-400">{ep.path}</span>
                </div>
                <span className="rounded-full bg-indigo-500/15 px-2 py-0.5 text-xs text-indigo-400">
                  {ep.scope}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
