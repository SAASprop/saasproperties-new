/** Build-time settings, read from the environment by Vite. All optional. */
interface ImportMetaEnv {
  /** Where the lead forms post: "/api/salesforce" on Cloudflare Pages. Unset, forms open an email draft. */
  readonly VITE_LEAD_ENDPOINT?: string
  /** Cloudflare Turnstile site key; must list the site's hostname in the Turnstile dashboard. */
  readonly VITE_TURNSTILE_SITE_KEY?: string
  /** The path the site is served from (set by the deploy workflow). */
  readonly VITE_BASE?: string
}
