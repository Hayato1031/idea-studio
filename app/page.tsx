"use client";
import { useMemo, useState } from "react";
import Recorder from "./components/Recorder";
import TranscriptEditor from "./components/TranscriptEditor";
import AIRefiner from "./components/AIRefiner";

export default function Home() {
  const [audioBlob, setAudioBlob] = useState<Blob | null>(null);
  const [transcript, setTranscript] = useState<string>("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  // デフォルトは日本語で利用する

  const audioUrl = useMemo(() => (audioBlob ? URL.createObjectURL(audioBlob) : null), [audioBlob]);

  async function transcribe() {
    if (!audioBlob) return;
    setLoading(true);
    setError(null);
    try {
      const form = new FormData();
      form.append("audio", audioBlob, "recording.webm");
      form.append("language", "ja");
      const res = await fetch("/api/transcribe", { method: "POST", body: form });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Transcription failed");
      setTranscript(data.text);
    } catch (e: unknown) {
      setError(e instanceof Error ? e.message : "Unknown error");
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="relative mx-auto max-w-5xl px-4 sm:px-6 py-10 sm:py-16">
      {/* 背景デコレーション */}
      <div className="pointer-events-none absolute inset-0 -z-10 overflow-hidden">
        <div className="absolute -top-24 -left-16 h-72 w-72 rounded-full bg-gradient-to-tr from-indigo-300/40 to-fuchsia-300/40 blur-3xl" />
        <div className="absolute -bottom-24 -right-16 h-72 w-72 rounded-full bg-gradient-to-tr from-emerald-300/40 to-cyan-300/40 blur-3xl" />
      </div>

      {/* ヒーロー */}
      <div className="text-center mb-8 sm:mb-12">
        <div className="inline-flex items-center gap-2 rounded-full border border-white/60 bg-white/60 px-3 py-1 text-xs text-gray-600 shadow-sm backdrop-blur">
          アイデア整理に集中しよう
        </div>
        <h1 className="mt-4 text-3xl sm:text-4xl font-semibold tracking-tight text-gray-900">
          話して、整えて、形にする
        </h1>
        <p className="mt-3 text-sm sm:text-base text-gray-600">
          ラフな音声メモから、すぐに読みやすい文章と方向性へ。
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5 sm:gap-6">
        {/* 左：録音カード */}
        <section className="lg:col-span-1 space-y-5 rounded-3xl border border-white/70 bg-white/70 p-5 sm:p-6 shadow-lg backdrop-blur">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-medium">録音</h2>
            <span className="text-xs rounded-full bg-gray-100 px-2 py-1 text-gray-600">STEP 1</span>
          </div>
          <Recorder onBlob={setAudioBlob} />
          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
            <button
              onClick={transcribe}
              disabled={!audioBlob || loading}
              className="inline-flex justify-center items-center gap-2 px-5 py-3 rounded-2xl bg-indigo-600 disabled:bg-indigo-300 text-white hover:bg-indigo-500 shadow-lg shadow-indigo-600/20 w-full sm:w-auto"
            >
              {loading ? (
                <>
                  <span className="inline-block h-4 w-4 animate-spin rounded-full border-2 border-white/70 border-t-transparent" />
                  文字起こし中…
                </>
              ) : (
                <>文字起こしする</>
              )}
            </button>
            {audioUrl ? (
              <audio controls src={audioUrl} className="w-full" />
            ) : null}
          </div>
          {error ? <p className="text-sm text-red-600">{error}</p> : null}
        </section>

        {/* 右：編集＆AI整形 */}
        <section className="lg:col-span-2 space-y-5 rounded-3xl border border-white/70 bg-white/70 p-5 sm:p-6 shadow-lg backdrop-blur">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-medium">編集 & 整理</h2>
            <span className="text-xs rounded-full bg-gray-100 px-2 py-1 text-gray-600">STEP 2</span>
          </div>
          <TranscriptEditor initial={transcript} onChange={setTranscript} />
          <div className="flex items-center justify-between">
            <div className="text-sm text-gray-500">文章を整えたら、AIにまとめてもらいましょう。</div>
            <span className="text-xs rounded-full bg-gray-100 px-2 py-1 text-gray-600">STEP 3</span>
          </div>
          <AIRefiner transcript={transcript} />
        </section>
      </div>
    </main>
  );
}
