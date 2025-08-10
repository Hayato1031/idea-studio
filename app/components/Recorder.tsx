"use client";
import { useEffect, useRef, useState } from "react";

export default function Recorder({ onBlob }: { onBlob: (blob: Blob) => void }) {
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const chunksRef = useRef<Blob[]>([]);
  const [permission, setPermission] = useState<"idle" | "granted" | "denied">("idle");
  const [recording, setRecording] = useState(false);
  const [elapsed, setElapsed] = useState(0);
  const timerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (timerRef.current) window.clearInterval(timerRef.current);
    };
  }, []);

  async function requestPermission() {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const recorder = new MediaRecorder(stream);
      recorder.ondataavailable = (e) => {
        if (e.data && e.data.size > 0) chunksRef.current.push(e.data);
      };
      recorder.onstop = () => {
        const blob = new Blob(chunksRef.current, { type: "audio/webm" });
        chunksRef.current = [];
        onBlob(blob);
      };
      mediaRecorderRef.current = recorder;
      setPermission("granted");
    } catch {
      setPermission("denied");
    }
  }

  function toggleRecording() {
    const recorder = mediaRecorderRef.current;
    if (!recorder) return;

    if (!recording) {
      setElapsed(0);
      timerRef.current = window.setInterval(() => setElapsed((s) => s + 1), 1000);
      recorder.start();
      setRecording(true);
    } else {
      if (timerRef.current) window.clearInterval(timerRef.current);
      recorder.stop();
      setRecording(false);
    }
  }

  const timeLabel = recording
    ? `${Math.floor(elapsed / 60)}:${(elapsed % 60).toString().padStart(2, "0")}`
    : "準備OK";

  return (
    <div className="flex flex-col items-center gap-4">
      {permission !== "granted" ? (
        <button
          onClick={requestPermission}
          className="w-full sm:w-auto px-5 py-3 rounded-2xl bg-gray-900 text-white hover:bg-gray-800 shadow-lg shadow-gray-900/20"
        >
          マイクを許可する
        </button>
      ) : (
        <div className="flex flex-col items-center">
          <div className="relative h-24 w-24 sm:h-28 sm:w-28">
            {/* outer glow */}
            <span
              className={`pointer-events-none absolute inset-0 -z-10 block rounded-full blur-2xl transition-opacity ${
                recording ? "opacity-100 bg-rose-400/40" : "opacity-40 bg-emerald-400/30"
              }`}
            />
            <button
              aria-label={recording ? "録音停止" : "録音開始"}
              onClick={toggleRecording}
              className={`h-full w-full rounded-full flex items-center justify-center transition-colors shadow-xl ${
                recording
                  ? "bg-rose-600 hover:bg-rose-500 shadow-rose-600/30"
                  : "bg-emerald-600 hover:bg-emerald-500 shadow-emerald-600/30"
              }`}
            >
              <svg
                xmlns="http://www.w3.org/2000/svg"
                viewBox="0 0 24 24"
                fill="none"
                className="h-8 w-8 text-white"
              >
                {recording ? (
                  <rect x="7" y="7" width="10" height="10" rx="2" fill="currentColor" />
                ) : (
                  <path
                    fill="currentColor"
                    d="M12 14a3 3 0 0 0 3-3V7a3 3 0 1 0-6 0v4a3 3 0 0 0 3 3Zm5-3a1 1 0 1 1 2 0 7 7 0 0 1-6 6.93V20a1 1 0 1 1-2 0v-2.07A7 7 0 0 1 5 11a1 1 0 1 1 2 0 5 5 0 1 0 10 0Z"
                  />
                )}
              </svg>
            </button>
          </div>
          {recording ? (
            <div className="mt-3">
              <span className="eq"><span></span><span></span><span></span><span></span><span></span></span>
            </div>
          ) : null}
        </div>
      )}

      <div className="h-5 text-sm tabular-nums text-gray-600">
        {recording ? (
          <span className="inline-flex items-center gap-2">
            <span className="inline-block h-2 w-2 rounded-full bg-rose-600 animate-pulse" />
            録音中 {timeLabel}
          </span>
        ) : (
          <span>{timeLabel}</span>
        )}
      </div>
    </div>
  );
}
