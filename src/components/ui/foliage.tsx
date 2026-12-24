import * as React from "react"
import { cn } from "@/lib/utils"

/** Single pointed-leaf shape, drawn pointing along +x from its origin. */
const LEAF_D = "M0 0 C 7 -11, 24 -17, 42 -9 C 28 6, 9 11, 0 0 Z"

/** Leaf placements along the branch stems: [x, y, rotation°, scale, fill] */
const LEAVES: Array<[number, number, number, number, string]> = [
  [36, 2, -34, 1.15, "#2F4A21"],
  [74, 26, 30, 1.0, "#3A5A2A"],
  [116, 54, -42, 1.25, "#2A4419"],
  [162, 84, 26, 1.05, "#3A5A2A"],
  [206, 114, -36, 1.3, "#2F4A21"],
  [252, 146, 30, 1.0, "#25401C"],
  [298, 180, -40, 1.2, "#3A5A2A"],
  [346, 214, 28, 1.05, "#2F4A21"],
  [84, 58, 150, 0.95, "#25401C"],
  [96, 100, 172, 1.1, "#2F4A21"],
  [104, 142, 148, 0.9, "#3A5A2A"],
  [98, 180, 200, 1.0, "#2A4419"],
  [214, 132, 156, 0.9, "#3A5A2A"],
  [240, 168, 186, 1.05, "#25401C"],
  [262, 204, 150, 0.95, "#2F4A21"],
]

function Branch({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 400 300"
      fill="none"
      aria-hidden="true"
      className={cn("h-auto w-full", className)}
      preserveAspectRatio="xMinYMin meet"
    >
      <g stroke="#22381A" strokeWidth="3.5" strokeLinecap="round" fill="none" opacity="0.95">
        <path d="M-14 -16 C 64 22, 156 82, 262 154 C 316 190, 362 226, 402 266" />
        <path d="M72 24 C 100 74, 110 128, 98 188" />
        <path d="M192 102 C 234 130, 260 170, 266 224" />
      </g>
      <g>
        {LEAVES.map(([x, y, r, s, fill], i) => (
          <path
            key={i}
            d={LEAF_D}
            transform={`translate(${x} ${y}) rotate(${r}) scale(${s})`}
            fill={fill}
            opacity={0.96}
          />
        ))}
      </g>
    </svg>
  )
}

/**
 * Hanging temple-garden foliage for the top corners of the landing header,
 * dashboards and hero — matches the approved reference composite.
 */
export function Foliage({
  className,
  side = "both",
  size = "md",
}: {
  className?: string
  /** Which corner(s) to decorate. */
  side?: "left" | "right" | "both"
  /** Branch scale — "sm" tucks into a tight corner (sidebar), "md" for headers/hero. */
  size?: "sm" | "md"
}) {
  const scale =
    size === "sm"
      ? "w-[104px] sm:w-[124px] lg:w-[136px]"
      : "w-[150px] sm:w-[200px] lg:w-[250px]"
  return (
    <div
      aria-hidden="true"
      className={cn("pointer-events-none absolute inset-x-0 top-0 overflow-hidden", className)}
    >
      {(side === "left" || side === "both") && (
        <Branch className={cn("absolute -left-4 -top-4", scale)} />
      )}
      {(side === "right" || side === "both") && (
        <Branch className={cn("absolute -right-4 -top-4 -scale-x-100", scale)} />
      )}
    </div>
  )
}
