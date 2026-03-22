import { NextResponse } from "next/server";
import { sql } from "@/lib/db";

export async function GET(request: Request) {
  const authHeader = request.headers.get("authorization");
  if (authHeader !== `Bearer ${process.env.CRON_SECRET}`) {
    return new NextResponse("Unauthorized", { status: 401 });
  }

  const cutoff = new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString();
  const result = await sql`
    UPDATE cases SET status = 'ARCHIVED', updated_at = now()
    WHERE status = 'OPEN' AND created_at < ${cutoff}
    RETURNING id
  `;

  return NextResponse.json({ archivedCount: result.length });
}
