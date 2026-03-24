"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

type NavigationItem = {
  href: string;
  label: string;
  icon: string;
  description: string;
};

const navigationItems: NavigationItem[] = [
  { href: "/dashboard", label: "Dashboard", icon: "📊", description: "Overview & stats" },
  { href: "/dashboard/chat", label: "AI Chat", icon: "💬", description: "Chat with AI" },
  { href: "/dashboard/api-keys", label: "API Keys", icon: "🔑", description: "Manage scoped keys" },
  { href: "/dashboard/api-keys-clerk", label: "API Keys (Clerk)", icon: "🔐", description: "Built-in component" },
  { href: "/dashboard/token-tester", label: "Token Tester", icon: "🧪", description: "Test key permissions" },
  { href: "/dashboard/settings", label: "Settings", icon: "⚙️", description: "Account settings" },
];

export function DashboardSidebar() {
  const pathname = usePathname();

  return (
    <aside className="hidden w-72 flex-col border-r border-slate-800 bg-slate-950 lg:flex">
      <div className="border-b border-slate-800 p-6">
        <div className="flex items-center gap-3">
          <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-indigo-500/20 text-lg">
            ⚡
          </div>
          <div>
            <h2 className="text-sm font-bold text-slate-100">AI SaaS Platform</h2>
            <p className="text-xs text-slate-500">Developer Console</p>
          </div>
        </div>
      </div>

      <nav className="flex-1 space-y-1 p-3">
        {navigationItems.map((item) => {
          const isActive =
            item.href === "/dashboard"
              ? pathname === item.href
              : pathname === item.href || pathname.startsWith(item.href + "/");

          return (
            <Link
              key={item.href}
              href={item.href}
              className={`group flex items-center gap-3 rounded-xl px-3 py-2.5 transition-all duration-150 ${
                isActive
                  ? "bg-indigo-500/15 text-indigo-300"
                  : "text-slate-400 hover:bg-slate-800/60 hover:text-slate-200"
              }`}
            >
              <span className="text-base">{item.icon}</span>
              <div className="min-w-0">
                <p className={`text-sm font-medium ${isActive ? "text-indigo-300" : "text-slate-300 group-hover:text-slate-100"}`}>
                  {item.label}
                </p>
                <p className={`text-xs truncate ${isActive ? "text-indigo-400/60" : "text-slate-600 group-hover:text-slate-500"}`}>
                  {item.description}
                </p>
              </div>
            </Link>
          );
        })}
      </nav>

      <div className="border-t border-slate-800 p-4">
        <p className="text-center text-xs text-slate-600">
          Built with Next.js + Clerk
        </p>
      </div>
    </aside>
  );
}
