"use client";

import { useState, useEffect } from "react";
import { createScopedAPIKey, listAPIKeys, revokeAPIKey } from "./actions";

const AVAILABLE_SCOPES = [
  { id: "ai:generate", label: "ai:generate", description: "Trigger AI generations" },
  { id: "ai:read", label: "ai:read", description: "Read generation history and usage stats" },
  { id: "ai:delete", label: "ai:delete", description: "Delete generations from history" },
] as const;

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
    <div className="space-y-8">
      {/* Create API Key */}
      <section className="rounded-2xl border border-slate-800 bg-slate-900/70 p-8">
        <h2 className="text-2xl font-semibold tracking-tight text-slate-100">
          Create API Key
        </h2>
        <p className="mt-2 text-sm text-slate-400">
          Generate a scoped API key for programmatic access to your AI endpoints.
        </p>

        <div className="mt-6 space-y-5">
          {/* Name */}
          <div>
            <label className="block text-sm font-medium text-slate-300">Key Name</label>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g. CI Pipeline, Analytics Dashboard"
              className="mt-1.5 h-11 w-full max-w-md rounded-lg border border-slate-700 bg-slate-950 px-4 text-sm text-slate-100 outline-none transition focus:border-indigo-400"
            />
          </div>

          {/* Scopes */}
          <div>
            <label className="block text-sm font-medium text-slate-300">Scopes</label>
            <p className="mt-1 text-xs text-slate-500">
              Choose what this key can access. You define these — Clerk just stores and delivers them.
            </p>
            <div className="mt-3 space-y-3">
              {AVAILABLE_SCOPES.map((scope) => (
                <label
                  key={scope.id}
                  className={`flex cursor-pointer items-start gap-3 rounded-lg border p-4 transition ${
                    selectedScopes.includes(scope.id)
                      ? "border-indigo-500 bg-indigo-500/10"
                      : "border-slate-700 bg-slate-900 hover:border-slate-600"
                  }`}
                >
                  <input
                    type="checkbox"
                    checked={selectedScopes.includes(scope.id)}
                    onChange={() => toggleScope(scope.id)}
                    className="mt-0.5 h-4 w-4 rounded border-slate-600 bg-slate-800 accent-indigo-500"
                  />
                  <div>
                    <span className="text-sm font-medium text-slate-100">{scope.label}</span>
                    <p className="text-xs text-slate-400">{scope.description}</p>
                  </div>
                </label>
              ))}
            </div>
          </div>

          <button
            onClick={handleCreate}
            disabled={isCreating || !name.trim() || selectedScopes.length === 0}
            className="h-11 rounded-lg bg-indigo-500 px-6 text-sm font-medium text-white transition hover:bg-indigo-400 disabled:cursor-not-allowed disabled:opacity-50"
          >
            {isCreating ? "Creating..." : "Create API Key"}
          </button>
        </div>
      </section>

      {/* Secret Display */}
      {newSecret && (
        <section className="rounded-2xl border border-amber-500/50 bg-amber-500/10 p-6">
          <h3 className="text-lg font-semibold text-amber-200">
            🔑 Your API Key Secret
          </h3>
          <p className="mt-1 text-sm text-amber-300/80">
            Copy this now. It will never be shown again.
          </p>
          <div className="mt-4 flex items-center gap-3">
            <code className="flex-1 rounded-lg bg-slate-950 px-4 py-3 font-mono text-sm text-slate-100 select-all">
              {newSecret}
            </code>
            <button
              onClick={copySecret}
              className="h-11 rounded-lg border border-amber-500/50 px-4 text-sm font-medium text-amber-200 transition hover:bg-amber-500/20"
            >
              {copied ? "Copied!" : "Copy"}
            </button>
          </div>
          <button
            onClick={() => setNewSecret(null)}
            className="mt-3 text-xs text-slate-400 hover:text-slate-300"
          >
            I&apos;ve saved it — dismiss
          </button>
        </section>
      )}

      {/* Active Keys */}
      <section className="rounded-2xl border border-slate-800 bg-slate-900/70 p-8">
        <h2 className="text-xl font-semibold text-slate-100">Active Keys</h2>
        {activeKeys.length === 0 ? (
          <p className="mt-4 text-sm text-slate-500">No active API keys yet.</p>
        ) : (
          <div className="mt-4 space-y-3">
            {activeKeys.map((key) => (
              <div
                key={key.id}
                className="flex items-center justify-between rounded-lg border border-slate-700 bg-slate-900 px-5 py-4"
              >
                <div>
                  <p className="text-sm font-medium text-slate-100">{key.name}</p>
                  <div className="mt-1.5 flex flex-wrap gap-1.5">
                    {key.scopes.map((scope) => (
                      <span
                        key={scope}
                        className="rounded-full bg-indigo-500/20 px-2.5 py-0.5 text-xs font-medium text-indigo-300"
                      >
                        {scope}
                      </span>
                    ))}
                  </div>
                  <p className="mt-1 text-xs text-slate-500">
                    Created {new Date(key.createdAt).toLocaleDateString()}
                  </p>
                </div>
                <button
                  onClick={() => handleRevoke(key.id)}
                  disabled={revokingId === key.id}
                  className="rounded-lg border border-red-500/30 px-3 py-1.5 text-xs font-medium text-red-400 transition hover:bg-red-500/10 disabled:opacity-50"
                >
                  {revokingId === key.id ? "Revoking..." : "Revoke"}
                </button>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Revoked/Expired Keys */}
      {inactiveKeys.length > 0 && (
        <section className="rounded-2xl border border-slate-800/50 bg-slate-900/30 p-8">
          <h2 className="text-xl font-semibold text-slate-500">Revoked / Expired</h2>
          <div className="mt-4 space-y-3">
            {inactiveKeys.map((key) => (
              <div
                key={key.id}
                className="flex items-center justify-between rounded-lg border border-slate-800 bg-slate-950/50 px-5 py-4 opacity-60"
              >
                <div>
                  <p className="text-sm font-medium text-slate-400">{key.name}</p>
                  <div className="mt-1.5 flex flex-wrap gap-1.5">
                    {key.scopes.map((scope) => (
                      <span
                        key={scope}
                        className="rounded-full bg-slate-700/50 px-2.5 py-0.5 text-xs text-slate-500"
                      >
                        {scope}
                      </span>
                    ))}
                  </div>
                  <p className="mt-1 text-xs text-slate-600">
                    {key.revoked ? "Revoked" : "Expired"}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
