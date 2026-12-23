'use client'

import { useActionState } from 'react'
import { useFormStatus } from 'react-dom'
import { completeProfile, type ActionState } from '@/app/actions/auth'

const empty: ActionState = {}

export function WelcomeForm({ next }: { next?: string }) {
  const [state, action] = useActionState(completeProfile, empty)

  return (
    <form action={action} className="mt-8 space-y-5">
      {next && <input type="hidden" name="next" value={next} />}

      <div>
        <label htmlFor="name" className="block font-semibold">
          Your full name
        </label>
        <input
          id="name"
          name="name"
          autoFocus
          required
          maxLength={80}
          autoComplete="name"
          className="field mt-2 text-lg"
        />
      </div>

      {state.error && (
        <p role="alert" className="care-feedback">
          {state.error}
        </p>
      )}

      <Submit />
    </form>
  )
}

function Submit() {
  const status = useFormStatus()
  return (
    <button
      type="submit"
      disabled={status.pending}
      className="care-button w-full"
    >
      {status.pending ? 'Saving…' : 'Continue'}
    </button>
  )
}
