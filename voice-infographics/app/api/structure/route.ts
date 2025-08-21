import { NextRequest, NextResponse } from "next/server";
import OpenAI from "openai";
import type { StructuredData } from "@/types";

const systemPrompt = `You are a helpful assistant that converts unstructured meeting notes or voice transcriptions into a concise infographic schema.
Return strictly valid JSON matching this TypeScript type:
type StructuredData = {
  title: string;
  summary?: string;
  sections: { heading: string; bullets: string[] }[];
  metrics?: { label: string; value: string }[];
  timeline?: { dateOrPhase: string; description: string }[];
  actionItems?: string[];
};

Rules:
- Keep titles short (<= 80 chars)
- 2-5 sections, each with 3-6 bullets
- Prefer concise, scannable phrasing
- If the input is weak, infer reasonable structure without fabricating facts
`;

function simpleHeuristic(text: string): StructuredData {
  const sentences = text
    .replace(/\n+/g, " ")
    .split(/(?<=[.!?])\s+/)
    .filter(Boolean);

  const title = sentences[0]?.slice(0, 80) || "Infographic";
  const bullets = sentences.slice(1, 7).map((s) => s.trim());
  return {
    title,
    summary: sentences.slice(0, 3).join(" "),
    sections: [
      { heading: "Key Points", bullets: bullets.length ? bullets : ["No details provided"] },
    ],
  };
}

export async function POST(req: NextRequest) {
  try {
    const { text } = (await req.json()) as { text?: string };
    if (!text || !text.trim()) {
      return NextResponse.json({ error: "Text is required" }, { status: 400 });
    }

    const apiKey = process.env.OPENAI_API_KEY;
    if (!apiKey) {
      const result = simpleHeuristic(text);
      return NextResponse.json(result);
    }

    const openai = new OpenAI({ apiKey });
    const completion = await openai.chat.completions.create({
      model: "gpt-4o-mini",
      messages: [
        { role: "system", content: systemPrompt },
        { role: "user", content: text },
      ],
      response_format: { type: "json_object" },
      temperature: 0.3,
      max_tokens: 800,
    });

    const content = completion.choices[0]?.message?.content || "{}";
    let parsed: StructuredData | null = null;
    try {
      parsed = JSON.parse(content) as StructuredData;
    } catch {
      parsed = simpleHeuristic(text);
    }
    return NextResponse.json(parsed);
  } catch (error) {
    console.error(error);
    return NextResponse.json(
      { error: "Failed to generate structured data" },
      { status: 500 }
    );
  }
}

