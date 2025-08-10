"use client";
import { useEffect, useRef, useState } from "react";

export default function TranscriptEditor({
  initial,
  onChange,
}: {
  initial?: string;
  onChange: (value: string) => void;
}) {
  const [text, setText] = useState(initial ?? "");
  const ref = useRef<HTMLTextAreaElement | null>(null);

  useEffect(() => setText(initial ?? ""), [initial]);

  return (
    <div className="w-full">
      <label className="text-sm text-gray-600">文字起こし</label>
      <textarea
        ref={ref}
        value={text}
        onChange={(e) => {
          setText(e.target.value);
          onChange(e.target.value);
        }}
        placeholder="話した内容がここに表示されます。必要に応じて整えてください。"
        className="mt-2 w-full min-h-[220px] rounded-2xl border border-white/70 bg-white/70 p-4 shadow-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
      />
    </div>
  );
}
