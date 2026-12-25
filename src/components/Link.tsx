import { useCallback, type MouseEvent, type ReactNode } from 'react'
import { href, navigate } from '../lib/router'

/**
 * A link: internal, or to another website.
 *
 * A real anchor, so it keeps the middle-click, the context menu, "open in new
 * tab" and the status-bar preview that a click handler on a div throws away.
 * For an internal path the handler only takes over the plain left click. A full
 * URL (a property with its own website) opens in a new tab, so the visitor
 * keeps this site open behind it.
 */
export function Link({
  to,
  hash,
  className,
  children,
  onNavigate,
  ...rest
}: {
  to: string
  hash?: string
  className?: string
  children: ReactNode
  /** Runs before the navigation — used to close the mobile menu. */
  onNavigate?: () => void
} & Omit<React.AnchorHTMLAttributes<HTMLAnchorElement>, 'href' | 'onClick'>) {
  const onClick = useCallback(
    (event: MouseEvent<HTMLAnchorElement>) => {
      // Anything but an unmodified left click belongs to the browser.
      if (event.defaultPrevented) return
      if (event.button !== 0) return
      if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return

      event.preventDefault()
      onNavigate?.()
      navigate(to, { hash })
    },
    [to, hash, onNavigate],
  )

  if (/^https?:\/\//.test(to)) {
    return (
      <a
        href={to}
        target="_blank"
        rel="noopener noreferrer"
        className={className}
        onClick={() => onNavigate?.()}
        {...rest}
      >
        {children}
      </a>
    )
  }

  return (
    <a href={href(to) + (hash ? `#${hash}` : '')} className={className} onClick={onClick} {...rest}>
      {children}
    </a>
  )
}
