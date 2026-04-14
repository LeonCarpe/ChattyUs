'use client'

import { useState } from 'react'
import { finishOnboarding } from '@/lib/actions/onboarding'
import { useRouter } from 'next/navigation'
import { useSession } from 'next-auth/react'

export default function OnboardingForm() {
    const [loading, setLoading] = useState(false)
    const [error, setError] = useState<string | null>(null)
    const router = useRouter()
    const { update } = useSession()

    async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
        e.preventDefault()
        setLoading(true)
        setError(null)

        const formData = new FormData(e.currentTarget)
        const username = formData.get('username')?.toString().toLowerCase()
        const result = await finishOnboarding(formData)

        if (result?.error) {
            setError(result.error)
            setLoading(false)
        } else {
            // Update the local session so middleware and UI reflect the new username
            await update({ username })

            router.refresh()
            router.push('/')
        }
    }

    return (
        <form onSubmit={handleSubmit} className="space-y-6">
            <div>
                <label htmlFor="username" className="block text-sm font-medium mb-2">
                    Nombre de usuario
                </label>
                <div className="relative">
                    <span className="absolute left-4 top-1/2 -translate-y-1/2 text-zinc-400 font-mono">@</span>
                    <input
                        id="username"
                        name="username"
                        type="text"
                        required
                        autoFocus
                        disabled={loading}
                        className="w-full pl-9 pr-4 py-3 bg-zinc-50 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 rounded-xl focus:ring-2 focus:ring-blue-500 transition-all outline-none font-mono"
                        placeholder="ejemplo-usuario"
                    />
                </div>
                {error && (
                    <p className="mt-2 text-sm text-red-500 font-medium">
                        {error}
                    </p>
                )}
            </div>

            <button
                type="submit"
                disabled={loading}
                className="w-full py-4 bg-zinc-900 dark:bg-zinc-100 text-white dark:text-zinc-900 rounded-xl font-bold hover:scale-[1.02] active:scale-95 transition-all disabled:opacity-50 disabled:hover:scale-100"
            >
                {loading ? 'Guardando...' : 'Completar registro'}
            </button>
        </form>
    )
}
