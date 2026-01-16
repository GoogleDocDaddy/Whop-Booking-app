import { CheckCircle, Calendar, Clock, Mail } from 'lucide-react'
import Link from 'next/link'
import { getBooking, getBookingSettings } from '@/lib/database'
import { formatDate, formatTimeRange, getTimezoneDisplay } from '@/lib/utils'

interface SuccessPageProps {
  params: { settingsId: string }
  searchParams: { bookingId?: string }
}

export default async function SuccessPage({ params, searchParams }: SuccessPageProps) {
  const booking = searchParams.bookingId 
    ? await getBooking(searchParams.bookingId)
    : null
    
  const settings = await getBookingSettings(params.settingsId)

  return (
    <div className="min-h-screen flex items-center justify-center p-4">
      <div className="max-w-md w-full text-center">
        {/* Success Icon */}
        <div className="w-24 h-24 mx-auto mb-8 rounded-full bg-whop-success/20 flex items-center justify-center animate-pulse-glow">
          <CheckCircle className="w-12 h-12 text-whop-success" />
        </div>

        <h1 className="text-3xl font-bold text-white mb-3">
          Booking Confirmed! 🎉
        </h1>
        <p className="text-whop-muted mb-8">
          You're all set. We've sent a confirmation email with all the details.
        </p>

        {/* Booking Details */}
        {booking && settings && (
          <div className="glass-card rounded-2xl p-6 text-left mb-8">
            <h2 className="font-semibold text-white mb-4">{settings.name}</h2>
            
            <div className="space-y-3">
              <div className="flex items-center gap-3 text-sm">
                <Calendar className="w-5 h-5 text-whop-accent" />
                <span className="text-white">
                  {formatDate(booking.startTime, settings.timezone)}
                </span>
              </div>
              
              <div className="flex items-center gap-3 text-sm">
                <Clock className="w-5 h-5 text-whop-accent" />
                <span className="text-white">
                  {formatTimeRange(booking.startTime, booking.endTime, settings.timezone)}
                </span>
              </div>
              
              <div className="flex items-center gap-3 text-sm">
                <Mail className="w-5 h-5 text-whop-accent" />
                <span className="text-whop-muted">{booking.customerEmail}</span>
              </div>
            </div>

            <div className="mt-4 pt-4 border-t border-whop-border">
              <p className="text-xs text-whop-muted">
                {getTimezoneDisplay(settings.timezone)}
              </p>
            </div>
          </div>
        )}

        {/* Actions */}
        <div className="space-y-3">
          <a
            href="https://calendar.google.com"
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center justify-center gap-2 w-full py-3 px-4 rounded-xl bg-whop-card border border-whop-border text-white font-medium hover:bg-whop-border transition-colors"
          >
            <Calendar className="w-5 h-5" />
            Add to Google Calendar
          </a>
          
          <Link
            href="/"
            className="block w-full py-3 px-4 rounded-xl text-whop-muted hover:text-white transition-colors"
          >
            Back to Home
          </Link>
        </div>

        {/* Powered by */}
        <div className="mt-12">
          <a
            href="https://whop.com"
            target="_blank"
            rel="noopener noreferrer"
            className="text-xs text-whop-muted hover:text-whop-accent transition-colors"
          >
            Powered by Whop
          </a>
        </div>
      </div>
    </div>
  )
}
