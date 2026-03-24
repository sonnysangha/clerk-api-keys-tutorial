"use client";

import { useState, useEffect } from "react";
import { createScopedAPIKey, listAPIKeys, revokeAPIKey } from "./actions";
import { AVAILABLE_SCOPES } from "@/lib/scopes";

type APIKeyEntry = {
  id: string;
  name: string;
  scopes: string[];
  createdAt: number;
  revoked: boolean;
  expired: boolean;
};

export default function ApiKeysPage() {
  const [name, setName] = useState("");
  const [selectedScopes, setSelectedScopes] = useState<string[]>([]);
  const [isCreating, setIsCreating] = useState(false);
  const [newSecret, setNewSecret] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);
  const [keys, setKeys] = useState<APIKeyEntry[]>([]);
  const [revokingId, setRevokingId] = useState<string | null>(null);

  useEffect(() => {
    loadKeys();
  }, []);

  async function loadKeys() {
    const data = await listAPIKeys();
    setKeys(data);
  }

  function toggleScope(scope: string) {
    setSelectedScopes((prev) =>
      prev.includes(scope) ? prev.filter((s) => s !== scope) : [...prev, scope]
    );
  }

  async function handleCreate() {
    if (!name.trim() || selectedScopes.length === 0) return;
    setIsCreating(true);
    try {
      const result = await createScopedAPIKey(name.trim(), selectedScopes);
      setNewSecret(result.secret ?? null);
      setName("");
      setSelectedScopes([]);
      await loadKeys();
    } catch (err) {
      console.error("Failed to create API key:", err);
    } finally {
      setIsCreating(false);
    }
  }

  async function handleRevoke(id: string) {
    setRevokingId(id);
    try {
      await revokeAPIKey(id);
      await loadKeys();
    } catch (err) {
      console.error("Failed to revoke API key:", err);
    } finally {
      setRevokingId(null);
    }
  }

  async function copySecret() {
    if (!newSecret) return;
    await navigator.clipboard.writeText(newSecret);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  }

  const activeKeys = keys.filter((k) => !k.revoked && !k.expired);
  const inactiveKeys = keys.filter((k) => k.revoked || k.expired);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-100">API Keys</h1>
        <p className="mt-1 text-sm text-slate-500">
          Create scoped API keys for programmatic access to your AI endpoints.
        </p>
      </div>

      {/* Secret Display */}
      {newSecret && (
        <div className="rounded-xl border border-amber-500/40 bg-amber-500/10 p-5">
          <div className="flex items-center gap-2">
            <span className="text-lg">🔑</span>
            <h3 className="font-semibold text-amber-200">API Key Created</h3>
          </div>
          <p className="mt-1 text-xs text-amber-300/70">
            Copy this now — it will never be shown again.
          </p>
          <div className="mt-3 flex items-center gap-2">
            <code className="flex-1 rounded-lg bg-slate-950 px-4 py-3 font-mono text-sm text-slate-100 select-all break-all">
              {newSecret}
            </code>
            <button
              onClick={copySecret}
              className="shrink-0 rounded-lg border border-amber-500/40 px-4 py-3 text-sm font-medium text-amber-200 transition hover:bg-amber-500/20"
            >
              {copied ? "✓ Copied" : "Copy"}
            </button>
          </div>
          <button
            onClick={() => setNewSecret(null)}
            className="mt-2 text-xs text-slate-500 hover:text-slate-400"
          >
            I&apos;ve saved it — dismiss
          </button>
        </div>
      )}

      {/* Create Key */}
      <div className="rounded-xl border border-slate-800 bg-slate-900/50 p-6">
        <h2 className="text-sm font-semibold text-slate-300">Create New Key</h2>

        <div className="mt-4 space-y-4">
          <div>
            <label className="text-xs font-medium uppercase tracking-wider text-slate-500">
              Key Name
            </label>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g. CI Pipeline, Analytics Dashboard"
              className="mt-1.5 h-10 w-full max-w-md rounded-lg border border-slate-800 bg-slate-950 px-4 text-sm text-slate-100 outline-none transition focus:border-indigo-500"
            />
          </div>

          <div>
            <label className="text-xs font-medium uppercase tracking-wider text-slate-500">
              Scopes
            </label>
            <p className="mt-1 text-xs text-slate-600">
              Choose what this key can access.
            </p>
            <div className="mt-3 grid gap-2 sm:grid-cols-3">
              {AVAILABLE_SCOPES.map((scope) => (
                <label
                  key={scope.id}
                  className={`flex cursor-pointer items-center gap-3 rounded-xl border p-4 transition-all duration-150 hover:scale-[1.01] ${
                    selectedScopes.includes(scope.id)
                      ? "border-indigo-500/60 bg-indigo-500/10"
                      : "border-slate-800 bg-slate-950/50 hover:border-slate-700"
                  }`}
                >
                  <input
                    type="checkbox"
                    checked={selectedScopes.includes(scope.id)}
                    onChange={() => toggleScope(scope.id)}
                    className="h-4 w-4 rounded border-slate-600 bg-slate-800 accent-indigo-500"
                  />
                  <div>
                    <p className="font-mono text-sm font-medium text-slate-200">{scope.label}</p>
                    <p className="text-xs text-slate-500">{scope.description}</p>
                  </div>
                </label>
              ))}
            </div>
          </div>

          <button
            onClick={handleCreate}
            disabled={isCreating || !name.trim() || selectedScopes.length === 0}
            className="h-10 rounded-lg bg-indigo-500 px-5 text-sm font-medium text-white transition hover:bg-indigo-400 disabled:cursor-not-allowed disabled:opacity-40"
          >
            {isCreating ? "Creating..." : "Create API Key"}
          </button>
        </div>
      </div>

      {/* Active Keys */}
      <div className="rounded-xl border border-slate-800 bg-slate-900/50 p-6">
        <h2 className="text-sm font-semibold text-slate-300">
          Active Keys {activeKeys.length > 0 && <span className="text-slate-600">({activeKeys.length})</span>}
        </h2>
        {activeKeys.length === 0 ? (
          <p className="mt-4 text-sm text-slate-600">No active API keys yet.</p>
        ) : (
          <div className="mt-4 space-y-2">
            {activeKeys.map((key) => (
              <div
                key={key.id}
                className="flex items-center justify-between rounded-xl border border-slate-800 bg-slate-950/50 px-5 py-4 transition hover:border-slate-700"
              >
                <div>
                  <p className="text-sm font-medium text-slate-200">{key.name}</p>
                  <div className="mt-2 flex flex-wrap gap-1.5">
                    {key.scopes.map((scope) => (
                      <span
                        key={scope}
                        className="rounded-full bg-indigo-500/15 px-2.5 py-0.5 font-mono text-xs text-indigo-400"
                      >
                        {scope}
                      </span>
                    ))}
                  </div>
                  <p className="mt-1.5 text-xs text-slate-600">
                    Created {new Date(key.createdAt).toLocaleDateString()}
                  </p>
                </div>
                <button
                  onClick={() => handleRevoke(key.id)}
                  disabled={revokingId === key.id}
                  className="rounded-lg border border-red-500/20 px-3 py-1.5 text-xs font-medium text-red-400 transition hover:bg-red-500/10 disabled:opacity-50"
                >
                  {revokingId === key.id ? "Revoking..." : "Revoke"}
                </button>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Revoked Keys */}
      {inactiveKeys.length > 0 && (
        <div className="rounded-xl border border-slate-800/50 bg-slate-900/30 p-6">
          <h2 className="text-sm font-semibold text-slate-500">Revoked / Expired</h2>
          <div className="mt-4 space-y-2">
            {inactiveKeys.map((key) => (
              <div
                key={key.id}
                className="flex items-center justify-between rounded-xl border border-slate-800/50 bg-slate-950/30 px-5 py-4 opacity-50"
              >
                <div>
                  <p className="text-sm font-medium text-slate-500">{key.name}</p>
                  <div className="mt-2 flex flex-wrap gap-1.5">
                    {key.scopes.map((scope) => (
                      <span
                        key={scope}
                        className="rounded-full bg-slate-800/50 px-2.5 py-0.5 font-mono text-xs text-slate-600"
                      >
                        {scope}
                      </span>
                    ))}
                  </div>
                  <p className="mt-1.5 text-xs text-slate-700">
                    {key.revoked ? "Revoked" : "Expired"}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
