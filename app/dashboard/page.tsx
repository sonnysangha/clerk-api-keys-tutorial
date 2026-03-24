export default function DashboardHomePage() {
  return (
    <div className="space-y-6">
      <section className="rounded-2xl border border-slate-800 bg-slate-900/70 p-6 shadow-lg">
        <p className="text-sm font-medium text-indigo-400">Overview</p>
        <h2 className="mt-2 text-2xl font-semibold tracking-tight text-slate-100">
          Your AI workspace is live
        </h2>
        <p className="mt-3 max-w-2xl text-sm text-slate-400">
          This starter dashboard is intentionally production-style so you can jump straight
          into implementing API key flows during the demo.
        </p>
      </section>

      <section className="grid gap-4 md:grid-cols-3">
        {[
          { label: "Conversations", value: "128" },
          { label: "Tokens Processed", value: "1.4M" },
          { label: "Active Users", value: "24" },
        ].map((card) => (
          <div
            key={card.label}
            className="rounded-xl border border-slate-800 bg-slate-900/60 p-5"
          >
            <p className="text-sm text-slate-400">{card.label}</p>
            <p className="mt-2 text-2xl font-semibold text-slate-100">{card.value}</p>
          </div>
        ))}
      </section>
    </div>
  );
}
