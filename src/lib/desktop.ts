/**
 * Newest Doerfy Desktop release, read from the auto-update feed that the app
 * repo's "Desktop" workflow publishes. Server-side only; refreshed every 5 min.
 */
const FEED = 'https://downloads.doerfy.com/desktop/latest'

export const BUILDS = ['windows', 'mac', 'mac-intel'] as const
export type Build = (typeof BUILDS)[number]

export interface DesktopRelease {
  version: string
  files: Partial<Record<Build, string>>
}

async function readFeed(name: string): Promise<{ version: string; files: string[] } | null> {
  try {
    const res = await fetch(`${FEED}/${name}`, { next: { revalidate: 300 } })
    if (!res.ok) return null
    const yml = await res.text()
    const version = yml.match(/^version:\s*['"]?([^\s'"]+)/m)?.[1]
    if (!version) return null
    const files = Array.from(yml.matchAll(/^\s*-\s*url:\s*['"]?([^\r\n'"]+)/gm), m => m[1].trim())
    return { version, files }
  } catch (err) {
    console.error(`[desktop] ${name} failed:`, err)
    return null
  }
}

/** null until the first release is published. */
export async function getDesktopRelease(): Promise<DesktopRelease | null> {
  const [win, mac] = await Promise.all([readFeed('latest.yml'), readFeed('latest-mac.yml')])
  const version = win?.version ?? mac?.version
  if (!version) return null

  const link = (file?: string) => (file ? `${FEED}/${encodeURIComponent(file)}` : undefined)
  return {
    version,
    files: {
      windows: link(win?.files.find(f => f.endsWith('.exe'))),
      mac: link(mac?.files.find(f => f.endsWith('-arm64.dmg'))),
      'mac-intel': link(mac?.files.find(f => f.endsWith('-x64.dmg'))),
    },
  }
}
