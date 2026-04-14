'use server'

import { sql } from '@/lib/db'
import { revalidatePath } from 'next/cache'
import { z } from 'zod'
import { getSession } from '@/lib/auth'

const updateProfileSchema = z.object({
  name:     z.string().min(2).max(60).optional(),
  username: z.string().min(3).max(30).regex(/^[a-z0-9_-]+$/, 'Solo letras minúsculas, números, - y _').optional(),
  bio:      z.string().max(280).optional(),
})

export async function getCurrentUser() {
  const session = await getSession()
  if (!session?.user?.id) return null

  const rows = await sql`
    SELECT u.*,
           rep.advice_count, rep.positive_outcomes, rep.total_outcomes,
           rep.success_rate, rep.expertise_tags, rep.advisory_style,
           (SELECT COUNT(*)::int FROM cases     WHERE author_id = u.id) AS case_count,
           (SELECT COUNT(*)::int FROM responses WHERE author_id = u.id) AS response_count
    FROM users u
    LEFT JOIN user_reputations rep ON rep.user_id = u.id
    WHERE u.id = ${session.user.id}
    LIMIT 1
  `
  return rows[0] ?? null
}

export async function updateProfile(formData: FormData) {
  const session = await getSession()
  if (!session?.user?.id) throw new Error('No autenticado')

  const raw = {
    name:     formData.get('name')?.toString(),
    username: formData.get('username')?.toString(),
    bio:      formData.get('bio')?.toString(),
  }

  const data = updateProfileSchema.parse(raw)

  if (data.username) {
    const conflict = await sql`
      SELECT id FROM users WHERE username = ${data.username} AND id != ${session.user.id} LIMIT 1
    `
    if (conflict.length > 0) throw new Error('Ese nombre de usuario ya está en uso')
  }

  await sql`
    UPDATE users
    SET name       = COALESCE(${data.name ?? null}, name),
        username   = COALESCE(${data.username ?? null}, username),
        bio        = COALESCE(${data.bio ?? null}, bio),
        updated_at = now()
    WHERE id = ${session.user.id}
  `

  if (data.username) revalidatePath(`/perfil/${data.username}`)
}

export async function getUserByUsername(username: string) {
  const rows = await sql`
    SELECT u.*,
           rep.advice_count, rep.positive_outcomes, rep.total_outcomes,
           rep.success_rate, rep.expertise_tags, rep.advisory_style,
           (SELECT COUNT(*)::int FROM cases     WHERE author_id = u.id) AS case_count,
           (SELECT COUNT(*)::int FROM responses WHERE author_id = u.id) AS response_count
    FROM users u
    LEFT JOIN user_reputations rep ON rep.user_id = u.id
    WHERE u.username = ${username}
    LIMIT 1
  `
  return rows[0] ?? null
}

export async function getTopAdvisors(limit = 20) {
  const rows = await sql`
    SELECT u.id, u.username, u.name, u.image_url,
           rep.advice_count, rep.expertise_tags, rep.advisory_style,
           ROUND(AVG(r.creator_rating)::numeric, 1) AS avg_rating,
           COUNT(r.creator_rating)::int              AS rated_count
    FROM user_reputations rep
    JOIN users u ON u.id = rep.user_id
    LEFT JOIN responses r ON r.author_id = rep.user_id AND r.creator_rating IS NOT NULL
    WHERE rep.advice_count >= 1 AND u.username IS NOT NULL
    GROUP BY u.id, u.username, u.name, u.image_url,
             rep.advice_count, rep.expertise_tags, rep.advisory_style
    ORDER BY AVG(r.creator_rating) DESC NULLS LAST, rep.advice_count DESC
    LIMIT ${limit}
  `
  return rows
}
