import { google } from 'googleapis'
import { TimeSlot, FreeBusyResponse, GoogleCalendarEvent, TeamMember } from './types'
import { addMinutes, startOfDay, endOfDay, parseISO, format } from 'date-fns'
import { toZonedTime, fromZonedTime } from 'date-fns-tz'

const oauth2Client = new google.auth.OAuth2(
  process.env.GOOGLE_CLIENT_ID,
  process.env.GOOGLE_CLIENT_SECRET,
  process.env.GOOGLE_REDIRECT_URI
)

class GoogleCalendarClient {
  private calendar = google.calendar({ version: 'v3', auth: oauth2Client })

  /**
   * Generate OAuth URL for user authorization
   */
  getAuthUrl(state?: string): string {
    return oauth2Client.generateAuthUrl({
      access_type: 'offline',
      scope: [
        'https://www.googleapis.com/auth/calendar.readonly',
        'https://www.googleapis.com/auth/calendar.events',
      ],
      state,
      prompt: 'consent',
    })
  }

  /**
   * Exchange authorization code for tokens
   */
  async getTokensFromCode(code: string): Promise<{
    access_token: string
    refresh_token?: string
    expiry_date?: number
  }> {
    const { tokens } = await oauth2Client.getToken(code)
    return {
      access_token: tokens.access_token!,
      refresh_token: tokens.refresh_token || undefined,
      expiry_date: tokens.expiry_date || undefined,
    }
  }

  /**
   * Set credentials for API calls
   */
  setCredentials(tokens: {
    access_token: string
    refresh_token?: string
  }): void {
    oauth2Client.setCredentials(tokens)
  }

  /**
   * Get list of calendars
   */
  async listCalendars(): Promise<{ id: string; summary: string }[]> {
    const response = await this.calendar.calendarList.list()
    return (response.data.items || []).map((cal) => ({
      id: cal.id!,
      summary: cal.summary || 'Untitled',
    }))
  }

  /**
   * Get free/busy information for calendars
   */
  async getFreeBusy(params: {
    calendarIds: string[]
    timeMin: Date
    timeMax: Date
    timezone: string
  }): Promise<FreeBusyResponse> {
    const response = await this.calendar.freebusy.query({
      requestBody: {
        timeMin: params.timeMin.toISOString(),
        timeMax: params.timeMax.toISOString(),
        timeZone: params.timezone,
        items: params.calendarIds.map((id) => ({ id })),
      },
    })

    return {
      calendars: response.data.calendars as FreeBusyResponse['calendars'],
    }
  }

  /**
   * Get available time slots for a given date
   */
  async getAvailableSlots(params: {
    calendarId: string
    date: Date
    timezone: string
    duration: number // minutes
    availableHours: { start: string; end: string }[] // ["09:00", "17:00"]
    bufferBefore?: number
    bufferAfter?: number
  }): Promise<TimeSlot[]> {
    const { calendarId, date, timezone, duration, availableHours, bufferBefore = 0, bufferAfter = 0 } = params

    // Get the start and end of the day in the target timezone
    const dayStart = startOfDay(toZonedTime(date, timezone))
    const dayEnd = endOfDay(toZonedTime(date, timezone))

    // Get busy times from Google Calendar
    const freeBusy = await this.getFreeBusy({
      calendarIds: [calendarId],
      timeMin: fromZonedTime(dayStart, timezone),
      timeMax: fromZonedTime(dayEnd, timezone),
      timezone,
    })

    const busyTimes = freeBusy.calendars[calendarId]?.busy || []

    // Generate all possible slots based on available hours
    const slots: TimeSlot[] = []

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
          // Check if slot conflicts with any busy time (including buffer)
          const bufferedStart = addMinutes(slotStart, -bufferBefore)
          const bufferedEnd = addMinutes(slotEnd, bufferAfter)

          const isAvailable = !busyTimes.some((busy) => {
            const busyStart = parseISO(busy.start)
            const busyEnd = parseISO(busy.end)
            return (
              (bufferedStart < busyEnd && bufferedEnd > busyStart) // overlap check
            )
          })

          slots.push({
            start: fromZonedTime(slotStart, timezone).toISOString(),
            end: fromZonedTime(slotEnd, timezone).toISOString(),
            available: isAvailable,
          })
        }

        slotStart = addMinutes(slotStart, duration) // Move to next slot
      }
    }

    return slots
  }

  /**
   * Get available slots for round-robin (checks multiple calendars)
   */
  async getAvailableSlotsRoundRobin(params: {
    members: TeamMember[]
    date: Date
    timezone: string
    duration: number
    availableHours: { start: string; end: string }[]
    bufferBefore?: number
    bufferAfter?: number
  }): Promise<{ slots: TimeSlot[]; memberAvailability: Map<string, TimeSlot[]> }> {
    const { members, date, timezone, duration, availableHours, bufferBefore = 0, bufferAfter = 0 } = params

    const memberAvailability = new Map<string, TimeSlot[]>()
    const allSlots = new Map<string, TimeSlot>()

    // Get availability for each team member
    for (const member of members) {
      if (member.googleCalendarId) {
        const slots = await this.getAvailableSlots({
          calendarId: member.googleCalendarId,
          date,
          timezone,
          duration,
          availableHours,
          bufferBefore,
          bufferAfter,
        })

        memberAvailability.set(member.id, slots)

        // Track which slots have at least one available member
        slots.forEach((slot) => {
          if (slot.available) {
            const key = slot.start
            if (!allSlots.has(key) || !allSlots.get(key)!.available) {
              allSlots.set(key, { ...slot, available: true })
            }
          } else if (!allSlots.has(slot.start)) {
            allSlots.set(slot.start, slot)
          }
        })
      }
    }

    const slots = Array.from(allSlots.values()).sort(
      (a, b) => new Date(a.start).getTime() - new Date(b.start).getTime()
    )

    return { slots, memberAvailability }
  }

  /**
   * Create a calendar event
   */
  async createEvent(params: {
    calendarId: string
    summary: string
    description?: string
    startTime: Date
    endTime: Date
    timezone: string
    attendees?: { email: string; name?: string }[]
    conferenceType?: 'meet' | 'none'
  }): Promise<GoogleCalendarEvent> {
    const requestBody: any = {
      summary: params.summary,
      description: params.description,
      start: {
        dateTime: params.startTime.toISOString(),
        timeZone: params.timezone,
      },
      end: {
        dateTime: params.endTime.toISOString(),
        timeZone: params.timezone,
      },
      attendees: params.attendees?.map((a) => ({
        email: a.email,
        displayName: a.name,
      })),
    }

    // Add Google Meet if requested
    if (params.conferenceType === 'meet') {
      requestBody.conferenceData = {
        createRequest: {
          requestId: `meet-${Date.now()}`,
          conferenceSolutionKey: { type: 'hangoutsMeet' },
        },
      }
    }

    const response = await this.calendar.events.insert({
      calendarId: params.calendarId,
      requestBody,
      conferenceDataVersion: params.conferenceType === 'meet' ? 1 : 0,
    })

    return {
      id: response.data.id!,
      summary: response.data.summary || '',
      description: response.data.description || '',
      start: {
        dateTime: response.data.start?.dateTime || '',
        timeZone: response.data.start?.timeZone || params.timezone,
      },
      end: {
        dateTime: response.data.end?.dateTime || '',
        timeZone: response.data.end?.timeZone || params.timezone,
      },
      attendees: response.data.attendees?.map((a) => ({
        email: a.email!,
        displayName: a.displayName,
      })),
    }
  }

  /**
   * Delete a calendar event
   */
  async deleteEvent(calendarId: string, eventId: string): Promise<void> {
    await this.calendar.events.delete({
      calendarId,
      eventId,
    })
  }

  /**
   * Update a calendar event
   */
  async updateEvent(params: {
    calendarId: string
    eventId: string
    summary?: string
    description?: string
    startTime?: Date
    endTime?: Date
    timezone?: string
  }): Promise<GoogleCalendarEvent> {
    const requestBody: any = {}

    if (params.summary) requestBody.summary = params.summary
    if (params.description) requestBody.description = params.description
    if (params.startTime && params.timezone) {
      requestBody.start = {
        dateTime: params.startTime.toISOString(),
        timeZone: params.timezone,
      }
    }
    if (params.endTime && params.timezone) {
      requestBody.end = {
        dateTime: params.endTime.toISOString(),
        timeZone: params.timezone,
      }
    }

    const response = await this.calendar.events.patch({
      calendarId: params.calendarId,
      eventId: params.eventId,
      requestBody,
    })

    return {
      id: response.data.id!,
      summary: response.data.summary || '',
      start: {
        dateTime: response.data.start?.dateTime || '',
        timeZone: response.data.start?.timeZone || '',
      },
      end: {
        dateTime: response.data.end?.dateTime || '',
        timeZone: response.data.end?.timeZone || '',
      },
    }
  }
}

// Export singleton instance
export const googleCalendarClient = new GoogleCalendarClient()

// Export class for testing
export { GoogleCalendarClient }
