import { UserButton } from "@clerk/nextjs";

export function DashboardTopbar() {
  return (
    <header className="sticky top-0 z-20 flex h-16 items-center justify-between border-b border-slate-800 bg-slate-950/80 px-6 backdrop-blur">
      <div>
        <p className="text-sm text-slate-400">Welcome back</p>
        <h1 className="text-base font-semibold text-slate-100">AI SaaS Dashboard</h1>
      </div>
      <UserButton
        appearance={{
          elements: {
            avatarBox: "h-9 w-9",
          },
        }}
      />
    </header>
  );
}
