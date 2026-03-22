'use server'

import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { sql } from '@/lib/db'
import { revalidatePath } from 'next/cache'
import { z } from 'zod'
import { computeQualityScore, recalcSuccessRate } from '@/lib/ranking'
import type { OutcomeRating } from '@/types'

const submitOutcomeSchema = z.object({
  caseId:              z.string(),
  chosenOption:        z.enum(['A', 'B', 'C', 'OTHER']),
  outcomeRating:       z.enum(['POSITIVE', 'MIXED', 'NEGATIVE']),
  description:         z.string().max(2000).optional(),
  helpfulResponseIds:  z.array(z.string()).max(5),
})

export async function submitOutcome(data: {
  caseId:              string
  chosenOption:        'A' | 'B' | 'C' | 'OTHER'
  outcomeRating:       OutcomeRating
  description?:        string
  helpfulResponseIds:  string[]
}) {
  const session = await getServerSession(authOptions)
  if (!session?.user?.id) throw new Error('No autenticado')

  const validated = submitOutcomeSchema.parse(data)
  const userId    = session.user.id

  const caseRows = await sql`
    SELECT author_id, status FROM cases WHERE id = ${validated.caseId} LIMIT 1
  `
  if (!caseRows[0]) throw new Error('Caso no encontrado')
  if (caseRows[0].author_id !== userId)  throw new Error('Solo el autor del caso puede registrar el resultado')
  if (caseRows[0].status !== 'OPEN')     throw new Error('Este caso ya ha sido cerrado')

  // Get all responses for score recalculation
  const responses = await sql`
    SELECT r.id, r.chosen_option, r.reasoning, r.past_experience,
           r.creator_rating, r.author_id,
           rep.success_rate, rep.positive_outcomes, rep.total_outcomes,
           COUNT(rv.response_id)::int AS vote_count
    FROM responses r
    LEFT JOIN user_reputations rep ON rep.user_id    = r.author_id
    LEFT JOIN response_votes   rv  ON rv.response_id = r.id
    WHERE r.case_id = ${validated.caseId}
    GROUP BY r.id, rep.user_id
  `

  // Create outcome
  const outcomeRows = await sql`
    INSERT INTO outcomes (case_id, chosen_option, outcome_rating, description)
    VALUES (${validated.caseId}, ${validated.chosenOption}, ${validated.outcomeRating}::outcome_rating, ${validated.description ?? null})
    RETURNING id
  `
  const outcomeId = outcomeRows[0].id as string

  // Link helpful responses
  if (validated.helpfulResponseIds.length > 0) {
    for (const responseId of validated.helpfulResponseIds) {
      await sql`
        INSERT INTO outcome_helpful_responses (outcome_id, response_id)
        VALUES (${outcomeId}, ${responseId})
        ON CONFLICT DO NOTHING
      `
    }
  }

  // Mark case as RESOLVED
  await sql`
    UPDATE cases SET status = 'RESOLVED', resolved_at = now(), updated_at = now()
    WHERE id = ${validated.caseId}
  `

  // Update response quality scores + advisor reputations
  const isPositive = validated.outcomeRating === 'POSITIVE'
  for (const response of responses) {
    const outcomeAlignment = (response.chosen_option as string) === validated.chosenOption
    const newScore = computeQualityScore({
      creatorRating:      response.creator_rating as number | null,
      communityVoteCount: response.vote_count     as number,
      advisorSuccessRate: (response.success_rate  as number) ?? 0,
      reasoningLength:    (response.reasoning     as string).length,
      hasPastExperience:  !!response.past_experience,
      outcomeAlignment,
    })

    await sql`UPDATE responses SET quality_score = ${newScore} WHERE id = ${response.id}`

    if (response.author_id && outcomeAlignment) {
      const posOutcomes   = (response.positive_outcomes as number) ?? 0
      const totalOutcomes = (response.total_outcomes    as number) ?? 0
      const newSuccessRate = recalcSuccessRate(posOutcomes, totalOutcomes, isPositive)

      await sql`
        INSERT INTO user_reputations (user_id, positive_outcomes, total_outcomes, success_rate)
        VALUES (${response.author_id}, ${isPositive ? 1 : 0}, 1, ${newSuccessRate})
        ON CONFLICT (user_id) DO UPDATE
        SET positive_outcomes = user_reputations.positive_outcomes + ${isPositive ? 1 : 0},
            total_outcomes    = user_reputations.total_outcomes + 1,
            success_rate      = ${newSuccessRate},
            updated_at        = now()
      `
    }
  }

  revalidatePath(`/es/casos/${validated.caseId}`)
  revalidatePath(`/en/casos/${validated.caseId}`)
  revalidatePath('/es/casos')
  revalidatePath('/en/casos')
}
