import { useEffect, useImperativeHandle, useRef, type Ref } from 'react'
import { TURNSTILE_SITE_KEY } from '../../lib/lead'

interface TurnstileApi {
  render(el: HTMLElement, options: Record<string, unknown>): string
  reset(id: string): void
  remove(id: string): void
}

declare global {
  interface Window {
    turnstile?: TurnstileApi
  }
}

let script: Promise<TurnstileApi> | null = null

/** Cloudflare's script, added once for the whole site and only when a form needs it. */
function loadTurnstile(): Promise<TurnstileApi> {
  script ??= new Promise((resolve, reject) => {
    const el = document.createElement('script')
    el.src = 'https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit'
    el.async = true
    el.onload = () => (window.turnstile ? resolve(window.turnstile) : reject(new Error('Turnstile missing')))
    el.onerror = () => {
      script = null
      reject(new Error('Turnstile failed to load'))
    }
    document.head.appendChild(el)
  })
  return script
}

export interface TurnstileHandle {
  /**
   * The token, waiting briefly if the check is still running. Rejects when it
   * cannot finish (blocked script, failed challenge) so the form can say so.
   */
  token(): Promise<string>
  /** Tokens are single-use: called after every submission attempt. */
  reset(): void
}

/**
 * Cloudflare Turnstile, the check the lead endpoint requires.
 *
 * Shown only when Cloudflare needs the visitor to do something
 * ("interaction-only"); otherwise it runs out of sight and the form looks as
 * designed. The live site keeps its submit button disabled until the token
 * arrives. Here the button stays live, and a submit made before the check
 * finishes waits for it, which reads as a slightly longer "Sending".
 */
export function Turnstile({ ref }: { ref: Ref<TurnstileHandle> }) {
  const box = useRef<HTMLDivElement>(null)
  const widget = useRef<string | null>(null)
  const current = useRef<string | null>(null)
  const failed = useRef(false)
  const waiting = useRef<{ resolve: (t: string) => void; reject: (e: Error) => void }[]>([])

  const settle = (token: string | null, error?: Error) => {
    current.current = token
    const queue = waiting.current
    waiting.current = []
    for (const w of queue) {
      if (token) w.resolve(token)
      else if (error) w.reject(error)
      else waiting.current.push(w)
    }
  }

  useEffect(() => {
    if (!TURNSTILE_SITE_KEY) return
    let cancelled = false
    loadTurnstile()
      .then((api) => {
        if (cancelled || !box.current) return
        widget.current = api.render(box.current, {
          sitekey: TURNSTILE_SITE_KEY,
          theme: 'dark',
          size: 'flexible',
          appearance: 'interaction-only',
          callback: (token: string) => {
            failed.current = false
            settle(token)
          },
          'expired-callback': () => settle(null),
          'error-callback': () => {
            failed.current = true
            settle(null, new Error('verification'))
          },
        })
      })
      .catch(() => {
        failed.current = true
        settle(null, new Error('verification'))
      })
    return () => {
      cancelled = true
      if (widget.current) window.turnstile?.remove(widget.current)
      widget.current = null
    }
  }, [])

  useImperativeHandle(ref, () => ({
    token() {
      // No key: nothing to wait for. The endpoint will refuse the lead, which
      // the form reports; the missing key is a deploy setting to fix.
      if (!TURNSTILE_SITE_KEY) return Promise.resolve('')
      if (current.current) return Promise.resolve(current.current)
      if (failed.current) return Promise.reject(new Error('verification'))
      return new Promise<string>((resolve, reject) => {
        waiting.current.push({ resolve, reject })
        // An interactive challenge can take a person a while; anything longer
        // than this is stuck.
        window.setTimeout(() => reject(new Error('verification')), 30_000)
      })
    },
    reset() {
      current.current = null
      failed.current = false
      if (widget.current) window.turnstile?.reset(widget.current)
    },
  }))

  if (!TURNSTILE_SITE_KEY) return null
  return <div ref={box} className="fm-turnstile" />
}
