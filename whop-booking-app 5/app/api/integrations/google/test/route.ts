import { NextRequest, NextResponse } from 'next/server'
import { getTokens, getBookingSettings, updateBookingSettings } from '@/lib/database'
import { googleCalendarClient } from '@/lib/google-calendar'

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const settingsId = searchParams.get('settingsId')

    if (!settingsId) {
      return NextResponse.json(
        { success: false, error: 'Settings ID is required' },
        { status: 400 }
      )
    }

    // Get stored tokens
    const tokens = await getTokens(settingsId)
    
    if (!tokens) {
      return NextResponse.json(
        { success: false, error: 'Google Calendar not connected. Please connect first.' },
        { status: 401 }
      )
    }

    // Set credentials and test connection
    googleCalendarClient.setCredentials({
      access_token: tokens.accessToken,
      refresh_token: tokens.refreshToken,
    })

    // Try to list calendars to verify connection
    const calendars = await googleCalendarClient.listCalendars()

    // Update settings with available calendars
    await updateBookingSettings(settingsId, {
      googleCalendars: calendars,
    })

    return NextResponse.json({
      success: true,
      message: 'Google Calendar connection verified!',
      calendars,
    })
  } catch (error: any) {
    console.error('Google Calendar test error:', error)
    
    // Check for token expiration
    if (error.message?.includes('invalid_grant') || error.message?.includes('Token has been expired')) {
      return NextResponse.json(
        { success: false, error: 'Google Calendar access expired. Please reconnect.' },
        { status: 401 }
      )
    }
    
    return NextResponse.json(
      { success: false, error: 'Failed to verify connection. Please try reconnecting.' },
      { status: 500 }
    )
  }
}
