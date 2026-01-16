import { NextRequest, NextResponse } from 'next/server'
import { googleCalendarClient } from '@/lib/google-calendar'
import { updateBookingSettings, saveTokens, getBookingSettings } from '@/lib/database'

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url)
  const code = searchParams.get('code')
  const state = searchParams.get('state') // settingsId
  const error = searchParams.get('error')

  if (error) {
    console.error('Google OAuth error:', error)
    return NextResponse.redirect(
      new URL(`/dashboard/${state}?error=google_auth_failed`, request.url)
    )
  }

  if (!code || !state) {
    return NextResponse.redirect(
      new URL(`/dashboard/${state}?error=missing_params`, request.url)
    )
  }

  try {
    // Exchange code for tokens
    const tokens = await googleCalendarClient.getTokensFromCode(code)

    // Save tokens
    await saveTokens(state, tokens.access_token, tokens.refresh_token)

    // Update settings to mark calendar as connected
    await updateBookingSettings(state, {
      googleCalendarConnected: true,
      googleCalendarId: 'primary', // Default to primary calendar
    })

    // Get list of calendars so user can choose
    googleCalendarClient.setCredentials({
      access_token: tokens.access_token,
      refresh_token: tokens.refresh_token,
    })

    const calendars = await googleCalendarClient.listCalendars()
    console.log('Available calendars:', calendars)

    return NextResponse.redirect(
      new URL(`/dashboard/${state}?success=google_connected`, request.url)
    )
  } catch (error) {
    console.error('Failed to complete Google OAuth:', error)
    return NextResponse.redirect(
      new URL(`/dashboard/${state}?error=google_auth_failed`, request.url)
    )
  }
}
