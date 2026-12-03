'use server'

import { signIn } from '@/lib/auth'

export async function signInWithGoogle() {
  await signIn('google', { redirectTo: '/' })
}

export async function signInWithGithub() {
  await signIn('github', { redirectTo: '/' })
}

export async function signInWithCredentials(formData: FormData) {
  await signIn('credentials', {
    email: formData.get('email'),
    password: formData.get('password'),
    redirectTo: '/',
  })
}
