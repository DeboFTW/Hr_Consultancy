/** Wavy divider. `fill` is the colour of the section that follows. */
export function Wave({ fill = 'var(--background-light)', flip = false }: { fill?: string; flip?: boolean }) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 1440 70"
      preserveAspectRatio="none"
      className={`-mb-px block h-8 w-full md:h-14 ${flip ? '-scale-x-100' : ''}`}
    >
      <path
        d="M0 34C120 62 240 62 360 40S600 6 720 24s240 48 360 36 240-44 360-34V70H0Z"
        fill={fill}
      />
    </svg>
  )
}
