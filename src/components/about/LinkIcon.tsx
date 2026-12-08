// Little ink-pen icons for the contact links, drawn in code. Every line is
// slightly uneven on purpose (no perfect rectangles or circles), so they sit
// with the handwritten name and the stickers. On hover each one redraws
// itself like a pen stroke (see .linkIcon in About.module.css).

export type LinkIconKind = 'email' | 'linkedin' | 'github'
type Kind = LinkIconKind

// pathLength=1 on every stroke lets the CSS "redraw" animation use one dash.
const strokes: Record<Kind, string[]> = {
  // An envelope: a wobbly card with the flap folded down to a soft point.
  email: [
    'M3.4 6.6C3.3 5.7 3.9 5.2 4.7 5.3L19.4 5C20.3 5 20.8 5.5 20.8 6.3L21 17.5C21 18.4 20.5 18.9 19.6 18.9L4.5 19.2C3.7 19.2 3.2 18.7 3.2 17.9Z',
    'M3.8 6.3C6.6 8.7 9.4 11 11.9 12.5C14.5 10.9 17.4 8.5 20.3 6',
  ],
  // The LinkedIn square with a hand-lettered "in".
  linkedin: [
    'M4.4 3.5L19.6 3.2C20.5 3.2 20.9 3.7 20.9 4.5L20.8 19.7C20.8 20.5 20.3 21 19.5 20.9L4.4 20.8C3.6 20.8 3.1 20.3 3.2 19.5L3.4 4.4C3.4 3.8 3.8 3.5 4.4 3.5Z',
    'M7.8 10.6L7.6 17.2',
    'M11.3 17.3L11.4 10.6M11.4 13.2C11.7 11.3 13 10.3 14.6 10.4C16.2 10.5 16.9 11.6 16.9 13.2L17 17.1',
  ],
  // A doodled octocat: round head, two ears, a little curl of a tail.
  github: [
    'M8.5 19.4C5.4 18.5 3.5 15.9 3.7 12.7C3.8 11.3 4.4 10 5.2 9.1C4.9 8 5 6.8 5.5 5.9C6.7 5.9 7.8 6.5 8.6 7.2C9.7 6.9 10.8 6.8 12 6.8C13.2 6.8 14.4 6.9 15.5 7.3C16.3 6.5 17.4 5.9 18.6 5.9C19.1 6.9 19.2 8 18.9 9.1C19.7 10 20.3 11.3 20.4 12.7C20.6 15.9 18.7 18.5 15.6 19.4',
    'M15.6 20.2C15.7 18.9 15.4 17.8 14.7 17.2M8.4 20.2C8.4 18.9 8.7 17.8 9.3 17.2',
    'M8.4 18.3C6.9 18.7 6.1 18 5.5 17.1C5.1 16.5 4.6 16.1 4 16',
  ],
}

export function LinkIcon({ kind }: { kind: Kind }) {
  return (
    <svg
      className="linkIcon"
      viewBox="0 0 24 24"
      width="18"
      height="18"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.6"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      focusable="false"
    >
      {strokes[kind].map((d) => (
        <path key={d} d={d} pathLength={1} />
      ))}
      {kind === 'linkedin' && (
        // the dot of the "i", a touch off-centre like a quick pen tap
        <circle cx="7.9" cy="7.6" r="1.05" fill="currentColor" stroke="none" />
      )}
    </svg>
  )
}
