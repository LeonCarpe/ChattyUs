'use server'

import { sql } from '@/lib/db'
import { revalidatePath } from 'next/cache'
import { redirect } from 'next/navigation'
import { z } from 'zod'
import { getLocale } from 'next-intl/server'
import { moderateText } from '@/lib/moderation'
import { getSession } from '@/lib/auth'
import { MAX_CASES_PER_DAY } from '@/lib/ranking'
import type { CaseCategory, CaseStatus, CaseWithAuthor, Locale } from '@/types'

const createCaseSchema = z.object({
  title:            z.string().min(10, 'Mínimo 10 caracteres').max(120, 'Máximo 120 caracteres'),
  context:          z.string().min(100, 'El contexto debe tener mínimo 100 caracteres').max(3000),
  category:         z.enum(['COMMUNICATION', 'JEALOUSY', 'TRUST', 'BREAKUP', 'INFIDELITY', 'DISTANCE', 'FAMILY', 'INTIMACY', 'OTHER']),
  relationshipType: z.enum(['DATING', 'LONG_TERM', 'MARRIED', 'SEPARATED', 'OTHER']),
  duration:         z.string().max(60).optional(),
  isAnonymous:      z.boolean().default(false),
})

export async function createCase(formData: FormData | Record<string, unknown>) {
  const session = await getSession()
  if (!session?.user?.id) throw new Error('No autenticado')

  const locale = (await getLocale()) as Locale
  const raw  = formData instanceof FormData ? Object.fromEntries(formData.entries()) : formData
  const data = createCaseSchema.parse({
    ...raw,
    isAnonymous: raw['isAnonymous'] === true || raw['isAnonymous'] === 'on',
  })

  const modError = moderateText({ title: data.title, context: data.context })
  if (modError) throw new Error(modError)

  // ── Rate limit: max cases per day ──
  const dailyCount = await sql`
    SELECT COUNT(*)::int AS cnt FROM cases
    WHERE author_id = ${session.user.id}
      AND created_at > NOW() - INTERVAL '24 hours'
  `
  if (((dailyCount[0]?.cnt as number) ?? 0) >= MAX_CASES_PER_DAY) {
    throw new Error(`Máximo ${MAX_CASES_PER_DAY} casos por día`)
  }

  const rows = await sql`
    INSERT INTO cases (author_id, title, context, category, relationship_type,
                       duration, is_anonymous, language)
    VALUES (
      ${session.user.id},
      ${data.title},
      ${data.context},
      ${data.category}::case_category,
      ${data.relationshipType}::relationship_type,
      ${data.duration ?? null},
      ${data.isAnonymous},
      ${locale}
    )
    RETURNING id
  `
  const caseId = rows[0].id as string

  revalidatePath(`/${locale}/casos`)
  redirect(`/${locale}/casos/${caseId}`)
}

export async function getCases({
  category,
  status   = 'OPEN',
  page     = 1,
  pageSize = 12,
  language = 'es',
}: {
  category?: CaseCategory
  status?:   CaseStatus
  page?:     number
  pageSize?: number
  language?: Locale
}) {
  const offset = (page - 1) * pageSize

  const [rows, countRows] = await Promise.all([
    category
      ? sql`
          SELECT c.*, u.id AS u_id, u.username, u.name AS u_name, u.image_url,
                 o.outcome_rating, o.chosen_option AS outcome_option
          FROM cases c
          LEFT JOIN users u    ON c.author_id = u.id
          LEFT JOIN outcomes o ON o.case_id = c.id
          WHERE c.status   = ${status}::case_status
            AND c.category = ${category}::case_category
            AND c.language = ${language}
          ORDER BY c.created_at DESC
          LIMIT ${pageSize} OFFSET ${offset}
        `
      : sql`
          SELECT c.*, u.id AS u_id, u.username, u.name AS u_name, u.image_url,
                 o.outcome_rating, o.chosen_option AS outcome_option
          FROM cases c
          LEFT JOIN users u    ON c.author_id = u.id
          LEFT JOIN outcomes o ON o.case_id = c.id
          WHERE c.status   = ${status}::case_status
            AND c.language = ${language}
          ORDER BY c.created_at DESC
          LIMIT ${pageSize} OFFSET ${offset}
        `,
    category
      ? sql`
          SELECT COUNT(*)::int AS total FROM cases
          WHERE status   = ${status}::case_status
            AND category = ${category}::case_category
            AND language = ${language}
        `
      : sql`
          SELECT COUNT(*)::int AS total FROM cases
          WHERE status   = ${status}::case_status
            AND language = ${language}
        `,
  ])

  const cases: CaseWithAuthor[] = rows.map((r: any) => ({
    id:                r.id,
    author_id:         r.author_id,
    title:             r.title,
    context:           r.context,
    category:          r.category,
    relationship_type: r.relationship_type,
    duration:          r.duration,
    option_a:          r.option_a,
    option_b:          r.option_b,
    option_c:          r.option_c,
    is_anonymous:      r.is_anonymous,
    status:            r.status,
    response_count:    r.response_count,
    response_cap:      r.response_cap,
    language:          r.language ?? 'es',
    created_at:        r.created_at,
    updated_at:        r.updated_at,
    resolved_at:       r.resolved_at,
    followup_sent_at:  r.followup_sent_at,
    author:            r.u_id ? { id: r.u_id, username: r.username, name: r.u_name, image_url: r.image_url } : null,
    outcome_rating:    r.outcome_rating ?? null,
    outcome_option:    r.outcome_option ?? null,
  }))

  const total = (countRows[0]?.total as number) ?? 0
  return { cases, total, page, pageSize, totalPages: Math.ceil(total / pageSize) }
}

export async function getCaseById(id: string) {
  const caseRows = await sql`
    SELECT c.*, u.id AS u_id, u.username, u.name AS u_name, u.image_url
    FROM cases c
    LEFT JOIN users u ON c.author_id = u.id
    WHERE c.id = ${id}
    LIMIT 1
  `

  if (!caseRows[0]) return null

  const [responseRows, outcomeRows, countsRow] = await Promise.all([
    sql`
      SELECT r.id, r.case_id, r.author_id, r.chosen_option, r.reasoning, r.past_experience,
             r.quality_score, r.creator_rating, r.is_flagged, r.created_at, r.updated_at,
             u.id AS u_id, u.username, u.name AS u_name, u.image_url,
             rep.success_rate, rep.advice_count, rep.expertise_tags, rep.advisory_style,
             COUNT(rv.response_id)::int AS vote_count
      FROM responses r
      LEFT JOIN users u              ON r.author_id = u.id
      LEFT JOIN user_reputations rep ON rep.user_id  = r.author_id
      LEFT JOIN response_votes rv    ON rv.response_id = r.id
      WHERE r.case_id = ${id} AND r.is_flagged = false
      GROUP BY r.id, r.case_id, r.author_id, r.chosen_option, r.reasoning, r.past_experience,
               r.quality_score, r.creator_rating, r.is_flagged, r.created_at, r.updated_at,
               u.id, u.username, u.name, u.image_url,
               rep.success_rate, rep.advice_count, rep.expertise_tags, rep.advisory_style
      ORDER BY r.quality_score DESC
    `.catch(() => [] as any[]),
    sql`
      SELECT o.id, o.case_id, o.chosen_option, o.outcome_rating, o.description, o.submitted_at,
             COALESCE(
               array_agg(ohr.response_id) FILTER (WHERE ohr.response_id IS NOT NULL),
               ARRAY[]::text[]
             ) AS helpful_response_ids
      FROM outcomes o
      LEFT JOIN outcome_helpful_responses ohr ON ohr.outcome_id = o.id
      WHERE o.case_id = ${id}
      GROUP BY o.id
      LIMIT 1
    `.catch(() => [] as any[]),
    sql`
      SELECT
        (SELECT COUNT(*) FROM bookmarks    WHERE case_id = ${id})::int AS bookmark_count,
        (SELECT COUNT(*) FROM case_follows WHERE case_id = ${id})::int AS follower_count
    `.catch(() => [{ bookmark_count: 0, follower_count: 0 }] as any[]),
  ])

  const c = caseRows[0]

  return {
    id:                c.id,
    author_id:         c.author_id,
    title:             c.title,
    context:           c.context,
    category:          c.category,
    relationship_type: c.relationship_type,
    duration:          c.duration,
    option_a:          c.option_a,
    option_b:          c.option_b,
    option_c:          c.option_c,
    is_anonymous:      c.is_anonymous,
    status:            c.status,
    response_count:    c.response_count,
    response_cap:      c.response_cap,
    language:          (c.language ?? 'es') as Locale,
    created_at:        c.created_at,
    updated_at:        c.updated_at,
    resolved_at:       c.resolved_at,
    followup_sent_at:  c.followup_sent_at,
    author: c.u_id ? { id: c.u_id, username: c.username, name: c.u_name, image_url: c.image_url } : null,
    responses: responseRows.map((r: any) => ({
      id:              r.id,
      case_id:         r.case_id,
      author_id:       r.author_id,
      chosen_option:   r.chosen_option,
      reasoning:       r.reasoning,
      past_experience: r.past_experience,
      quality_score:   r.quality_score,
      helpfulness:     r.helpfulness,
      clarity:         r.clarity,
      relevance:       r.relevance,
      creator_rating:  r.creator_rating,
      is_flagged:      r.is_flagged,
      created_at:      r.created_at,
      updated_at:      r.updated_at,
      vote_count:      r.vote_count,
      author: r.u_id ? {
        id:             r.u_id,
        username:       r.username,
        name:           r.u_name,
        image_url:      r.image_url,
        success_rate:   r.success_rate  ?? 0,
        advice_count:   r.advice_count  ?? 0,
        expertise_tags: r.expertise_tags ?? [],
        advisory_style: r.advisory_style ?? null,
      } : null,
    })),
    outcome: outcomeRows[0] ? {
      id:                   outcomeRows[0].id,
      case_id:              outcomeRows[0].case_id,
      chosen_option:        outcomeRows[0].chosen_option,
      outcome_rating:       outcomeRows[0].outcome_rating,
      description:          outcomeRows[0].description,
      submitted_at:         outcomeRows[0].submitted_at,
      helpful_response_ids: (outcomeRows[0].helpful_response_ids ?? []).filter(Boolean),
    } : null,
    bookmark_count: (countsRow[0]?.bookmark_count as number) ?? 0,
    follower_count: (countsRow[0]?.follower_count as number) ?? 0,
  }
}

export async function isBookmarked(caseId: string): Promise<boolean> {
  const session = await getSession()
  if (!session?.user?.id) return false
  const rows = await sql`
    SELECT 1 FROM bookmarks WHERE user_id = ${session.user.id} AND case_id = ${caseId} LIMIT 1
  `
  return rows.length > 0
}

export async function toggleBookmark(caseId: string) {
  const session = await getSession()
  if (!session?.user?.id) throw new Error('No autenticado')
  const userId = session.user.id

  const existing = await sql`
    SELECT user_id FROM bookmarks WHERE user_id = ${userId} AND case_id = ${caseId} LIMIT 1
  `
  if (existing.length > 0) {
    await sql`DELETE FROM bookmarks WHERE user_id = ${userId} AND case_id = ${caseId}`
  } else {
    await sql`INSERT INTO bookmarks (user_id, case_id) VALUES (${userId}, ${caseId})`
  }
  revalidatePath(`/es/casos/${caseId}`)
  revalidatePath(`/en/casos/${caseId}`)
  return { bookmarked: existing.length === 0 }
}

export async function toggleFollowCase(caseId: string) {
  const session = await getSession()
  if (!session?.user?.id) throw new Error('No autenticado')
  const userId = session.user.id

  const existing = await sql`
    SELECT user_id FROM case_follows WHERE user_id = ${userId} AND case_id = ${caseId} LIMIT 1
  `
  if (existing.length > 0) {
    await sql`DELETE FROM case_follows WHERE user_id = ${userId} AND case_id = ${caseId}`
  } else {
    await sql`INSERT INTO case_follows (user_id, case_id) VALUES (${userId}, ${caseId})`
  }
  revalidatePath(`/es/casos/${caseId}`)
  revalidatePath(`/en/casos/${caseId}`)
  return { following: existing.length === 0 }
}
