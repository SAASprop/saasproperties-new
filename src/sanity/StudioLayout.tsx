import React from "react";
import type { LayoutProps } from "sanity";
import { createGlobalStyle } from "styled-components";
import { shadcn } from "./theme";

// Finishing touches the legacy theme cannot express, using the shadcn
// tokens from theme.ts: font smoothing, selection, scrollbars, desk list
// items (radius, hover, open and selected colours, icon colour) and a
// rounded black Publish button.
const StudioGlobalStyle = createGlobalStyle`
  html,
  body {
    -webkit-font-smoothing: antialiased;
    -moz-osx-font-smoothing: grayscale;
    text-rendering: optimizeLegibility;
  }

  ::selection {
    background: rgba(23, 23, 23, 0.12);
  }

  * {
    scrollbar-width: thin;
    scrollbar-color: ${shadcn.border} transparent;
  }

  /*
  Icons follow the text colour of the card they sit in: --foreground on a
  plain item, --primary-foreground on a selected one.
  */
  [data-testid="Media"] svg {
    color: var(--card-fg-color) !important;
  }

  /*
  Desk list items (Properties, Blogs, Settings, and the documents in each
  list). Sanity marks the item whose pane has focus data-selected, and an
  item whose pane is open while a later pane has focus data-pressed.
  */
  [data-testid^="pane-item-"] {
    border-radius: ${shadcn.radius - 2}px !important; /* --radius-md */
    transition:
      background-color 120ms ease,
      color 120ms ease;
  }

  /* Hover: --accent */
  [data-testid^="pane-item-"]:not([data-selected]):not([data-pressed]):hover {
    --card-bg-color: ${shadcn.accent} !important;
    --card-fg-color: ${shadcn.primary} !important;
    background-color: ${shadcn.accent} !important;
  }

  /* Open, focus in a later pane: --accent, so the trail stays visible */
  [data-testid^="pane-item-"][data-pressed]:not([data-selected]) {
    --card-bg-color: ${shadcn.accent} !important;
    --card-fg-color: ${shadcn.primary} !important;
    --card-muted-fg-color: ${shadcn.mutedForeground} !important;
    background-color: ${shadcn.accent} !important;
    font-weight: 500;
  }

  /* Selected: --primary with --primary-foreground text and icon */
  [data-testid^="pane-item-"][data-selected] {
    --card-bg-color: ${shadcn.primary} !important;
    --card-fg-color: ${shadcn.primaryForeground} !important;
    --card-muted-fg-color: ${shadcn.ring} !important;
    --card-icon-color: ${shadcn.primaryForeground} !important;
    background-color: ${shadcn.primary} !important;
    color: ${shadcn.primaryForeground} !important;
  }

  /* Publish: black, slightly rounded, soft shadow, lighter on hover */
  [data-testid="action-publish"] {
    border-radius: ${shadcn.radius - 2}px !important;
    box-shadow:
      0 1px 2px rgba(0, 0, 0, 0.16),
      inset 0 1px 0 rgba(255, 255, 255, 0.1);
    transition:
      background-color 150ms ease,
      box-shadow 150ms ease,
      transform 80ms ease;
  }
  [data-testid="action-publish"]:not(:disabled):hover {
    background-color: rgba(23, 23, 23, 0.9) !important; /* primary/90 */
    box-shadow:
      0 2px 6px rgba(0, 0, 0, 0.18),
      inset 0 1px 0 rgba(255, 255, 255, 0.12);
  }
  [data-testid="action-publish"]:not(:disabled):active {
    transform: translateY(0.5px);
  }
  [data-testid="action-publish"]:disabled {
    box-shadow: none;
  }
`;

export function StudioLayout(props: LayoutProps) {
  return (
    <>
      <StudioGlobalStyle />
      {props.renderDefault(props)}
    </>
  );
}

export default StudioLayout;
