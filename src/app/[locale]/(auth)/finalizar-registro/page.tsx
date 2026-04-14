import { useTranslations } from 'next-intl'
import { finishOnboarding } from '@/lib/actions/onboarding'
import { redirect } from 'next/navigation'
import { getSession } from '@/lib/auth'
import OnboardingForm from './OnboardingForm'

export default async function OnboardingPage() {
    const session = await getSession()

    if (!session) {
        redirect('/iniciar-sesion')
    }

    if (session.user.username) {
        redirect('/')
    }

    return (
        <div className="min-h-[80vh] flex flex-col items-center justify-center px-4">
            <div className="max-w-md w-full bg-white dark:bg-zinc-900 p-8 rounded-2xl shadow-xl border border-zinc-200 dark:border-zinc-800">
                <h1 className="text-2xl font-bold text-center mb-2 bg-gradient-to-r from-blue-600 to-indigo-600 bg-clip-text text-transparent">
                    ¡Casi listo!
                </h1>
                <p className="text-zinc-500 dark:text-zinc-400 text-center mb-8">
                    Elige un nombre de usuario para identificarte en ChattyUS.
                </p>

                <OnboardingForm />
            </div>
        </div>
    )
}
