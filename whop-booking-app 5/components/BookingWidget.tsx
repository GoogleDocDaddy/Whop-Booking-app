'use client'

import { useState, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Calendar, Clock, CreditCard, CheckCircle, ArrowLeft, Loader2, User, Mail, Phone, FileText, ExternalLink } from 'lucide-react'
import { BookingSettings, TimeSlot, BookingFormData } from '@/lib/types'
import { formatPrice, formatDate, formatTime, formatTimeRange, getTimezoneDisplay } from '@/lib/utils'
import CalendarPicker from './CalendarPicker'
import TimeSlotPicker from './TimeSlotPicker'
import TypeformEmbed from './TypeformEmbed'

interface BookingWidgetProps {
  settings: BookingSettings
  initialSlots?: { date: string; slots: TimeSlot[] }
}

type BookingStep = 'calendar' | 'time' | 'typeform' | 'details' | 'payment' | 'confirmed'

export default function BookingWidget({ settings, initialSlots }: BookingWidgetProps) {
  const [step, setStep] = useState<BookingStep>('calendar')
  const [selectedDate, setSelectedDate] = useState<Date | null>(null)
  const [selectedSlot, setSelectedSlot] = useState<TimeSlot | null>(null)
  const [timeSlots, setTimeSlots] = useState<TimeSlot[]>([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [formData, setFormData] = useState<BookingFormData>({
    name: '',
    email: '',
    phone: '',
    notes: '',
  })
  const [typeformCompleted, setTypeformCompleted] = useState(false)
  const [bookingId, setBookingId] = useState<string | null>(null)

  // Fetch time slots when date is selected
  useEffect(() => {
    if (selectedDate) {
      fetchTimeSlots(selectedDate)
    }
  }, [selectedDate])

  const fetchTimeSlots = async (date: Date) => {
    setLoading(true)
    setError(null)
    try {
      const response = await fetch(
        `/api/booking/${settings.id}/slots?date=${date.toISOString()}`
      )
      const data = await response.json()
      if (data.success) {
        setTimeSlots(data.data.slots)
        setStep('time')
      } else {
        setError(data.error || 'Failed to fetch available times')
      }
    } catch (err) {
      setError('Failed to load available times')
    } finally {
      setLoading(false)
    }
  }

  const handleDateSelect = (date: Date) => {
    setSelectedDate(date)
    setSelectedSlot(null)
  }

  const handleSlotSelect = (slot: TimeSlot) => {
    setSelectedSlot(slot)
    // If typeform is enabled, go to typeform step
    if (settings.typeformEnabled && settings.typeformId) {
      setStep('typeform')
    } else {
      setStep('details')
    }
  }

  const handleTypeformComplete = () => {
    setTypeformCompleted(true)
    setStep('details')
  }

  const handleFormSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    setError(null)

    try {
      // Create booking and get checkout URL
      const response = await fetch(`/api/booking/${settings.id}/create`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...formData,
          startTime: selectedSlot!.start,
          endTime: selectedSlot!.end,
          typeformCompleted,
        }),
      })

      const data = await response.json()

      if (data.success) {
        setBookingId(data.data.bookingId)
        
        // If there's a price, redirect to Whop checkout
        if (settings.price > 0 && data.data.checkoutUrl) {
          window.location.href = data.data.checkoutUrl
        } else {
          // Free booking - go to confirmation
          setStep('confirmed')
        }
      } else {
        setError(data.error || 'Failed to create booking')
      }
    } catch (err) {
      setError('Failed to create booking')
    } finally {
      setLoading(false)
    }
  }

  const handleBack = () => {
    if (step === 'time') {
      setStep('calendar')
      setSelectedSlot(null)
    } else if (step === 'typeform') {
      setStep('time')
    } else if (step === 'details') {
      if (settings.typeformEnabled && settings.typeformId) {
        setStep('typeform')
      } else {
        setStep('time')
      }
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center p-4 sm:p-8">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="w-full max-w-2xl"
      >
        {/* Card Container */}
        <div className="glass-card rounded-3xl overflow-hidden shadow-whop-lg">
          {/* Header */}
          <div className="relative px-6 sm:px-8 pt-8 pb-6 border-b border-whop-border">
            <div className="absolute inset-0 bg-glow-gradient opacity-50" />
            <div className="relative">
              <h1 className="text-2xl sm:text-3xl font-bold text-white mb-2">
                {settings.name}
              </h1>
              <p className="text-whop-muted text-sm sm:text-base">
                {settings.description}
              </p>
              
              {/* Quick Info */}
              <div className="flex flex-wrap gap-4 mt-4">
                <div className="flex items-center gap-2 text-sm text-whop-muted">
                  <Clock className="w-4 h-4" />
                  <span>{settings.duration} min</span>
                </div>
                {settings.price > 0 && (
                  <div className="flex items-center gap-2 text-sm">
                    <CreditCard className="w-4 h-4 text-whop-accent" />
                    <span className="text-white font-medium">
                      {formatPrice(settings.price, settings.currency)}
                    </span>
                  </div>
                )}
                <div className="flex items-center gap-2 text-sm text-whop-muted">
                  <span>{getTimezoneDisplay(settings.timezone)}</span>
                </div>
              </div>
            </div>
          </div>

          {/* Progress Steps */}
          <div className="px-6 sm:px-8 py-4 border-b border-whop-border bg-whop-dark/50">
            <div className="flex items-center justify-between">
              {['Date', 'Time', settings.typeformEnabled ? 'Questions' : null, 'Details', 'Confirm'].filter(Boolean).map((label, i, arr) => (
                <div key={label} className="flex items-center">
                  <div
                    className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-medium transition-colors ${
                      i <= getCurrentStepIndex(step, settings.typeformEnabled)
                        ? 'bg-whop-accent text-white'
                        : 'bg-whop-card text-whop-muted border border-whop-border'
                    }`}
                  >
                    {i + 1}
                  </div>
                  <span className="hidden sm:block ml-2 text-sm text-whop-muted">
                    {label}
                  </span>
                  {i < arr.length - 1 && (
                    <div className="w-8 sm:w-12 h-px bg-whop-border mx-2 sm:mx-4" />
                  )}
                </div>
              ))}
            </div>
          </div>

          {/* Content */}
          <div className="p-6 sm:p-8">
            <AnimatePresence mode="wait">
              {error && (
                <motion.div
                  initial={{ opacity: 0, y: -10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0 }}
                  className="mb-6 p-4 rounded-xl bg-red-500/10 border border-red-500/20 text-red-400 text-sm"
                >
                  {error}
                </motion.div>
              )}

              {/* Calendar Step */}
              {step === 'calendar' && (
                <motion.div
                  key="calendar"
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: 20 }}
                >
                  <h2 className="text-lg font-semibold text-white mb-4 flex items-center gap-2">
                    <Calendar className="w-5 h-5 text-whop-accent" />
                    Select a Date
                  </h2>
                  <CalendarPicker
                    selectedDate={selectedDate}
                    onSelectDate={handleDateSelect}
                    availableHours={settings.availableHours}
                    maxDaysInAdvance={settings.maxDaysInAdvance}
                    minimumNoticeHours={settings.minimumNotice}
                    timezone={settings.timezone}
                  />
                </motion.div>
              )}

              {/* Time Slots Step */}
              {step === 'time' && (
                <motion.div
                  key="time"
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: 20 }}
                >
                  <div className="flex items-center gap-3 mb-4">
                    <button
                      onClick={handleBack}
                      className="p-2 rounded-lg hover:bg-whop-card transition-colors"
                    >
                      <ArrowLeft className="w-5 h-5 text-whop-muted" />
                    </button>
                    <div>
                      <h2 className="text-lg font-semibold text-white flex items-center gap-2">
                        <Clock className="w-5 h-5 text-whop-accent" />
                        Pick a Time
                      </h2>
                      {selectedDate && (
                        <p className="text-sm text-whop-muted">
                          {formatDate(selectedDate, settings.timezone)}
                        </p>
                      )}
                    </div>
                  </div>

                  {loading ? (
                    <div className="flex items-center justify-center py-12">
                      <Loader2 className="w-8 h-8 text-whop-accent animate-spin" />
                    </div>
                  ) : (
                    <TimeSlotPicker
                      slots={timeSlots}
                      selectedSlot={selectedSlot}
                      onSelectSlot={handleSlotSelect}
                      timezone={settings.timezone}
                    />
                  )}
                </motion.div>
              )}

              {/* Typeform Step */}
              {step === 'typeform' && settings.typeformId && (
                <motion.div
                  key="typeform"
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: 20 }}
                >
                  <div className="flex items-center gap-3 mb-4">
                    <button
                      onClick={handleBack}
                      className="p-2 rounded-lg hover:bg-whop-card transition-colors"
                    >
                      <ArrowLeft className="w-5 h-5 text-whop-muted" />
                    </button>
                    <h2 className="text-lg font-semibold text-white flex items-center gap-2">
                      <FileText className="w-5 h-5 text-whop-accent" />
                      A Few Questions
                    </h2>
                  </div>
                  <TypeformEmbed
                    formId={settings.typeformId}
                    onComplete={handleTypeformComplete}
                  />
                </motion.div>
              )}

              {/* Details Step */}
              {step === 'details' && (
                <motion.div
                  key="details"
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: 20 }}
                >
                  <div className="flex items-center gap-3 mb-6">
                    <button
                      onClick={handleBack}
                      className="p-2 rounded-lg hover:bg-whop-card transition-colors"
                    >
                      <ArrowLeft className="w-5 h-5 text-whop-muted" />
                    </button>
                    <h2 className="text-lg font-semibold text-white flex items-center gap-2">
                      <User className="w-5 h-5 text-whop-accent" />
                      Your Details
                    </h2>
                  </div>

                  {/* Selected Time Summary */}
                  {selectedSlot && (
                    <div className="mb-6 p-4 rounded-xl bg-whop-accent/10 border border-whop-accent/20">
                      <div className="flex items-center gap-2 text-whop-accent-light text-sm font-medium">
                        <Calendar className="w-4 h-4" />
                        <span>{formatDate(selectedSlot.start, settings.timezone)}</span>
                        <span className="text-whop-muted">•</span>
                        <span>{formatTimeRange(selectedSlot.start, selectedSlot.end, settings.timezone)}</span>
                      </div>
                    </div>
                  )}

                  <form onSubmit={handleFormSubmit} className="space-y-4">
                    <div>
                      <label className="block text-sm text-whop-muted mb-2">
                        Full Name *
                      </label>
                      <div className="relative">
                        <User className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-whop-muted" />
                        <input
                          type="text"
                          required
                          value={formData.name}
                          onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                          className="whop-input pl-12"
                          placeholder="John Smith"
                        />
                      </div>
                    </div>

                    <div>
                      <label className="block text-sm text-whop-muted mb-2">
                        Email *
                      </label>
                      <div className="relative">
                        <Mail className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-whop-muted" />
                        <input
                          type="email"
                          required
                          value={formData.email}
                          onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                          className="whop-input pl-12"
                          placeholder="john@example.com"
                        />
                      </div>
                    </div>

                    <div>
                      <label className="block text-sm text-whop-muted mb-2">
                        Phone (Optional)
                      </label>
                      <div className="relative">
                        <Phone className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-whop-muted" />
                        <input
                          type="tel"
                          value={formData.phone}
                          onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                          className="whop-input pl-12"
                          placeholder="+1 (555) 123-4567"
                        />
                      </div>
                    </div>

                    <div>
                      <label className="block text-sm text-whop-muted mb-2">
                        Notes (Optional)
                      </label>
                      <textarea
                        value={formData.notes}
                        onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
                        className="whop-input min-h-[100px] resize-none"
                        placeholder="Anything you'd like us to know before the call..."
                      />
                    </div>

                    <button
                      type="submit"
                      disabled={loading}
                      className="w-full glow-button bg-gradient-to-r from-whop-accent to-purple-600 text-white font-semibold py-4 px-6 rounded-xl flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                      {loading ? (
                        <Loader2 className="w-5 h-5 animate-spin" />
                      ) : (
                        <>
                          {settings.price > 0 ? (
                            <>
                              <CreditCard className="w-5 h-5" />
                              Continue to Payment • {formatPrice(settings.price, settings.currency)}
                            </>
                          ) : (
                            <>
                              <CheckCircle className="w-5 h-5" />
                              Confirm Booking
                            </>
                          )}
                        </>
                      )}
                    </button>
                  </form>
                </motion.div>
              )}

              {/* Confirmed Step */}
              {step === 'confirmed' && (
                <motion.div
                  key="confirmed"
                  initial={{ opacity: 0, scale: 0.95 }}
                  animate={{ opacity: 1, scale: 1 }}
                  className="text-center py-8"
                >
                  <div className="w-20 h-20 mx-auto mb-6 rounded-full bg-whop-success/20 flex items-center justify-center">
                    <CheckCircle className="w-10 h-10 text-whop-success" />
                  </div>
                  <h2 className="text-2xl font-bold text-white mb-2">
                    You're All Set! 🎉
                  </h2>
                  <p className="text-whop-muted mb-6">
                    Your booking has been confirmed. Check your email for details.
                  </p>
                  
                  {selectedSlot && (
                    <div className="p-6 rounded-xl bg-whop-card border border-whop-border mb-6">
                      <div className="text-whop-accent font-semibold mb-1">
                        {formatDate(selectedSlot.start, settings.timezone)}
                      </div>
                      <div className="text-white text-xl font-bold">
                        {formatTimeRange(selectedSlot.start, selectedSlot.end, settings.timezone)}
                      </div>
                      <div className="text-whop-muted text-sm mt-2">
                        {getTimezoneDisplay(settings.timezone)}
                      </div>
                    </div>
                  )}

                  <p className="text-sm text-whop-muted">
                    Need to make changes?{' '}
                    <a href="#" className="text-whop-accent hover:underline">
                      Contact us
                    </a>
                  </p>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>

        {/* Powered by Whop */}
        <div className="mt-6 text-center">
          <a
            href="https://whop.com"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 text-xs text-whop-muted hover:text-whop-accent transition-colors"
          >
            <span>Powered by</span>
            <span className="font-semibold">Whop</span>
            <ExternalLink className="w-3 h-3" />
          </a>
        </div>
      </motion.div>
    </div>
  )
}

function getCurrentStepIndex(step: BookingStep, hasTypeform: boolean): number {
  const steps = hasTypeform
    ? ['calendar', 'time', 'typeform', 'details', 'confirmed']
    : ['calendar', 'time', 'details', 'confirmed']
  return steps.indexOf(step)
}
