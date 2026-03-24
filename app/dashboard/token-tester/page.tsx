"use client";

import { useState } from "react";

const ENDPOINTS = [
  {
    id: "me",
    label: "Verify Key",
    scope: "none",
    method: "GET" as const,
    url: "/api/ai/me",
    body: null,
  },
  {
    id: "generate",
    label: "Generate AI Response",
    scope: "ai:generate",
    method: "POST" as const,
    url: "/api/ai/generate",
    body: JSON.stringify({ prompt: "Explain quantum computing in one sentence" }, null, 2),
  },
  {
    id: "history",
    label: "Read History",
    scope: "ai:read",
    method: "GET" as const,
    url: "/api/ai/history",
    body: null,
  },
  {
    id: "usage",
    label: "Usage Stats",
    scope: "ai:read",
    method: "GET" as const,
    url: "/api/ai/usage",
    body: null,
  },
  {
    id: "delete",
    label: "Delete Generation",
    scope: "ai:delete",
    method: "DELETE" as const,
    url: "/api/ai/history/gen_9f3d1b",
    body: null,
  },
] as const;

type ResponseEntry = {
  endpointId: string;
  status: number;
  statusText: string;
  body: string;
  timestamp: string;
  duration: number;
};

export default function TokenTesterPage() {
  const [token, setToken] = useState("");
  const [responses, setResponses] = useState<ResponseEntry[]>([]);
  const [endpointResults, setEndpointResults] = useState<Record<string, number>>({});
  const [loading, setLoading] = useState<string | null>(null);

  async function testEndpoint(endpoint: (typeof ENDPOINTS)[number]) {
    if (!token.trim()) return;
    setLoading(endpoint.id);

    const start = performance.now();

    try {
      const headers: Record<string, string> = {
        Authorization: `Bearer ${token.trim()}`,
      };
      if (endpoint.body) {
        headers["Content-Type"] = "application/json";
      }

      const res = await fetch(`${endpoint.url}?t=${Date.now()}`, {
        method: endpoint.method,
        headers,
        body: endpoint.body,
        cache: "no-store",
      });

      const duration = Math.round(performance.now() - start);
      const body = await res.text();

      let formattedBody: string;
      try {
        formattedBody = JSON.stringify(JSON.parse(body), null, 2);
      } catch {
        formattedBody = body;
      }

      setEndpointResults((prev) => ({ ...prev, [endpoint.id]: res.status }));
      setResponses((prev) => [
        {
          endpointId: endpoint.id,
          status: res.status,
          statusText: res.statusText,
          body: formattedBody,
          timestamp: new Date().toLocaleTimeString(),
          duration,
        },
        ...prev,
      ]);
    } catch (err) {
      const duration = Math.round(performance.now() - start);
      setEndpointResults((prev) => ({ ...prev, [endpoint.id]: 0 }));
      setResponses((prev) => [
        {
          endpointId: endpoint.id,
          status: 0,
          statusText: "Network Error",
          body: String(err),
          timestamp: new Date().toLocaleTimeString(),
          duration,
        },
        ...prev,
      ]);
    } finally {
      setLoading(null);
    }
  }

  async function testAll() {
    setResponses([]);
    setEndpointResults({});
    for (const endpoint of ENDPOINTS) {
      await testEndpoint(endpoint);
    }
  }

  function getCardStyle(endpointId: string) {
    const status = endpointResults[endpointId];
    if (status === undefined)
      return "border-slate-700 bg-slate-900 hover:border-slate-500 hover:bg-slate-800/80 hover:shadow-lg hover:shadow-slate-900/50";
    if (status >= 200 && status < 300)
      return "border-green-500/50 bg-green-500/10 hover:bg-green-500/20 hover:border-green-400/60 hover:shadow-lg hover:shadow-green-500/10";
    if (status === 403)
      return "border-amber-500/50 bg-amber-500/10 hover:bg-amber-500/20 hover:border-amber-400/60 hover:shadow-lg hover:shadow-amber-500/10";
    return "border-red-500/50 bg-red-500/10 hover:bg-red-500/20 hover:border-red-400/60 hover:shadow-lg hover:shadow-red-500/10";
  }

  function getStatusBadge(endpointId: string) {
    const status = endpointResults[endpointId];
    if (status === undefined) return null;
    if (status >= 200 && status < 300)
      return <span className="rounded-full bg-green-500/20 px-2.5 py-0.5 text-xs font-bold text-green-400">✅ {status} OK</span>;
    if (status === 403)
      return <span className="rounded-full bg-amber-500/20 px-2.5 py-0.5 text-xs font-bold text-amber-400">🚫 403 Forbidden</span>;
    if (status === 401)
      return <span className="rounded-full bg-red-500/20 px-2.5 py-0.5 text-xs font-bold text-red-400">❌ 401 Unauthorized</span>;
    return <span className="rounded-full bg-red-500/20 px-2.5 py-0.5 text-xs font-bold text-red-400">⚠️ {status} Error</span>;
  }

  function getResponseColor(status: number) {
    if (status >= 200 && status < 300) return "border-green-500/30 bg-green-500/5";
    if (status === 403) return "border-amber-500/30 bg-amber-500/5";
    return "border-red-500/30 bg-red-500/5";
  }

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-bold text-slate-100">🧪 Token Tester</h1>
        <p className="mt-1 text-sm text-slate-500">
          Paste an API key and test it against each endpoint.
        </p>
      </div>

      {/* Token Input */}
      <div className="rounded-xl border border-slate-800 bg-slate-900/50 p-6">
        <label className="text-xs font-medium uppercase tracking-wider text-slate-500">API Key</label>
        <input
          type="text"
          value={token}
          onChange={(e) => setToken(e.target.value)}
          placeholder="ak_xxxxxxxxxxxxxxxxxxxxx"
          className="mt-1.5 h-10 w-full rounded-lg border border-slate-800 bg-slate-950 px-4 font-mono text-sm text-slate-100 outline-none transition focus:border-indigo-500"
        />
      </div>

      {/* Endpoint Buttons */}
      <div className="rounded-xl border border-slate-800 bg-slate-900/50 p-6">
        <div className="flex items-center justify-between">
          <h2 className="text-sm font-semibold text-slate-300">Endpoints</h2>
          <div className="flex items-center gap-3">
            {Object.keys(endpointResults).length > 0 && (
              <button
                onClick={() => {
                  setResponses([]);
                  setEndpointResults({});
                }}
                className="text-xs text-slate-500 transition hover:text-slate-300"
              >
                Reset
              </button>
            )}
            <button
              onClick={testAll}
              disabled={!token.trim() || loading !== null}
              className="rounded-lg bg-indigo-500 px-4 py-2 text-sm font-medium text-white transition hover:bg-indigo-400 disabled:cursor-not-allowed disabled:opacity-50"
            >
              {loading ? "Testing..." : "Test All"}
            </button>
          </div>
        </div>

        <div className="mt-4 grid gap-3 sm:grid-cols-2">
          {ENDPOINTS.map((endpoint) => (
            <button
              key={endpoint.id}
              onClick={() => testEndpoint(endpoint)}
              disabled={!token.trim() || loading !== null}
              className={`flex flex-col items-start rounded-xl border p-4 text-left transition-all duration-200 hover:scale-[1.01] ${getCardStyle(endpoint.id)} disabled:cursor-not-allowed disabled:opacity-50`}
            >
              <div className="flex w-full items-center justify-between">
                <span className="text-sm font-medium text-slate-100">{endpoint.label}</span>
                {getStatusBadge(endpoint.id) || (
                  <span className="rounded bg-slate-800 px-2 py-0.5 font-mono text-xs text-slate-400">
                    {endpoint.method}
                  </span>
                )}
              </div>
              <span className="mt-1 font-mono text-xs text-slate-500">{endpoint.url}</span>
              <span className="mt-2 rounded-full bg-indigo-500/20 px-2.5 py-0.5 text-xs font-medium text-indigo-300">
                scope required: {endpoint.scope}
              </span>
              {loading === endpoint.id && (
                <span className="mt-2 text-xs text-slate-400 animate-pulse">Testing...</span>
              )}
            </button>
          ))}
        </div>
      </div>

      {/* Response Log */}
      {responses.length > 0 && (
        <div className="rounded-xl border border-slate-800 bg-slate-900/50 p-6">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-semibold text-slate-300">Response Log</h2>
            <button
              onClick={() => {
                setResponses([]);
                setEndpointResults({});
              }}
              className="text-xs text-slate-500 transition hover:text-slate-300"
            >
              Clear
            </button>
          </div>

          <div className="mt-4 space-y-3">
            {responses.map((entry, i) => {
              const endpoint = ENDPOINTS.find((e) => e.id === entry.endpointId);
              return (
                <div
                  key={`${entry.endpointId}-${entry.timestamp}-${i}`}
                  className={`rounded-xl border p-4 transition-all duration-200 hover:scale-[1.005] ${getResponseColor(entry.status)}`}
                >
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <span className="rounded bg-slate-800/50 px-2 py-0.5 font-mono text-xs text-slate-400">
                        {endpoint?.method}
                      </span>
                      <span className="font-mono text-sm text-slate-300">{endpoint?.url}</span>
                    </div>
                    <div className="flex items-center gap-3">
                      {entry.status >= 200 && entry.status < 300 && (
                        <span className="text-xs font-bold text-green-400">✅ {entry.status} OK</span>
                      )}
                      {entry.status === 403 && (
                        <span className="text-xs font-bold text-amber-400">🚫 403 Forbidden</span>
                      )}
                      {entry.status === 401 && (
                        <span className="text-xs font-bold text-red-400">❌ 401 Unauthorized</span>
                      )}
                      {entry.status > 0 && entry.status !== 200 && entry.status !== 403 && entry.status !== 401 && (
                        <span className="text-xs font-bold text-red-400">⚠️ {entry.status}</span>
                      )}
                      <span className="text-xs text-slate-500">{entry.duration}ms</span>
                    </div>
                  </div>
                  <pre className="mt-3 max-h-48 overflow-auto rounded-lg bg-slate-950/80 p-4 font-mono text-xs leading-relaxed text-slate-300 whitespace-pre-wrap break-all">
                    {entry.body}
                  </pre>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
