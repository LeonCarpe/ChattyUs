'use server'

import { sql } from '@/lib/db'
import { getSession } from '@/lib/auth'
import { z } from 'zod'
import { revalidatePath } from 'next/cache'

const usernameSchema = z.object({
    username: z.string()
        .min(3, 'Mínimo 3 caracteres')
        .max(20, 'Máximo 20 caracteres')
        .regex(/^[a-z0-9_-]+$/, 'Solo minúsculas, números, guiones y guiones bajos'),
})

export async function finishOnboarding(formData: FormData) {
    const session = await getSession()
    if (!session?.user?.id) throw new Error('No autenticado')

    const username = formData.get('username')?.toString().toLowerCase() ?? ''
    const validated = usernameSchema.safeParse({ username })

    if (!validated.success) {
        return { error: validated.error.errors[0]?.message ?? 'Nombre de usuario inválido' }
    }

    try {
        // Check if username already exists
        const conflict = await sql`
      SELECT id FROM users WHERE username = ${username} LIMIT 1
    `
        if (conflict.length > 0) {
            return { error: 'Este nombre de usuario ya está en uso' }
        }

        // Update user
        await sql`
      UPDATE users 
      SET username = ${username}, updated_at = now()
      WHERE id = ${session.user.id}
    `

        // Revalidate paths that might show the username
        revalidatePath('/')

        return { success: true }
    } catch (e) {
        console.error('Error in finishOnboarding:', e)
        return { error: 'Ocurrió un error inesperado' }
    }
}
