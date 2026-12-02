type KarirhubMarkProps = {
  /** Height in pixels; the width follows the symbol's own proportions. */
  size?: number
}

const WIDTH = 70.1
const HEIGHT = 72.2

/** The Karirhub symbol (the hook and the dot), drawn from the official Karirhub logo. */
export function KarirhubMark({ size = 23 }: KarirhubMarkProps) {
  return (
    <svg
      width={Math.round(((size * WIDTH) / HEIGHT) * 100) / 100}
      height={size}
      viewBox={`0 0 ${WIDTH} ${HEIGHT}`}
      fill="currentColor"
      aria-hidden="true"
      focusable="false"
    >
      <path d="M0 28C0 33.1 4.1 37.2 9.2 37.2H27.8C30.5 37.2 32.7 39.4 32.7 42.1V63C32.7 68.1 36.8 72.2 41.9 72.2C47 72.2 51.1 68.1 51.1 63V27.9C51.1 25.5 50.2 23.2 48.4 21.4C46.6 19.6 44.2 18.7 41.9 18.7H9.1C4.2 18.7 0 22.8 0 28Z" />
      <circle cx="60.6" cy="9.5" r="9.5" />
    </svg>
  )
}
