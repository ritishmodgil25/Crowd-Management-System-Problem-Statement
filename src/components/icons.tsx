import type { SVGProps } from 'react'

type IconProps = SVGProps<SVGSVGElement>

function Icon({ children, ...props }: IconProps) {
  return (
    <svg
      viewBox="0 0 24 24"
      width="24"
      height="24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.7"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      focusable="false"
      {...props}
    >
      {children}
    </svg>
  )
}

export const MenuIcon = (p: IconProps) => (
  <Icon {...p}>
    <path d="M5 7h14M5 12h14M5 17h14" />
  </Icon>
)

export const HomeIcon = (p: IconProps) => (
  <Icon {...p}>
    <path d="M3 11.5 12 4l9 7.5M5.5 10v10h13V10M9.5 20v-5h5v5" />
  </Icon>
)

export const EntriesIcon = (p: IconProps) => (
  <Icon {...p}>
    <rect x="3.5" y="3.5" width="17" height="17" rx="3" />
    <path d="m8 8 8 8M8 13V8h5M16 11v5h-5" />
  </Icon>
)

export const PowerIcon = (p: IconProps) => (
  <Icon {...p}>
    <path d="M12 3v9M6.5 6.5a8 8 0 1 0 11 0" />
  </Icon>
)

export const PinIcon = (p: IconProps) => (
  <Icon {...p} fill="currentColor" stroke="none">
    <path d="M12 2a7 7 0 0 0-7 7c0 5 7 13 7 13s7-8 7-13a7 7 0 0 0-7-7Zm0 9.5A2.5 2.5 0 1 1 12 6.5a2.5 2.5 0 0 1 0 5Z" />
  </Icon>
)

export const ChevronDownIcon = (p: IconProps) => (
  <Icon {...p}>
    <path d="m6 9 6 6 6-6" />
  </Icon>
)

export const ChevronLeftIcon = (p: IconProps) => (
  <Icon {...p}>
    <path d="m15 6-6 6 6 6" />
  </Icon>
)

export const ChevronRightIcon = (p: IconProps) => (
  <Icon {...p}>
    <path d="m9 6 6 6-6 6" />
  </Icon>
)

export const BellIcon = (p: IconProps) => (
  <Icon {...p}>
    <path d="M6 16v-5a6 6 0 0 1 12 0v5l1.5 2h-15L6 16ZM10 21h4" />
  </Icon>
)

export const CalendarIcon = (p: IconProps) => (
  <Icon {...p}>
    <rect x="4" y="5" width="16" height="15" rx="3" />
    <path d="M4 10h16M8.5 3v4M15.5 3v4" />
  </Icon>
)

export const EyeIcon = (p: IconProps) => (
  <Icon {...p}>
    <path d="M2.5 12S6 5.5 12 5.5 21.5 12 21.5 12 18 18.5 12 18.5 2.5 12 2.5 12Z" />
    <circle cx="12" cy="12" r="3" />
  </Icon>
)

export const EyeOffIcon = (p: IconProps) => (
  <Icon {...p}>
    <path d="M2.5 12S6 5.5 12 5.5 21.5 12 21.5 12 18 18.5 12 18.5 2.5 12 2.5 12ZM4 4l16 16" />
    <circle cx="12" cy="12" r="3" />
  </Icon>
)

/** Small zig-zag arrow used above the "than yesterday" text. */
export const TrendIcon = ({ down, flat, ...p }: IconProps & { down?: boolean; flat?: boolean }) => (
  <Icon width="22" height="12" viewBox="0 0 22 12" {...p}>
    {flat ? (
      <path d="M1 6h20" />
    ) : down ? (
      <path d="M1 2.5 6 7l4-3 10 6.5M15 11h5.5V5.5" />
    ) : (
      <path d="M1 9.5 6 5l4 3 10-6.5M15 1h5.5v5.5" />
    )}
  </Icon>
)

export const MalePersonIcon = (p: IconProps) => (
  <svg viewBox="0 0 16 36" width="16" height="36" fill="currentColor" aria-hidden="true" {...p}>
    <circle cx="8" cy="4" r="3.5" />
    <path d="M3 9h10a2 2 0 0 1 2 2v11h-2.5v-7h-1v20H8.8V24H7.2v11H4.5V15h-1v7H1V11a2 2 0 0 1 2-2Z" />
  </svg>
)

export const FemalePersonIcon = (p: IconProps) => (
  <svg viewBox="0 0 16 36" width="16" height="36" fill="currentColor" aria-hidden="true" {...p}>
    <circle cx="8" cy="4" r="3.5" />
    <path d="M5 9h6l4 12-2 .7-2.5-7H10l3 12h-2.6V35H8.6v-8.3H7.4V35H5.6v-8.3H3l3-12h-.5L3 21.7 1 21 5 9Z" />
  </svg>
)

/** Placeholder wordmark: a simple drawn mark plus the name as text, not a copied logo file. */
export function Wordmark({ collapsed = false }: { collapsed?: boolean }) {
  return (
    <span className="flex items-center gap-2 text-white">
      <svg viewBox="0 0 32 40" width="30" height="38" aria-hidden="true">
        <path
          fill="currentColor"
          d="M16 2C8 2 2 8 2 16c0 5 2 8 5 10l2 12 4-9c1 .2 2 .3 3 .3 8 0 14-6 14-13.3S24 2 16 2Z"
        />
        <path
          fill="none"
          stroke="var(--color-brand-deep)"
          strokeWidth="2.4"
          strokeLinecap="round"
          d="M10 12c6-3 13 2 12 9M11 17c3-1.5 6.5 1 6 4.5"
        />
        <circle cx="11.5" cy="21.5" r="2.2" fill="var(--color-brand-deep)" />
      </svg>
      {!collapsed && <span className="text-2xl font-bold tracking-tight">kloudspot</span>}
      {collapsed && <span className="sr-only">kloudspot</span>}
    </span>
  )
}

/** Faint triangulated line pattern for the sidebar and login card header. */
export function TrianglePattern({ className }: { className?: string }) {
  return (
    <svg
      className={className}
      viewBox="0 0 300 700"
      preserveAspectRatio="xMidYMax slice"
      fill="none"
      stroke="#2a8c8a"
      strokeOpacity="0.36"
      strokeWidth="1"
      aria-hidden="true"
    >
      <path d="M0 80 105 350 250 290 300 90M0 80 -20 420M105 350 0 320M105 350 232 680 300 560M105 350 -10 560M250 290 232 680M250 290 300 340M105 350 70 700M232 680 180 700M70 700 -10 560M250 290 105 350M232 680 70 700M-10 370 232 480 300 400" />
    </svg>
  )
}
