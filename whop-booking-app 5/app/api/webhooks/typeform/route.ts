import { NextRequest, NextResponse } from 'next/server'
import { updateBooking, getBooking } from '@/lib/database'
import { TypeformResponse } from '@/lib/types'
import crypto from 'crypto'

export async function POST(request: NextRequest) {
  try {
    const body = await request.text()
    const signature = request.headers.get('typeform-signature') || ''

    // Validate webhook signature if secret is configured
    const webhookSecret = process.env.TYPEFORM_WEBHOOK_SECRET
    if (webhookSecret) {
      const isValid = validateTypeformSignature(body, signature, webhookSecret)
      if (!isValid) {
        console.error('Invalid Typeform webhook signature')
        return NextResponse.json(
          { success: false, error: 'Invalid signature' },
          { status: 401 }
        )
      }
    }

    const payload: TypeformResponse = JSON.parse(body)
    console.log('Typeform webhook received:', payload.event_type)

    if (payload.event_type === 'form_response') {
      await handleFormResponse(payload)
    }

    return NextResponse.json({ success: true })
  } catch (error) {
    console.error('Typeform webhook error:', error)
    return NextResponse.json(
      { success: false, error: 'Webhook processing failed' },
      { status: 500 }
    )
  }
}

function validateTypeformSignature(
  payload: string,
  signature: string,
  secret: string
): boolean {
  const hash = crypto
    .createHmac('sha256', secret)
    .update(payload)
    .digest('base64')
  
  const expectedSignature = `sha256=${hash}`
  return signature === expectedSignature
}

async function handleFormResponse(payload: TypeformResponse) {
  const { form_response } = payload
  const { token, answers, form_id } = form_response

  // Extract booking ID from hidden fields if passed
  const bookingIdField = answers.find(
    (a) => a.field.ref === 'booking_id' || a.field.id === 'booking_id'
  )
  
  let bookingId = bookingIdField?.text

  // If no booking ID in form, try to match by email
  if (!bookingId) {
    const emailAnswer = answers.find((a) => a.type === 'email')
    if (emailAnswer?.email) {
      // In production, you'd look up the booking by email and pending status
      console.log('Typeform submitted for email:', emailAnswer.email)
    }
  }

  if (bookingId) {
    // Update the booking with Typeform response ID
    const booking = await getBooking(bookingId)
    if (booking) {
      await updateBooking(bookingId, {
        typeformResponseId: token,
      })
      console.log('Booking updated with Typeform response:', bookingId)
    }
  }

  // Extract useful data from answers
  const extractedData: Record<string, string> = {}
  
  for (const answer of answers) {
    const fieldRef = answer.field.ref
    
    switch (answer.type) {
      case 'text':
        extractedData[fieldRef] = answer.text || ''
        break
      case 'email':
        extractedData[fieldRef] = answer.email || ''
        break
      case 'phone_number':
        extractedData[fieldRef] = answer.phone_number || ''
        break
      default:
        // Handle other types as needed
        break
    }
  }

  console.log('Typeform data extracted:', extractedData)
  
  // You could sync this data to GHL, update booking notes, etc.
}
