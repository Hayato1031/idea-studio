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

    const body = await request.json();
    const { transcript, goals } = body as { transcript: string; goals?: string };

    if (!transcript || typeof transcript !== "string") {
      return NextResponse.json(
        { error: "`transcript` は必須です" },
        { status: 400 }
      );
    }

    // 文字起こしの情報量を簡易判定
    const normalized = transcript.replace(/\s+/g, " ").trim();
    const isShort = normalized.length < 60;
    const greetingLike = /^(こん(にち|ばん)は|おはよう|よろしく|はじめまして|お疲れ様|失礼します|以上です|ありがとうございます?)\b/i.test(
      normalized
    );
    const lowSignal = isShort || greetingLike;

    const system = [
      "あなたは日本語のアイデアコーチ兼ファシリテーターです。",
      "入力に忠実に、過剰な一般論やテンプレの羅列は避けます。",
      "情報が不足している場合は、推測で埋めずに必要最小限の質問のみを提示します。",
      "出力は簡潔で、箇条書きを主体にし、読みやすさを優先します。",
    ].join(" ");

    const baseHeader = `# 文字起こし\n${transcript}`;
    const goalsHeader = goals ? `\n\n# 目的/制約\n${goals}` : "";

    const prompt = lowSignal
      ? [
          baseHeader,
          goalsHeader,
          "\n\n# 指示",
          "入力が短い/挨拶中心のため、一般論のテンプレは出さず、次に進むための最小限のアウトプットだけを返してください。",
          "# 出力フォーマット",
          "- 要約（1-2文）",
          "- 確認したいこと（3-7問）",
          "- 掘り下げの方向（2-3個、次の一手）",
        ].join("\n")
      : [
          baseHeader,
          goalsHeader,
          "\n\n# 指示",
          "内容に基づいて具体性のある提案のみを返し、定型的な一般論は避けてください。必要に応じて引用（\"…\"）で根拠を明示してください。",
          "# 出力フォーマット",
          "- 要約",
          "- 深掘りポイント（質問リスト）",
          "- 方向性案（最大3案）",
          "- MVPスコープ",
          "- リスクと対策",
          "- 次のアクション（チェックリスト）",
        ].join("\n");

    const response = await openai.chat.completions.create({
      model: process.env.GPT_MODEL || "gpt-4o-mini",
      messages: [
        { role: "system", content: system },
        { role: "user", content: prompt },
      ],
      // 一部モデルでは temperature の上書きが非対応なため省略
    });

    const choice = response.choices?.[0];
    const msgContent = (choice?.message as { content?: unknown } | undefined)
      ?.content;
    let contentText = "";
    if (typeof msgContent === "string") {
      contentText = msgContent;
    } else if (Array.isArray(msgContent)) {
      // contentが配列（マルチパート）の場合
      contentText = (msgContent as unknown[])
        .map((part) => {
          if (typeof part === "string") return part;
          if (part && typeof part === "object") {
            const maybeObj = part as { text?: unknown; content?: unknown };
            if (typeof maybeObj.text === "string") return maybeObj.text;
            if (typeof maybeObj.content === "string") return maybeObj.content;
          }
          return "";
        })
        .join("");
    }

    return NextResponse.json({ result: contentText });
  } catch (error: unknown) {
    console.error("/api/refine error", error);
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Refine failed" },
      { status: 500 }
    );
  }
}
