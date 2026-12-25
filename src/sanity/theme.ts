import { buildLegacyTheme } from "sanity";

/*
Light studio theme, matching the site's shadcn "neutral" tokens (globals.css
:root). The oklch values are converted to hex, because the legacy theme
mixes colours itself and needs plain hex input.

A legacy theme fixes the colour scheme from --component-bg vs
--component-text-color: a white background with dark text locks the studio
to light mode, and the Appearance switch in the user menu is turned off.

Selected list items take --brand-primary, so they turn --primary (near
black) with light text. Hover, the open-but-unfocused item, icons and radius
are set in StudioLayout.tsx, which the legacy theme cannot express.
*/

export const shadcn = {
  background: "#ffffff", // oklch(1 0 0)
  foreground: "#0a0a0a", // oklch(0.145 0 0)
  primary: "#171717", // oklch(0.205 0 0)
  primaryForeground: "#fafafa", // oklch(0.985 0 0)
  accent: "#f5f5f5", // oklch(0.97 0 0): also secondary and muted
  mutedForeground: "#737373", // oklch(0.556 0 0)
  border: "#e5e5e5", // oklch(0.922 0 0): also input
  ring: "#a1a1a1", // oklch(0.708 0 0)
  destructive: "#e7000b", // oklch(0.577 0.245 27.325)
  info: "#2b7fff", // chart-2, oklch(0.62 0.19 260)
  // Not in the token set: the studio still needs these for status badges
  success: "#16a34a",
  warning: "#f59e0b",
  radius: 10, // --radius: 0.625rem
};

export const myTheme = buildLegacyTheme({
  // Type: --font-sans and --font-mono
  "--font-family-base":
    "ui-sans-serif, system-ui, -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, 'Noto Sans', sans-serif, 'Apple Color Emoji', 'Segoe UI Emoji', 'Segoe UI Symbol', 'Noto Color Emoji'",
  "--font-family-monospace":
    "ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, 'Liberation Mono', 'Courier New', monospace",

  // Base: greys (muted text, borders) are mixed from --gray
  "--black": shadcn.foreground,
  "--white": shadcn.background,
  "--gray": shadcn.mutedForeground,
  "--gray-base": shadcn.mutedForeground,
  "--component-bg": shadcn.background,
  "--component-text-color": shadcn.foreground,

  // Brand: selected items and links
  "--brand-primary": shadcn.primary,
  "--focus-color": shadcn.ring,

  // Buttons
  "--default-button-color": shadcn.mutedForeground,
  "--default-button-primary-color": shadcn.primary,
  "--default-button-success-color": shadcn.primary, // Publish
  "--default-button-warning-color": shadcn.warning,
  "--default-button-danger-color": shadcn.destructive,

  // Status badges, validation, toasts
  "--state-info-color": shadcn.info,
  "--state-success-color": shadcn.success,
  "--state-warning-color": shadcn.warning,
  "--state-danger-color": shadcn.destructive,

  // Top bar: light, like the rest of the studio
  "--main-navigation-color": shadcn.background,
  "--main-navigation-color--inverted": shadcn.foreground,
});
