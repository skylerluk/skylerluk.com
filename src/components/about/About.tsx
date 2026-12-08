// Track B (B0). Production About panel — identity, positioning bio, currently-building,
// contact links. Reads only from siteConfig; no hardcoded content. Owns components/about/*.

import { siteConfig } from '../../data'
import { GithubTracker } from './GithubTracker'
import { LinkIcon, type LinkIconKind } from './LinkIcon'

/** Which hand-drawn icon goes with a contact link, by its label or address. */
function iconFor(label: string, href: string): LinkIconKind | null {
  const s = `${label} ${href}`.toLowerCase()
  if (s.includes('mailto:') || s.includes('email')) return 'email'
  if (s.includes('linkedin')) return 'linkedin'
  if (s.includes('github')) return 'github'
  return null
}
import styles from './About.module.css'

export function About() {
  return (
    <div className={styles.about}>
      <h1 className={styles.name}>
        {/* Skyler's own handwriting; the alt text keeps the name readable. */}
        <img
          className={styles.nameImg}
          src="/assets/about/name-handwritten.webp"
          alt={siteConfig.name}
          width={640}
          height={134}
        />
      </h1>
      <ul className={styles.intro}>
        {siteConfig.intro.map((line) => (
          <li key={line.label}>
            <strong>{line.label}:</strong> {line.text}
          </li>
        ))}
      </ul>

      <div className={styles.trackerSlot}>
        <GithubTracker />
      </div>

      {/* A little sticker from the intro, tucked in by the links. Decorative;
          lazy so it never competes with the first screen. */}
      <img
        className={styles.sticker}
        src="/assets/intro/frisbee.webp"
        alt=""
        width={560}
        height={224}
        loading="lazy"
        decoding="async"
        draggable={false}
      />

      <ul className={styles.links}>
        {siteConfig.links.map((link) => {
          const pending = link.href === '#'
          return (
            <li key={link.label}>
              {pending ? (
                <span className={`${styles.link} ${styles.linkPending}`}>
                  {link.label}
                </span>
              ) : (
                <a
                  className={styles.link}
                  href={link.href}
                  target="_blank"
                  rel="noreferrer"
                >
                  {(() => {
                    const kind = iconFor(link.label, link.href)
                    return kind ? <LinkIcon kind={kind} /> : null
                  })()}
                  <span>{link.label}</span>
                </a>
              )}
            </li>
          )
        })}
      </ul>
    </div>
  )
}
