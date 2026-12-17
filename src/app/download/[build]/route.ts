import { NextResponse } from 'next/server'
import { BUILDS, getDesktopRelease, type Build } from '@/lib/desktop'

export const dynamic = 'force-dynamic'

/** Stable links (/download/windows, /download/mac, /download/mac-intel) to the newest installer. */
export async function GET(req: Request, { params }: { params: { build: string } }) {
  const build = BUILDS.find(b => b === params.build) as Build | undefined
  const file = build && (await getDesktopRelease())?.files[build]
  const res = NextResponse.redirect(file ?? new URL('/download', req.url), 302)
  res.headers.set('Cache-Control', 'no-store')
  return res
}
