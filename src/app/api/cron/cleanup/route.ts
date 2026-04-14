import { NextResponse } from "next/server";
import { sql } from "@/lib/db";
import { isCronAuthorized } from "@/lib/cron-auth";
import { CRON_CLEANUP_MIN_AGE_DAYS } from "@/lib/ranking";

export async function GET(request: Request) {
  if (!isCronAuthorized(request)) {
    return new NextResponse("Unauthorized", { status: 401 });
  }

  const cutoffMs = CRON_CLEANUP_MIN_AGE_DAYS * 24 * 60 * 60 * 1000;
  const cutoff = new Date(Date.now() - cutoffMs).toISOString();
  const result = await sql`
    UPDATE cases SET status = 'ARCHIVED', updated_at = now()
    WHERE status = 'OPEN' AND created_at < ${cutoff}
    RETURNING id
  `;

  return NextResponse.json({ archivedCount: result.length });
}
