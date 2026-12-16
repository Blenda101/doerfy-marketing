import type { Metadata } from 'next'
import { headers } from 'next/headers'
import Link from 'next/link'
import { Apple, Download, Monitor } from 'lucide-react'
import SiteNav from '@/components/SiteNav'
import { getDesktopRelease, type Build } from '@/lib/desktop'

export const metadata: Metadata = {
  title: 'Download Doerfy for Windows and Mac',
  description: 'Get the Doerfy desktop app for Windows and Mac.',
  openGraph: {
    title: 'Download Doerfy for Windows and Mac',
    description: 'Get the Doerfy desktop app for Windows and Mac.',
  },
}

const APP_URL = 'https://app.doerfy.com'

type Device = 'windows' | 'mac' | 'other'

function deviceFrom(userAgent: string): Device {
  if (/Android|iPhone|iPad|iPod|Mobile/i.test(userAgent)) return 'other'
  if (/Windows/i.test(userAgent)) return 'windows'
  if (/Macintosh/i.test(userAgent)) return 'mac'
  return 'other'
}

const PLATFORMS = [
  {
    device: 'windows' as const,
    name: 'Windows',
    note: 'Windows 10 or later',
    Icon: Monitor,
    builds: [{ build: 'windows' as Build, label: 'Download for Windows' }],
    steps: ['Open the downloaded file.', 'Doerfy installs and starts by itself.'],
  },
  {
    device: 'mac' as const,
    name: 'Mac',
    note: 'Not sure which? Apple menu → About This Mac. M1 or newer is Apple silicon.',
    Icon: Apple,
    builds: [
      { build: 'mac' as Build, label: 'Download for Apple silicon' },
      { build: 'mac-intel' as Build, label: 'Download for Intel' },
    ],
    steps: ['Open the downloaded file.', 'Drag Doerfy into Applications, then open it.'],
  },
]

export default async function DownloadPage() {
  const device = deviceFrom(headers().get('user-agent') ?? '')
  const release = await getDesktopRelease()
  const platforms = device === 'mac' ? [...PLATFORMS].reverse() : PLATFORMS

  return (
    <>
      <SiteNav />

      <main className="bg-parchment pt-16 min-h-screen">
        <section className="max-w-4xl mx-auto px-6 sm:px-10 pt-20 pb-12 text-center">
          <h1 className="font-display text-[clamp(36px,5vw,64px)] font-medium leading-[1.08] tracking-tight text-ink mb-6">
            Doerfy for <em className="italic text-purple">desktop</em>
          </h1>
          <p className="text-lg leading-relaxed text-ink-muted font-light max-w-xl mx-auto">
            {release
              ? 'Everything in Doerfy, in its own window, with live websites that work right on your canvas.'
              : 'The desktop app for Windows and Mac is almost ready. Until then, Doerfy works in your browser.'}
          </p>
          {!release && (
            <a
              href={APP_URL}
              className="mt-8 inline-flex items-center bg-manifesto text-white text-sm font-medium px-6 py-3 rounded hover:bg-manifesto-mid transition-colors"
            >
              Open Doerfy in your browser
            </a>
          )}
        </section>

        {release && (
          <section className="max-w-4xl mx-auto px-6 sm:px-10 pb-20">
            <div className="grid md:grid-cols-2 gap-6">
              {platforms.map(({ device: d, name, note, Icon, builds, steps }) => {
                const yours = d === device
                return (
                  <div
                    key={name}
                    className={`flex flex-col rounded-xl border p-8 ${yours ? 'bg-white border-purple' : 'bg-linen border-bone'}`}
                  >
                    <div className="flex items-center gap-3 mb-6">
                      <Icon className="w-6 h-6 text-ink" aria-hidden />
                      <h2 className="font-display text-2xl font-medium text-ink">{name}</h2>
                    </div>
                    <div className="space-y-3">
                      {builds.map(({ build, label }) =>
                        release.files[build] ? (
                          // A plain link: next/link would prefetch the redirect.
                          <a
                            key={build}
                            href={`/download/${build}`}
                            className={`flex items-center justify-center gap-2 text-sm font-medium px-5 py-3 rounded transition-colors ${
                              yours
                                ? 'bg-purple-deep text-white hover:bg-manifesto'
                                : 'border border-ink/25 text-ink hover:border-ink'
                            }`}
                          >
                            <Download className="w-4 h-4" aria-hidden />
                            {label}
                          </a>
                        ) : (
                          <p key={build} className="text-sm text-ink-muted py-3 text-center">
                            {label.replace('Download for ', '')}: coming soon
                          </p>
                        ),
                      )}
                    </div>
                    <p className="mt-4 text-sm text-ink-muted">{note}</p>
                    <ol className="mt-6 pt-6 border-t border-bone space-y-2 text-sm text-ink-muted list-decimal list-inside">
                      {steps.map(s => (
                        <li key={s}>{s}</li>
                      ))}
                    </ol>
                  </div>
                )
              })}
            </div>
            <p className="mt-8 text-center text-sm text-ink-muted">
              Version {release.version}. Updates install automatically. Prefer the browser?{' '}
              <a href={APP_URL} className="text-purple-deep underline underline-offset-2 hover:text-ink">
                Open Doerfy on the web
              </a>
            </p>
          </section>
        )}
      </main>

      <footer className="bg-manifesto-deep py-8">
        <div className="max-w-6xl mx-auto px-6 sm:px-10 flex items-center justify-between flex-wrap gap-4 text-xs text-white/60">
          <span className="font-display text-base font-semibold">Doerfy</span>
          <nav className="flex gap-8">
            <Link href="/" className="hover:text-white transition-colors">Home</Link>
            <Link href="/privacy" className="hover:text-white transition-colors">Privacy</Link>
            <Link href="/terms" className="hover:text-white transition-colors">Terms</Link>
          </nav>
          <span>&copy; 2026 Doerfy</span>
        </div>
      </footer>
    </>
  )
}
