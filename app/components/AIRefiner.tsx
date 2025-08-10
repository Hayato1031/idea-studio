"use client";
import { useState } from "react";

export default function AIRefiner({
  transcript,
}: {
  transcript: string;
}) {
  const [goals, setGoals] = useState("");
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState("");
  const [error, setError] = useState<string | null>(null);

  async function refine() {
    setLoading(true);
    setError(null);
    setResult("");
    try {
      const res = await fetch("/api/refine", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ transcript, goals }),
      });
      const data: { result?: string; error?: string } = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed");
      setResult(data.result ?? "");
    } catch (e: unknown) {
      setError(e instanceof Error ? e.message : "Unknown error");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="w-full space-y-4">
      <div className="grid gap-3 md:grid-cols-[1fr_auto] md:items-end">
        <div>
          <label className="text-sm text-gray-600">目的/補足（任意）</label>
          <textarea
            value={goals}
            onChange={(e) => setGoals(e.target.value)}
            placeholder="想定ユーザー・価値・制約など"
            className="mt-2 w-full min-h-[100px] rounded-2xl border border-white/70 bg-white/70 p-4 shadow-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
          />
        </div>
        <button
          onClick={refine}
          disabled={loading || !transcript.trim()}
          className="h-[46px] md:h-auto md:self-stretch px-5 py-3 rounded-2xl bg-gray-900 disabled:bg-gray-300 text-white hover:bg-gray-800 shadow-lg shadow-gray-900/20"
        >
          {loading ? "分析中…" : "AIでまとめる"}
        </button>
      </div>

      {error ? (
        <div className="text-sm text-red-600">{error}</div>
      ) : null}

      {result ? (
        <div className="prose prose-neutral max-w-none rounded-2xl border border-white/70 bg-white p-5 shadow-lg whitespace-pre-wrap">
          {result}
        </div>
      ) : null}
    </div>
  );
}
