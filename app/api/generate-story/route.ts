import { NextRequest, NextResponse } from "next/server";

export const runtime = "nodejs";

interface RequestBody {
  childName: string;
  childAge: string;
  events: string;
  mood: string;
  storyLength: string;
  language: string;
}

const PAGE_COUNTS: Record<string, number> = {
  short: 4,
  medium: 7,
  long: 10,
};

const LANGUAGE_INSTRUCTION: Record<string, string> = {
  english: "Write entirely in English.",
  arabic: "Write entirely in Arabic (Modern Standard Arabic, suitable for children).",
  bilingual:
    "Write each page body in both English and Arabic. Put the English paragraph first, then the Arabic translation below it, separated by a blank line.",
};

function buildPrompt(body: RequestBody): string {
  const pages = PAGE_COUNTS[body.storyLength] ?? 6;
  const langInstruction = LANGUAGE_INSTRUCTION[body.language] ?? LANGUAGE_INSTRUCTION.english;

  return `You are a master storyteller for children, inspired by the spirit of poetic, gentle, philosophical wonder — the kind found in stories about tiny planets, curious travellers, patient roses, and wise foxes. Your stories celebrate friendship, curiosity, small brave acts, and the magic hiding inside ordinary days.

A parent has shared what happened in their child's day. Transform these real events into an original, warm, magical bedtime story — gently exaggerated and filled with wonder, but never frightening.

Child's name: ${body.childName}
Child's age: ${body.childAge} years old
What happened today: ${body.events}
Mood of the day: ${body.mood}
Requested length: ${body.storyLength} (exactly ${pages} pages)

${langInstruction}

Rules:
- The story must be original. Do not copy protected text. Only draw on themes of wonder, starlight, small journeys, gentle wisdom, and emotional growth.
- Each page should have 3–5 sentences of gentle, poetic prose — suitable for reading aloud at bedtime.
- Give the story a hopeful, peaceful ending.
- The moral should be one tender sentence the child can carry.
- visualPrompt: describe a soft, painterly illustration for each page (no text in image, watercolour style, warm night palette).

Respond ONLY with a valid JSON object matching this exact schema — no markdown, no code fences, no extra text:
{
  "title": "string",
  "moral": "string",
  "pages": [
    {
      "pageNumber": number,
      "heading": "string",
      "body": "string",
      "visualPrompt": "string"
    }
  ]
}`;
}

export async function POST(req: NextRequest) {
  const apiKey = process.env.OPENROUTER_API_KEY;
  if (!apiKey) {
    return NextResponse.json(
      { error: "Story generation is not configured. Please add OPENROUTER_API_KEY." },
      { status: 500 }
    );
  }

  let body: RequestBody;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid request body." }, { status: 400 });
  }

  if (!body.childName?.trim() || !body.events?.trim()) {
    return NextResponse.json(
      { error: "Child name and day events are required." },
      { status: 400 }
    );
  }

  const model =
    process.env.OPENROUTER_MODEL || "anthropic/claude-haiku-4-5-20251001";

  const prompt = buildPrompt(body);

  let openRouterRes: Response;
  try {
    openRouterRes = await fetch("https://openrouter.ai/api/v1/chat/completions", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json",
        "HTTP-Referer": "https://starrydaystories.app",
        "X-Title": "Starry Day Stories",
      },
      body: JSON.stringify({
        model,
        messages: [{ role: "user", content: prompt }],
        temperature: 0.85,
        max_tokens: 4096,
      }),
    });
  } catch (err) {
    console.error("OpenRouter fetch error:", err);
    return NextResponse.json(
      { error: "Could not reach the story service. Please try again." },
      { status: 502 }
    );
  }

  if (!openRouterRes.ok) {
    const text = await openRouterRes.text().catch(() => "");
    console.error("OpenRouter error response:", text);
    return NextResponse.json(
      { error: "The story service returned an error. Please try again." },
      { status: 502 }
    );
  }

  const data = await openRouterRes.json();
  const raw: string = data?.choices?.[0]?.message?.content ?? "";

  const jsonMatch = raw.match(/\{[\s\S]*\}/);
  if (!jsonMatch) {
    console.error("No JSON found in model response:", raw);
    return NextResponse.json(
      { error: "The story could not be generated. Please try again." },
      { status: 500 }
    );
  }

  let story: unknown;
  try {
    story = JSON.parse(jsonMatch[0]);
  } catch {
    console.error("JSON parse failed:", jsonMatch[0]);
    return NextResponse.json(
      { error: "The story format was unexpected. Please try again." },
      { status: 500 }
    );
  }

  return NextResponse.json(story);
}
