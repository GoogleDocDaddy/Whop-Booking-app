import { NextRequest, NextResponse } from 'next/server'
import { googleCalendarClient } from '@/lib/google-calendar'

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url)
  const settingsId = searchParams.get('settingsId')

  if (!settingsId) {
    return NextResponse.json(
      { error: 'Settings ID is required' },
      { status: 400 }
    )
  }

  // Generate OAuth URL with settingsId as state
  const authUrl = googleCalendarClient.getAuthUrl(settingsId)

  return NextResponse.redirect(authUrl)
}
