import { NextResponse } from "next/server";
import OpenAI from "openai";

export const runtime = "nodejs";

export async function POST(request: Request) {
  try {
    if (!process.env.OPENAI_API_KEY) {
      return NextResponse.json(
        { error: "OPENAI_API_KEY is not set" },
        { status: 500 }
      );
    }
    const openai = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });

    const formData = await request.formData();
    const audioFile = formData.get("audio");
    const language = (formData.get("language") as string) || "ja";
    const prompt = (formData.get("prompt") as string) || undefined;

    if (!audioFile || !(audioFile instanceof File)) {
      return NextResponse.json(
        { error: "音声ファイルが見つかりませんでした。'audio' フィールドにファイルを送ってください。" },
        { status: 400 }
      );
    }

    const file = audioFile as File;

    const transcription = await openai.audio.transcriptions.create({
      file,
      model: (process.env.WHISPER_MODEL as string) || "whisper-1",
      language,
      prompt,
      temperature: 0.2,
    });

    const text = (transcription as { text?: string }).text ?? "";

    return NextResponse.json({ text, language });
  } catch (error: unknown) {
    console.error("/api/transcribe error", error);
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Transcription failed" },
      { status: 500 }
    );
  }
}
