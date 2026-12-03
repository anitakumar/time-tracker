import { signInWithGoogle, signInWithGithub } from '@/lib/auth-actions'

export function OAuthButtons() {
  return (
    <div className="flex flex-col gap-2">
      <form action={signInWithGoogle}>
        <button type="submit" className="w-full rounded border px-3 py-2 text-sm">
          Continue with Google
        </button>
      </form>
      <form action={signInWithGithub}>
        <button type="submit" className="w-full rounded border px-3 py-2 text-sm">
          Continue with GitHub
        </button>
      </form>
    </div>
  )
}
