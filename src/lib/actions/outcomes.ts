'use server'

import { sql } from '@/lib/db'
import { revalidatePath } from 'next/cache'
import { z } from 'zod'
import { computeQualityScore } from '@/lib/ranking'
import { getSession } from '@/lib/auth'
import type { OutcomeRating } from '@/types'

const submitOutcomeSchema = z.object({
  caseId:             z.string(),
  outcomeRating:      z.enum(['POSITIVE', 'MIXED', 'NEGATIVE']),
  description:        z.string().max(2000).optional(),
  helpfulResponseIds: z.array(z.string()).max(5),
})

export async function submitOutcome(data: {
  caseId:             string
  outcomeRating:      OutcomeRating
  description?:       string
  helpfulResponseIds: string[]
}) {
  const session = await getSession()
  if (!session?.user?.id) throw new Error('No autenticado')

  const validated = submitOutcomeSchema.parse(data)
  const userId    = session.user.id

  const caseRows = await sql`
    SELECT author_id, status FROM cases WHERE id = ${validated.caseId} LIMIT 1
  `
  if (!caseRows[0]) throw new Error('Caso no encontrado')
  if (caseRows[0].author_id !== userId) throw new Error('Solo el autor del caso puede registrar el resultado')
  if (caseRows[0].status !== 'OPEN')    throw new Error('Este caso ya ha sido cerrado')

  // Fetch all responses with full reputation data for score recalculation
  const responses = await sql`
    SELECT r.id, r.reasoning, r.past_experience,
           r.creator_rating, r.author_id,
           rep.success_rate, rep.total_outcomes,
           COUNT(rv.response_id)::int AS vote_count
    FROM responses r
    LEFT JOIN user_reputations rep ON rep.user_id    = r.author_id
    LEFT JOIN response_votes   rv  ON rv.response_id = r.id AND rv.vote_type = 'quality'
    WHERE r.case_id = ${validated.caseId}
    GROUP BY r.id, rep.user_id, rep.success_rate, rep.total_outcomes
  `

  // ── Critical section: insert outcome → link responses → resolve case ──
  // Sequential to ensure consistency: if any step fails we stop before resolving.
  const outcomeRows = await sql`
    INSERT INTO outcomes (case_id, outcome_rating, description)
    VALUES (${validated.caseId}, ${validated.outcomeRating}::outcome_rating, ${validated.description ?? null})
    RETURNING id
  `
  const outcomeId = outcomeRows[0].id as string

  for (const responseId of validated.helpfulResponseIds) {
    await sql`
      INSERT INTO outcome_helpful_responses (outcome_id, response_id)
      VALUES (${outcomeId}, ${responseId})
      ON CONFLICT DO NOTHING
    `
  }

  await sql`
    UPDATE cases SET status = 'RESOLVED', resolved_at = now(), updated_at = now()
    WHERE id = ${validated.caseId}
  `

  // ── Recalculate quality scores with updated signals ──
  for (const response of responses) {
    const newScore = computeQualityScore({
      creatorRating:        response.creator_rating  as number | null,
      communityVoteCount:   response.vote_count      as number,
      advisorSuccessRate:   (response.success_rate   as number) ?? 0,
      advisorTotalOutcomes: (response.total_outcomes as number) ?? 0,
      reasoningLength:      (response.reasoning      as string).length,
      hasPastExperience:    !!response.past_experience,
      outcomeAlignment:     null,
    })
    await sql`UPDATE responses SET quality_score = ${newScore} WHERE id = ${response.id}`
  }

  // ── Update advisor reputations for helpful response authors ──
  if (validated.helpfulResponseIds.length > 0) {
    const isPositive = validated.outcomeRating === 'POSITIVE'

    const helpfulAuthors = await sql`
      SELECT DISTINCT author_id FROM responses
      WHERE id = ANY(${validated.helpfulResponseIds}::text[])
        AND author_id IS NOT NULL
    `

    for (const { author_id } of helpfulAuthors) {
      await sql`
        INSERT INTO user_reputations (user_id, advice_count, positive_outcomes, total_outcomes, success_rate)
        VALUES (
          ${author_id as string}, 1,
          ${isPositive ? 1 : 0}, 1,
          ${isPositive ? 1.0 : 0.0}
        )
        ON CONFLICT (user_id) DO UPDATE SET
          total_outcomes    = user_reputations.total_outcomes + 1,
          positive_outcomes = user_reputations.positive_outcomes + ${isPositive ? 1 : 0},
          success_rate      = (user_reputations.positive_outcomes + ${isPositive ? 1 : 0})::float
                              / (user_reputations.total_outcomes + 1),
          updated_at        = now()
      `
    }
  }

  revalidatePath(`/es/casos/${validated.caseId}`)
  revalidatePath(`/en/casos/${validated.caseId}`)
  revalidatePath('/es/casos')
  revalidatePath('/en/casos')
  revalidatePath('/es/asesores')
  revalidatePath('/en/asesores')
}
