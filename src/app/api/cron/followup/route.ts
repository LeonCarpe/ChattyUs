import { NextResponse } from "next/server";
import { sql } from "@/lib/db";
import { Resend } from "resend";
import { isCronAuthorized } from "@/lib/cron-auth";
import { CRON_FOLLOWUP_MIN_AGE_DAYS } from "@/lib/ranking";

const resend = new Resend(process.env.RESEND_API_KEY);

function escapeHtml(s: string): string {
  return s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;')
}

export async function GET(request: Request) {
  if (!isCronAuthorized(request)) {
    return new NextResponse("Unauthorized", { status: 401 });
  }

  const cutoffMs = CRON_FOLLOWUP_MIN_AGE_DAYS * 24 * 60 * 60 * 1000;
  const cutoff = new Date(Date.now() - cutoffMs).toISOString();
  const rows = await sql`
    SELECT c.id, c.title, c.response_count, c.language,
           u.email, u.name
    FROM cases c
    LEFT JOIN users u ON u.id = c.author_id
    LEFT JOIN outcomes o ON o.case_id = c.id
    WHERE c.status = 'OPEN'
      AND c.followup_sent_at IS NULL
      AND c.created_at < ${cutoff}
      AND o.id IS NULL
  `;

  const appUrl = process.env.NEXT_PUBLIC_APP_URL ?? "https://chattyus.com";
  let sent = 0;

  for (const kase of rows) {
    if (!kase.email) continue;

    const locale = (kase.language as string) === "en" ? "en" : "es";
    const subject =
      locale === "en"
        ? "What did you decide? Your case on Chatty Us"
        : "¿Qué decidiste al final? Tu caso en Chatty Us";
    const bodyIntro =
      locale === "en"
        ? "A few days ago you posted a case on Chatty Us:"
        : "Hace unos días publicaste un caso en Chatty Us:";
    const adviceLabel =
      locale === "en"
        ? `${kase.response_count} pieces of advice received`
        : `${kase.response_count} consejos recibidos`;
    const bodyPrompt =
      locale === "en"
        ? "Share the outcome. Your experience helps improve advice for others."
        : "Comparte el resultado. Tu experiencia ayuda a mejorar los consejos para otros usuarios.";
    const ctaLabel = locale === "en" ? "Record outcome →" : "Registrar resultado →";

    await resend.emails.send({
      from: process.env.RESEND_FROM_EMAIL ?? "Chatty Us <noreply@chattyus.com>",
      to: kase.email as string,
      subject,
      html: `
        <div style="font-family: Inter, sans-serif; max-width: 560px; margin: 0 auto; padding: 2rem;">
          <h2 style="color: #1a1517; font-size: 1.5rem; margin-bottom: 1rem;">${subject}</h2>
          <p style="color: #6b5f68; line-height: 1.7; margin-bottom: 1.5rem;">${bodyIntro}</p>
          <div style="background: #faf9f7; border: 1px solid #e8e4df; border-radius: 8px; padding: 1.25rem; margin-bottom: 1.5rem;">
            <strong style="color: #1a1517;">${escapeHtml(kase.title as string)}</strong>
            <p style="color: #6b5f68; font-size: 0.875rem; margin-top: 0.5rem;">${adviceLabel}</p>
          </div>
          <p style="color: #6b5f68; line-height: 1.7; margin-bottom: 1.5rem;">${bodyPrompt}</p>
          <a href="${appUrl}/${locale}/casos/${kase.id}" style="display: inline-block; background: #F0687C; color: white; font-weight: 700; padding: 0.75rem 1.5rem; border-radius: 8px; text-decoration: none;">
            ${ctaLabel}
          </a>
        </div>
      `,
    });

    await sql`UPDATE cases SET followup_sent_at = now() WHERE id = ${kase.id}`;
    sent++;
  }

  return NextResponse.json({ sent });
}
