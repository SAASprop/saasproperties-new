# Claude Project setup — SAAS Properties site

Everything needed to stand up a Claude Project for this codebase. Three steps.

## 1. Create the project

On [claude.ai](https://claude.ai) → **Projects** → **Create project**.

| Field | Value |
| --- | --- |
| Name | `SAAS Properties — Website` |
| Description | `The SAAS Properties marketing site: a React/Vite/GSAP static site on GitHub Pages. Company home page plus the Reem Eleven property page.` |

## 2. Set the custom instructions

Open **Set project instructions** and paste the whole of
[`project-instructions.md`](project-instructions.md). Do not paste the file's
top-level heading — start at "You are working on…".

## 3. Upload the knowledge files

Add all seven files in [`knowledge/`](knowledge/) to the project's knowledge:

| File | Answers |
| --- | --- |
| `01-orientation.md` | What is this, what is the stack, how do I run it |
| `02-architecture.md` | Where does code live, how do the two pages compose |
| `03-design-system.md` | Colours, type, spacing, the shared utilities |
| `04-motion.md` | The GSAP patterns, the reveal gate, reduced motion |
| `05-content-model.md` | Where copy and assets live, how to add a property |
| `06-build-deploy.md` | Vite base, GitHub Pages routing, performance budget |
| `07-state-and-backlog.md` | What is real, what is placeholder, what is outstanding |

## Keeping it current

`07-state-and-backlog.md` is the one that rots. Re-generate it after any
significant change — ask Claude Code: *"refresh
claude-project/knowledge/07-state-and-backlog.md against the current tree"*.

The others only change when the architecture does.

## A note on the repo README

The root [`README.md`](../README.md) predates several rewrites. It still lists
React Router and hls.js (neither is a dependency any more), says the Vite `base`
is hardcoded (it comes from `VITE_BASE` now), and says all content lives in
`src/lib/content.ts` (it is split across three files). Treat the knowledge files
here as the accurate description; the root README needs its own pass.
