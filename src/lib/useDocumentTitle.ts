import { useEffect } from 'react'

/**
 * Set the browser tab's title for the page on screen.
 *
 * index.html carries one <title> for every route, so without this each page —
 * the home page included — was titled "Reem Eleven — SAAS Properties": wrong in
 * the tab, in the history list and in a bookmark.
 */
export function useDocumentTitle(title: string) {
  useEffect(() => {
    document.title = title
  }, [title])
}
