/**
 * Semantic colour tones for the PujaQuick design system.
 *
 * Components that previously composed Tailwind gradient class strings at
 * runtime now pass a tone key instead. The maps below hold complete literal
 * class names so Tailwind can always see them at build time.
 */

export type Tone = "primary" | "secondary" | "success" | "warning" | "premium" | "danger"

const tints: Record<string, string> = {
  primary: "bg-primary/10",
  secondary: "bg-secondary/10",
  success: "bg-success/10",
  warning: "bg-warning/10",
  premium: "bg-premium/10",
  danger: "bg-danger/10",
}

const texts: Record<string, string> = {
  primary: "text-primary",
  secondary: "text-secondary",
  success: "text-success",
  warning: "text-warning",
  premium: "text-premium",
  danger: "text-danger",
}

const solids: Record<string, string> = {
  primary: "bg-primary text-white",
  secondary: "bg-secondary text-white",
  success: "bg-success text-white",
  warning: "bg-warning text-white",
  premium: "bg-premium text-white",
  danger: "bg-danger text-white",
}

const borders: Record<string, string> = {
  primary: "border-primary/25",
  secondary: "border-secondary/25",
  success: "border-success/25",
  warning: "border-warning/25",
  premium: "border-premium/25",
  danger: "border-danger/25",
}

export function toneTint(tone: string) {
  return tints[tone] ?? tints.primary
}

export function toneText(tone: string) {
  return texts[tone] ?? texts.primary
}

export function toneSolid(tone: string) {
  return solids[tone] ?? solids.primary
}

export function toneBorder(tone: string) {
  return borders[tone] ?? borders.primary
}
