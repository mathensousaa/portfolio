export function GrainOverlay() {
  return (
    <svg
      data-grain
      aria-hidden="true"
      focusable="false"
      className="pointer-events-none fixed inset-0 z-60 h-full w-full opacity-15"
    >
      <filter id="noiseFilter">
        <feTurbulence type="fractalNoise" baseFrequency="0.8" numOctaves="3" stitchTiles="stitch" />
        <feColorMatrix type="saturate" values="0" />
      </filter>
      <rect width="100%" height="100%" filter="url(#noiseFilter)" />
    </svg>
  )
}
