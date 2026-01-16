import { NextRequest, NextResponse } from 'next/server'
import { whopClient } from '@/lib/whop'
import { 
  getBookingByCheckoutSession, 
  updateBooking, 
  getBookingSettings,
  getTokens 
} from '@/lib/database'
import { googleCalendarClient } from '@/lib/google-calendar'
import { ghlClient } from '@/lib/gohighlevel'
import { parseISO } from 'date-fns'

export async function POST(request: NextRequest) {
  try {
    const body = await request.text()
    const signature = request.headers.get('whop-signature') || ''

    // Validate webhook signature
    const webhookSecret = process.env.WHOP_WEBHOOK_SECRET
    if (webhookSecret) {
      const isValid = whopClient.validateWebhookSignature(body, signature, webhookSecret)
      if (!isValid) {
        console.error('Invalid webhook signature')
        return NextResponse.json(
          { success: false, error: 'Invalid signature' },
          { status: 401 }
        )
      }
    }

    const payload = whopClient.parseWebhookPayload(body)
    console.log('Whop webhook received:', payload.action)

    switch (payload.action) {
      case 'payment.succeeded':
        await handlePaymentSucceeded(payload.data)
        break
      case 'payment.failed':
        await handlePaymentFailed(payload.data)
        break
      case 'membership.went_valid':
        // Handle membership activation if needed
        break
      case 'membership.went_invalid':
        // Handle membership cancellation if needed
        break
      default:
        console.log('Unhandled webhook action:', payload.action)
    }

    return NextResponse.json({ success: true })
  } catch (error) {
    console.error('Webhook error:', error)
    return NextResponse.json(
      { success: false, error: 'Webhook processing failed' },
      { status: 500 }
    )
  }
}

async function handlePaymentSucceeded(data: any) {
  const { metadata } = data
  const bookingId = metadata?.bookingId

  if (!bookingId) {
    console.log('No booking ID in payment metadata')
    return
  }

  // Find the booking by checkout session
  const booking = await getBookingByCheckoutSession(data.checkout_session_id)
  if (!booking) {
    console.error('Booking not found for payment:', bookingId)
    return
  }

  // Update booking status
  await updateBooking(booking.id, {
    status: 'confirmed',
    whopPaymentId: data.id,
  })

  // Get settings for this booking
  const settings = await getBookingSettings(booking.settingsId)
  if (!settings) {
    console.error('Settings not found for booking:', booking.settingsId)
    return
  }

  // Create Google Calendar event
  if (settings.googleCalendarConnected && settings.googleCalendarId) {
    try {
      const tokens = await getTokens(settings.id)
      if (tokens) {
        googleCalendarClient.setCredentials({
          access_token: tokens.accessToken,
          refresh_token: tokens.refreshToken,
        })

        // Determine calendar (for round-robin, use assigned member's calendar)
        let calendarId = settings.googleCalendarId
        if (booking.assignedMemberId) {
          const member = settings.roundRobinMembers.find(
            (m) => m.id === booking.assignedMemberId
          )
          if (member?.googleCalendarId) {
            calendarId = member.googleCalendarId
          }
        }

        const event = await googleCalendarClient.createEvent({
          calendarId,
          summary: `${settings.name} with ${booking.customerName}`,
          description: `Paid booking via Whop\n\nCustomer: ${booking.customerName}\nEmail: ${booking.customerEmail}\n${booking.customerPhone ? `Phone: ${booking.customerPhone}` : ''}\n${booking.notes ? `Notes: ${booking.notes}` : ''}`,
          startTime: parseISO(booking.startTime),
          endTime: parseISO(booking.endTime),
          timezone: settings.timezone,
          attendees: [
            { email: booking.customerEmail, name: booking.customerName },
          ],
          conferenceType: 'meet',
        })

        await updateBooking(booking.id, { googleEventId: event.id })
        console.log('Calendar event created for booking:', booking.id)
      }
    } catch (calError) {
      console.error('Failed to create calendar event:', calError)
    }
  }

  // Update GHL contact with booking confirmation
  if (booking.ghlContactId) {
    try {
      await ghlClient.addTags(booking.ghlContactId, [
        'booking-confirmed',
        'paid-customer',
      ])
      
      // You can also trigger a GHL workflow here
      // await ghlClient.triggerWorkflow(GHL_WORKFLOW_WEBHOOK_URL, { contactId: booking.ghlContactId, ... })
      
      console.log('GHL contact updated:', booking.ghlContactId)
    } catch (ghlError) {
      console.error('Failed to update GHL contact:', ghlError)
    }
  }

  console.log('Payment succeeded - booking confirmed:', booking.id)
}

async function handlePaymentFailed(data: any) {
  const { metadata } = data
  const bookingId = metadata?.bookingId

  if (!bookingId) {
    return
  }

  const booking = await getBookingByCheckoutSession(data.checkout_session_id)
  if (!booking) {
    return
  }

  // Update booking status
  await updateBooking(booking.id, {
    status: 'cancelled',
  })

  // Update GHL contact
  if (booking.ghlContactId) {
    try {
      await ghlClient.addTags(booking.ghlContactId, ['payment-failed'])
    } catch (error) {
      console.error('Failed to update GHL contact:', error)
    }
  }

  console.log('Payment failed - booking cancelled:', booking.id)
}
