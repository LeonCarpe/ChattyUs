import { NextRequest, NextResponse } from "next/server";
import { sql } from "@/lib/db";
import { computeQualityScore, CRON_AI_MIN_AGE_HOURS } from "@/lib/ranking";
import { isCronAuthorized } from "@/lib/cron-auth";

const AI_USER_ID = "ai-bot";

function buildMessages(c: {
  language: string;
  title: string;
  context: string;
}) {
  if (c.language === "en") {
    return [
      {
        role: "system",
        content:
          "You are a compassionate relationship advisor. Give thoughtful, empathetic advice. Always respond with valid JSON only.",
      },
      {
        role: "user",
        content: `Someone needs relationship advice.\n\nTitle: ${c.title}\n\nContext: ${c.context}\n\nGive honest, practical advice in 120-200 words. Be specific, kind, and empathetic.\n\nReturn ONLY this JSON:\n{"reasoning": "your advice here"}`,
      },
    ];
  }

  return [
    {
      role: "system",
      content:
        "Eres un asesor de relaciones empático y reflexivo. Siempre responde con JSON válido únicamente.",
    },
    {
      role: "user",
      content: `Alguien necesita consejo sobre su relación.\n\nTítulo: ${c.title}\n\nContexto: ${c.context}\n\nDa un consejo honesto y práctico en 120-200 palabras. Sé específico/a, empático/a y constructivo/a.\n\nDevuelve SOLO este JSON:\n{"reasoning": "tu consejo aquí"}`,
    },
  ];
}

async function generateAdvice(c: {
  language: string;
  title: string;
  context: string;
}): Promise<{ reasoning: string } | null> {
  const groqKey = process.env.GROQ_API_KEY;
  if (!groqKey) return null;

  try {
    const res = await fetch("https://api.groq.com/openai/v1/chat/completions", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${groqKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        model: "llama-3.1-8b-instant",
        messages: buildMessages(c),
        temperature: 0.75,
        max_tokens: 500,
        response_format: { type: "json_object" },
      }),
    });

    if (!res.ok) return null;

    const data = await res.json();
    const text: string = data.choices?.[0]?.message?.content ?? "";
    const parsed = JSON.parse(text);

    const reasoning = String(parsed.reasoning ?? "").trim();
    if (reasoning.length < 60) return null;

    return { reasoning };
  } catch {
    return null;
  }
}

export async function GET(request: NextRequest) {
  if (!isCronAuthorized(request)) {
    return new NextResponse("Unauthorized", { status: 401 });
  }

  // Only respond to cases with 0 human responses to avoid consuming response slots
  const cutoffMs = CRON_AI_MIN_AGE_HOURS * 60 * 60 * 1000;
  const cutoff = new Date(Date.now() - cutoffMs).toISOString();

  const cases = await sql`
    SELECT c.id, c.title, c.context, c.language
    FROM cases c
    WHERE c.status = 'OPEN'
      AND c.response_count < 1
      AND c.created_at < ${cutoff}
      AND NOT EXISTS (
        SELECT 1 FROM responses r
        WHERE r.case_id = c.id AND r.author_id = ${AI_USER_ID}
      )
    ORDER BY c.created_at ASC
    LIMIT 4
  `;

  const results: { caseId: string; status: string }[] = [];

  for (const c of cases) {
    const advice = await generateAdvice({
      language: c.language as string,
      title: c.title as string,
      context: c.context as string,
    });

    if (!advice) {
      results.push({ caseId: c.id as string, status: "failed" });
      continue;
    }

    const score = computeQualityScore({
      creatorRating:        null,
      communityVoteCount:   0,
      advisorSuccessRate:   0,
      advisorTotalOutcomes: 0, // AI uses neutral prior
      reasoningLength:      advice.reasoning.length,
      hasPastExperience:    false,
      outcomeAlignment:     null,
    });

    await sql`
      INSERT INTO responses (case_id, author_id, reasoning, quality_score)
      VALUES (${c.id as string}, ${AI_USER_ID}, ${advice.reasoning}, ${score})
      ON CONFLICT DO NOTHING
    `;
    await sql`UPDATE cases SET response_count = response_count + 1 WHERE id = ${c.id}`;
    await sql`
      INSERT INTO user_reputations (user_id, advice_count)
      VALUES (${AI_USER_ID}, 1)
      ON CONFLICT (user_id) DO UPDATE SET advice_count = user_reputations.advice_count + 1
    `;

    results.push({ caseId: c.id as string, status: "ok" });
  }

  return NextResponse.json({ processed: results.length, results });
}
