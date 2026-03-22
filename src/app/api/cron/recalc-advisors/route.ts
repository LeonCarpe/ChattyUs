import { NextResponse } from "next/server";
import { sql } from "@/lib/db";

export async function GET(request: Request) {
  const authHeader = request.headers.get("authorization");
  if (authHeader !== `Bearer ${process.env.CRON_SECRET}`) {
    return new NextResponse("Unauthorized", { status: 401 });
  }

  const advisors = await sql`
    SELECT u.username, u.name, rep.success_rate, rep.total_outcomes
    FROM user_reputations rep
    JOIN users u ON u.id = rep.user_id
    WHERE rep.total_outcomes >= 3
    ORDER BY rep.success_rate DESC
    LIMIT 10
  `;

  return NextResponse.json({ topAdvisors: advisors.length });
}
