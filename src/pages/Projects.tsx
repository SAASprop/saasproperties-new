import { lazy } from 'react'
import { PageShell } from '../components/PageShell'
import { ScrollStory } from '../components/scroll-story'
import { WhatsAppButton } from '../components/WhatsAppButton'
import { ProjectsIndex } from '../components/projects/ProjectsIndex'
import { PROJECTS_NAV } from '../lib/content'
import { useProjectsPage } from '../lib/projects-page'
import { ROUTES } from '../lib/routes'
import { useDocumentTitle } from '../lib/useDocumentTitle'

/** Split at the page, because each page has its own chunk to fetch. */
const ProjectsBelowFold = lazy(() => import('../components/ProjectsBelowFold'))

/**
 * Our Projects — every address in one grid.
 *
 * The hero is the shared hero in its inner-page variant, which is the pattern
 * About Us and Contact Us take when they become pages of their own.
 *
 * The grid is rendered with the hero rather than in the lazy chunk: at two-
 * thirds of a screen the hero leaves the top of the grid in view on arrival,
 * and an idle-mounted grid would pop in under the visitor's eye.
 */
export default function Projects() {
  const page = useProjectsPage()
  useDocumentTitle(page.title)

  return (
    <PageShell
      navLinks={PROJECTS_NAV}
      hero={
        <>
          <ScrollStory content={page.hero} />
          <ProjectsIndex />
        </>
      }
      belowFold={<ProjectsBelowFold />}
      floating={<WhatsAppButton />}
      contactTo={ROUTES.contact}
    />
  )
}
