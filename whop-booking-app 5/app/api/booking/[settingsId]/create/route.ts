import { NextRequest, NextResponse } from 'next/server'
import { v4 as uuidv4 } from 'uuid'
import { 
  getBookingSettings, 
  createBooking, 
  updateBooking, 
  getTokens,
  getNextRoundRobinMember 
} from '@/lib/database'
import { whopClient } from '@/lib/whop'
import { ghlClient } from '@/lib/gohighlevel'
import { googleCalendarClient } from '@/lib/google-calendar'
import { parseName } from '@/lib/utils'
import { parseISO } from 'date-fns'

export async function POST(
  request: NextRequest,
  { params }: { params: { settingsId: string } }
) {
  try {
    const { settingsId } = params
    const body = await request.json()
    const { name, email, phone, notes, startTime, endTime, typeformCompleted } = body

    // Validate required fields
    if (!name || !email || !startTime || !endTime) {
      return NextResponse.json(
        { success: false, error: 'Missing required fields' },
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

    // Determine assigned team member for round-robin
    let assignedMemberId: string | undefined
    if (settings.roundRobinEnabled && settings.roundRobinMembers.length > 0) {
      // For simplicity, we'll assign to the first available member
      // In production, you'd check actual availability at the selected time
      const availableMemberIds = settings.roundRobinMembers.map((m) => m.id)
      const assignedMember = await getNextRoundRobinMember(
        settings.roundRobinMembers,
        availableMemberIds
      )
      assignedMemberId = assignedMember?.id
    }

    // Create booking record
    const customerId = uuidv4() // In production, this would come from user auth
    const booking = await createBooking({
      settingsId,
      customerId,
      customerName: name,
      customerEmail: email,
      customerPhone: phone,
      startTime,
      endTime,
      assignedMemberId,
      notes,
    })

    // Create GHL contact
    try {
      const { firstName, lastName } = parseName(name)
      const ghlContact = await ghlClient.upsertContact({
        email,
        firstName,
        lastName,
        phone,
        tags: ['booking-lead', `booking-${settings.name.toLowerCase().replace(/\s+/g, '-')}`],
        source: 'Whop Booking App',
        customFields: [
          // Add custom fields if configured in your GHL account
          // { id: 'booking_date', value: startTime },
          // { id: 'booking_notes', value: notes || '' },
        ],
      })

      // Update booking with GHL contact ID
      await updateBooking(booking.id, { ghlContactId: ghlContact.id })

      console.log('GHL contact created:', ghlContact.id)
    } catch (ghlError) {
      console.error('Failed to create GHL contact:', ghlError)
      // Don't fail the booking if GHL fails
    }

    // If there's a price, create Whop checkout session
    let checkoutUrl: string | undefined
    if (settings.price > 0) {
      try {
        const planId = process.env.WHOP_BOOKING_PLAN_ID
        if (planId) {
          const checkoutSession = await whopClient.createCheckoutSession({
            planId,
            redirectUrl: `${process.env.NEXT_PUBLIC_APP_URL}/booking/${settingsId}/success?bookingId=${booking.id}`,
            metadata: {
              bookingId: booking.id,
              customerEmail: email,
              startTime,
              endTime,
            },
          })

          // Update booking with checkout session ID
          await updateBooking(booking.id, {
            whopCheckoutSessionId: checkoutSession.id,
          })

          checkoutUrl = checkoutSession.purchase_url
        }
      } catch (whopError) {
        console.error('Failed to create Whop checkout:', whopError)
        return NextResponse.json(
          { success: false, error: 'Failed to create payment session' },
          { status: 500 }
        )
      }
    } else {
      // Free booking - confirm immediately and create calendar event
      await confirmBooking(booking.id, settings, {
        name,
        email,
        startTime,
        endTime,
        assignedMemberId,
      })
    }

    return NextResponse.json({
      success: true,
      data: {
        bookingId: booking.id,
        checkoutUrl,
        status: settings.price > 0 ? 'pending_payment' : 'confirmed',
      },
    })
  } catch (error) {
    console.error('Error creating booking:', error)
    return NextResponse.json(
      { success: false, error: 'Failed to create booking' },
      { status: 500 }
    )
  }
}

// Helper function to confirm booking and create calendar event
async function confirmBooking(
  bookingId: string,
  settings: any,
  details: {
    name: string
    email: string
    startTime: string
    endTime: string
    assignedMemberId?: string
  }
) {
  const { name, email, startTime, endTime, assignedMemberId } = details

  // Create Google Calendar event if connected
  if (settings.googleCalendarConnected && settings.googleCalendarId) {
    try {
      const tokens = await getTokens(settings.id)
      if (tokens) {
        googleCalendarClient.setCredentials({
          access_token: tokens.accessToken,
          refresh_token: tokens.refreshToken,
        })

        // Determine which calendar to use (owner or assigned team member)
        let calendarId = settings.googleCalendarId
        if (assignedMemberId) {
          const member = settings.roundRobinMembers.find(
            (m: any) => m.id === assignedMemberId
          )
          if (member?.googleCalendarId) {
            calendarId = member.googleCalendarId
          }
        }

        const event = await googleCalendarClient.createEvent({
          calendarId,
          summary: `${settings.name} with ${name}`,
          description: `Booking via Whop\n\nCustomer: ${name}\nEmail: ${email}`,
          startTime: parseISO(startTime),
          endTime: parseISO(endTime),
          timezone: settings.timezone,
          attendees: [{ email, name }],
          conferenceType: 'meet', // Add Google Meet
        })

        await updateBooking(bookingId, {
          googleEventId: event.id,
          status: 'confirmed',
        })

        console.log('Calendar event created:', event.id)
      }
    } catch (calError) {
      console.error('Failed to create calendar event:', calError)
      // Still confirm the booking even if calendar fails
      await updateBooking(bookingId, { status: 'confirmed' })
    }
  } else {
    await updateBooking(bookingId, { status: 'confirmed' })
  }
}
