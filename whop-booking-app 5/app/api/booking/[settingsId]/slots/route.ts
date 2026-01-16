import { NextRequest, NextResponse } from 'next/server'
import { getBookingSettings, getTokens } from '@/lib/database'
import { googleCalendarClient } from '@/lib/google-calendar'
import { TimeSlot, AvailableSlotsResponse } from '@/lib/types'
import { getDayOfWeek } from '@/lib/utils'
import { parseISO, startOfDay, addMinutes } from 'date-fns'
import { toZonedTime, fromZonedTime } from 'date-fns-tz'

export async function GET(
  request: NextRequest,
  { params }: { params: { settingsId: string } }
) {
  try {
    const { settingsId } = params
    const { searchParams } = new URL(request.url)
    const dateStr = searchParams.get('date')

    if (!dateStr) {
      return NextResponse.json(
        { success: false, error: 'Date is required' },
        { status: 400 }
      )
    }

    // Get booking settings
    const settings = await getBookingSettings(settingsId)
    if (!settings) {
      return NextResponse.json(
        { success: false, error: 'Booking settings not found' },
        { status: 404 }
      )
    }

    const date = parseISO(dateStr)
    const dayOfWeek = getDayOfWeek(toZonedTime(date, settings.timezone))
    const daySchedule = settings.availableHours[dayOfWeek]

    // Check if day is enabled
    if (!daySchedule.enabled || daySchedule.slots.length === 0) {
      return NextResponse.json({
        success: true,
        data: {
          date: dateStr,
          slots: [],
        } as AvailableSlotsResponse,
      })
    }

    let slots: TimeSlot[] = []

    // If Google Calendar is connected, use it for availability
    if (settings.googleCalendarConnected && settings.googleCalendarId) {
      const tokens = await getTokens(settingsId)
      
      if (tokens) {
        googleCalendarClient.setCredentials({
          access_token: tokens.accessToken,
          refresh_token: tokens.refreshToken,
        })

        if (settings.roundRobinEnabled && settings.roundRobinMembers.length > 0) {
          // Round robin - check all members' calendars
          const { slots: roundRobinSlots } = await googleCalendarClient.getAvailableSlotsRoundRobin({
            members: settings.roundRobinMembers,
            date,
            timezone: settings.timezone,
            duration: settings.duration,
            availableHours: daySchedule.slots,
            bufferBefore: settings.bufferBefore,
            bufferAfter: settings.bufferAfter,
          })
          slots = roundRobinSlots
        } else {
          // Single calendar
          slots = await googleCalendarClient.getAvailableSlots({
            calendarId: settings.googleCalendarId,
            date,
            timezone: settings.timezone,
            duration: settings.duration,
            availableHours: daySchedule.slots,
            bufferBefore: settings.bufferBefore,
            bufferAfter: settings.bufferAfter,
          })
        }
      }
    } else {
      // No calendar connected - generate slots based on settings only
      slots = generateSlotsFromSettings({
        date,
        timezone: settings.timezone,
        duration: settings.duration,
        availableHours: daySchedule.slots,
      })
    }

    return NextResponse.json({
      success: true,
      data: {
        date: dateStr,
        slots,
      } as AvailableSlotsResponse,
    })
  } catch (error) {
    console.error('Error fetching slots:', error)
    return NextResponse.json(
      { success: false, error: 'Failed to fetch available slots' },
      { status: 500 }
    )
  }
}

// Generate slots without calendar integration
function generateSlotsFromSettings(params: {
  date: Date
  timezone: string
  duration: number
  availableHours: { start: string; end: string }[]
}): TimeSlot[] {
  const { date, timezone, duration, availableHours } = params
  const slots: TimeSlot[] = []
  const dayStart = startOfDay(toZonedTime(date, timezone))

  for (const period of availableHours) {
    const [startHour, startMin] = period.start.split(':').map(Number)
    const [endHour, endMin] = period.end.split(':').map(Number)

    let slotStart = new Date(dayStart)
    slotStart.setHours(startHour, startMin, 0, 0)

    const periodEnd = new Date(dayStart)
    periodEnd.setHours(endHour, endMin, 0, 0)

    while (slotStart < periodEnd) {
      const slotEnd = addMinutes(slotStart, duration)

      if (slotEnd <= periodEnd) {
        slots.push({
          start: fromZonedTime(slotStart, timezone).toISOString(),
          end: fromZonedTime(slotEnd, timezone).toISOString(),
          available: true,
        })
      }

      slotStart = addMinutes(slotStart, duration)
    }
  }

  return slots
}
