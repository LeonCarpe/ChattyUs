import { schedules, task } from "@trigger.dev/sdk/v3";
import { sql } from "@/lib/db";
import { Resend } from "resend";

const resend = new Resend(process.env.RESEND_API_KEY);

export async function scheduleFollowup({
  caseId,
  userId,
  scheduledFor,
}: {
  caseId: string;
  userId: string;
  scheduledFor: Date;
}) {
  await followupReminderTask.trigger(
    { caseId, userId },
    { delay: scheduledFor },
  );
}

export const followupReminderTask = task({
  id: "followup-reminder",
  maxDuration: 60,

  run: async ({ caseId, userId }: { caseId: string; userId: string }) => {
    const rows = await sql`
      SELECT c.id, c.title, c.status, c.response_count,
             u.email, u.name
      FROM cases c
      LEFT JOIN users u ON u.id = c.author_id
      LEFT JOIN outcomes o ON o.case_id = c.id
      WHERE c.id = ${caseId} AND o.id IS NULL
      LIMIT 1
    `;

    if (!rows[0]) {
      console.log(`Case ${caseId} not found or already resolved, skipping`);
      return;
    }

    const kase = rows[0];

    if (kase.status !== "OPEN") {
      console.log(`Case ${caseId} not open, skipping follow-up`);
      return;
    }

    await sql`
      UPDATE cases SET followup_sent_at = now() WHERE id = ${caseId}
    `;

    const appUrl = process.env.NEXT_PUBLIC_APP_URL ?? "https://mybetweenusapp.com";

    if (process.env.RESEND_API_KEY && kase.email) {
      await resend.emails.send({
        from: process.env.RESEND_FROM_EMAIL ?? "My Between Us <noreply@mybetweenusapp.com>",
        to: kase.email as string,
        subject: "¿Qué decidiste al final? Tu caso en My Between Us",
        html: `
          <div style="font-family: Inter, sans-serif; max-width: 560px; margin: 0 auto; padding: 2rem;">
            <h2 style="color: #1a1517; font-size: 1.5rem; margin-bottom: 1rem;">¿Qué decidiste?</h2>
            <p style="color: #6b5f68; line-height: 1.7; margin-bottom: 1.5rem;">
              Hace unos días publicaste un caso en My Between Us:
            </p>
            <div style="background: #faf9f7; border: 1px solid #e8e4df; border-radius: 8px; padding: 1.25rem; margin-bottom: 1.5rem;">
              <strong style="color: #1a1517;">${kase.title}</strong>
              <p style="color: #6b5f68; font-size: 0.875rem; margin-top: 0.5rem;">
                ${kase.response_count} consejos recibidos
              </p>
            </div>
            <p style="color: #6b5f68; line-height: 1.7; margin-bottom: 1.5rem;">
              Comparte el resultado. Tu experiencia ayuda a mejorar los consejos para otros usuarios.
            </p>
            <a href="${appUrl}/es/casos/${caseId}" style="display: inline-block; background: #d44060; color: white; font-weight: 700; padding: 0.75rem 1.5rem; border-radius: 8px; text-decoration: none;">
              Registrar resultado →
            </a>
          </div>
        `,
      });
    }

    console.log(`Follow-up reminder sent for case ${caseId}`);
  },
});

export const weeklyCleanupTask = schedules.task({
  id: "weekly-cleanup",
  cron: "0 9 * * 1",

  run: async () => {
    const cutoff = new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString();
    const result = await sql`
      UPDATE cases SET status = 'ARCHIVED', updated_at = now()
      WHERE status = 'OPEN' AND created_at < ${cutoff}
      RETURNING id
    `;
    console.log(`Archived ${result.length} stale cases`);
    return { archivedCount: result.length };
  },
});

export const recalcTopAdvisors = schedules.task({
  id: "recalc-top-advisors",
  cron: "0 6 * * 0",

  run: async () => {
    const advisors = await sql`
      SELECT u.username, u.name, rep.success_rate, rep.total_outcomes
      FROM user_reputations rep
      JOIN users u ON u.id = rep.user_id
      WHERE rep.total_outcomes >= 3
      ORDER BY rep.success_rate DESC
      LIMIT 10
    `;
    console.log("Top advisors:", advisors.map((a) => ({
      user: (a.name as string) ?? a.username,
      rate: `${Math.round((a.success_rate as number) * 100)}%`,
      total: a.total_outcomes,
    })));
    return { topAdvisors: advisors.length };
  },
});
