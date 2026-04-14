'use server'

import { sql } from '@/lib/db'
import { revalidatePath } from 'next/cache'
import { z } from 'zod'
import { computeQualityScore, MAX_RESPONSES_PER_DAY } from '@/lib/ranking'
import { moderateText } from '@/lib/moderation'
import { getSession } from '@/lib/auth'

const submitResponseSchema = z.object({
  caseId:         z.string(),
  reasoning:      z.string().min(80, 'El razonamiento debe tener mínimo 80 caracteres').max(2000),
  pastExperience: z.string().max(1000).optional(),
})

const rateResponseSchema = z.object({
  responseId: z.string(),
  rating:     z.number().int().min(1).max(5),
})

export async function submitResponse(data: {
  caseId:          string
  reasoning:       string
  pastExperience?: string
}) {
  const session = await getSession()
  if (!session?.user?.id) throw new Error('No autenticado')

  const validated = submitResponseSchema.parse(data)
  const userId    = session.user.id

  // ── Rate limit: max responses per day ──
  const dailyCount = await sql`
    SELECT COUNT(*)::int AS cnt FROM responses
    WHERE author_id = ${userId}
      AND created_at > NOW() - INTERVAL '24 hours'
  `
  if (((dailyCount[0]?.cnt as number) ?? 0) >= MAX_RESPONSES_PER_DAY) {
    throw new Error(`Máximo ${MAX_RESPONSES_PER_DAY} consejos por día`)
  }

  const caseRows = await sql`
    SELECT status, response_count, response_cap, author_id FROM cases WHERE id = ${validated.caseId} LIMIT 1
  `
  if (!caseRows[0]) throw new Error('Caso no encontrado')
  const kase = caseRows[0]
  if (kase.status !== 'OPEN')                   throw new Error('Este caso ya está cerrado')
  if (kase.response_count >= kase.response_cap) throw new Error('Este caso ya alcanzó el límite de respuestas')
  if (kase.author_id === userId)                throw new Error('No puedes responder a tu propio caso')

  const dup = await sql`
    SELECT id FROM responses WHERE case_id = ${validated.caseId} AND author_id = ${userId} LIMIT 1
  `
  if (dup.length > 0) throw new Error('Ya respondiste a este caso')

  const modError = moderateText({
    reasoning: validated.reasoning,
    ...(validated.pastExperience ? { pastExperience: validated.pastExperience } : {}),
  })
  if (modError) throw new Error(modError)

  const repRows = await sql`
    SELECT success_rate, total_outcomes FROM user_reputations WHERE user_id = ${userId} LIMIT 1
  `
  const successRate    = (repRows[0]?.success_rate   as number) ?? 0
  const totalOutcomes  = (repRows[0]?.total_outcomes as number) ?? 0

  const initialScore = computeQualityScore({
    creatorRating:        null,
    communityVoteCount:   0,
    advisorSuccessRate:   successRate,
    advisorTotalOutcomes: totalOutcomes,
    reasoningLength:      validated.reasoning.length,
    hasPastExperience:    !!validated.pastExperience,
    outcomeAlignment:     null,
  })

  // Sequential to avoid partial state: if INSERT fails we don't update counters
  const responseRows = await sql`
    INSERT INTO responses (case_id, author_id, reasoning, past_experience, quality_score)
    VALUES (${validated.caseId}, ${userId}, ${validated.reasoning},
            ${validated.pastExperience ?? null}, ${initialScore})
    RETURNING *
  `
  await sql`UPDATE cases SET response_count = response_count + 1 WHERE id = ${validated.caseId}`
  await sql`
    INSERT INTO user_reputations (user_id, advice_count)
    VALUES (${userId}, 1)
    ON CONFLICT (user_id) DO UPDATE
    SET advice_count = user_reputations.advice_count + 1, updated_at = now()
  `

  revalidatePath(`/es/casos/${validated.caseId}`)
  revalidatePath(`/en/casos/${validated.caseId}`)
  return responseRows[0]
}

export async function rateResponse(data: {
  responseId: string
  rating:     number
}) {
  const session = await getSession()
  if (!session?.user?.id) throw new Error('No autenticado')

  const validated = rateResponseSchema.parse(data)
  const userId    = session.user.id

  // Fetch response with vote count and advisor reputation — needed for correct score
  const rows = await sql`
    SELECT r.reasoning, r.past_experience, r.case_id,
           c.author_id AS case_author_id,
           rep.success_rate, rep.total_outcomes,
           COUNT(rv.response_id)::int AS vote_count
    FROM responses r
    JOIN cases c ON c.id = r.case_id
    LEFT JOIN user_reputations rep ON rep.user_id     = r.author_id
    LEFT JOIN response_votes   rv  ON rv.response_id  = r.id AND rv.vote_type = 'quality'
    WHERE r.id = ${validated.responseId}
    GROUP BY r.reasoning, r.past_experience, r.case_id,
             c.author_id, rep.success_rate, rep.total_outcomes
    LIMIT 1
  `
  if (!rows[0]) throw new Error('Respuesta no encontrada')
  const response = rows[0]

  if (response.case_author_id !== userId)
    throw new Error('Solo el autor del caso puede calificar respuestas')

  const newScore = computeQualityScore({
    creatorRating:        validated.rating,
    communityVoteCount:   response.vote_count      as number,
    advisorSuccessRate:   (response.success_rate   as number) ?? 0,
    advisorTotalOutcomes: (response.total_outcomes as number) ?? 0,
    reasoningLength:      (response.reasoning      as string).length,
    hasPastExperience:    !!response.past_experience,
    outcomeAlignment:     null,
  })

  await sql`
    UPDATE responses
    SET creator_rating = ${validated.rating},
        quality_score  = ${newScore},
        updated_at     = now()
    WHERE id = ${validated.responseId}
  `
  revalidatePath(`/es/casos/${response.case_id}`)
  revalidatePath(`/en/casos/${response.case_id}`)
}

export async function voteResponseQuality(responseId: string) {
  const session = await getSession()
  if (!session?.user?.id) throw new Error('No autenticado')
  const userId = session.user.id

  const existing = await sql`
    SELECT response_id FROM response_votes
    WHERE response_id = ${responseId} AND user_id = ${userId}
    LIMIT 1
  `

  if (existing.length > 0) {
    await sql`DELETE FROM response_votes WHERE response_id = ${responseId} AND user_id = ${userId}`
  } else {
    await sql`
      INSERT INTO response_votes (response_id, user_id, vote_type)
      VALUES (${responseId}, ${userId}, 'quality')
      ON CONFLICT DO NOTHING
    `
  }

  const rows = await sql`
    SELECT r.*, rep.success_rate, rep.total_outcomes,
           COUNT(rv.response_id)::int AS vote_count
    FROM responses r
    LEFT JOIN user_reputations rep ON rep.user_id    = r.author_id
    LEFT JOIN response_votes   rv  ON rv.response_id = r.id AND rv.vote_type = 'quality'
    WHERE r.id = ${responseId}
    GROUP BY r.id, rep.success_rate, rep.total_outcomes
    LIMIT 1
  `
  if (rows[0]) {
    const r = rows[0]
    const newScore = computeQualityScore({
      creatorRating:        r.creator_rating  as number | null,
      communityVoteCount:   r.vote_count      as number,
      advisorSuccessRate:   (r.success_rate   as number) ?? 0,
      advisorTotalOutcomes: (r.total_outcomes as number) ?? 0,
      reasoningLength:      (r.reasoning      as string).length,
      hasPastExperience:    !!r.past_experience,
      outcomeAlignment:     null,
    })
    await sql`UPDATE responses SET quality_score = ${newScore} WHERE id = ${responseId}`
    revalidatePath(`/es/casos/${r.case_id}`)
    revalidatePath(`/en/casos/${r.case_id}`)
  }

  return { voted: existing.length === 0 }
}

export async function flagResponse(responseId: string) {
  const session = await getSession()
  if (!session?.user?.id) throw new Error('No autenticado')
  const userId = session.user.id

  await sql`
    INSERT INTO response_votes (response_id, user_id, vote_type)
    VALUES (${responseId}, ${userId}, 'spam')
    ON CONFLICT (response_id, user_id) DO UPDATE SET vote_type = 'spam'
  `

  const countRows = await sql`
    SELECT COUNT(*)::int AS cnt FROM response_votes
    WHERE response_id = ${responseId} AND vote_type = 'spam'
  `
  if (((countRows[0]?.cnt as number) ?? 0) >= 3) {
    await sql`UPDATE responses SET is_flagged = true WHERE id = ${responseId}`
  }

  const respRows = await sql`SELECT case_id FROM responses WHERE id = ${responseId} LIMIT 1`
  if (respRows[0]) {
    revalidatePath(`/es/casos/${respRows[0].case_id}`)
    revalidatePath(`/en/casos/${respRows[0].case_id}`)
  }
}
