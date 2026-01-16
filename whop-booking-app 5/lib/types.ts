// ===========================================
// BOOKING TYPES
// ===========================================

export interface TimeSlot {
  start: string // ISO string
  end: string // ISO string
  available: boolean
}

export interface BookingSettings {
  id: string
  companyId: string
  name: string
  description: string
  duration: number // minutes
  price: number // in cents
  currency: string
  timezone: string
  availableHours: AvailableHours
  bufferBefore: number // minutes
  bufferAfter: number // minutes
  minimumNotice: number // hours
  maxDaysInAdvance: number
  // Google Calendar
  googleCalendarConnected: boolean
  googleCalendarId?: string
  googleCalendars?: { id: string; summary: string }[]
  createGoogleMeet?: boolean
  // GoHighLevel
  ghlConnected?: boolean
  ghlApiKey?: string
  ghlLocationId?: string
  ghlTags?: string
  ghlWorkflowWebhook?: string
  // Typeform
  typeformEnabled: boolean
  typeformConnected?: boolean
  typeformAccessToken?: string
  typeformId?: string
  typeformForms?: { id: string; title: string }[]
  // Round Robin
  roundRobinEnabled: boolean
  roundRobinMembers: TeamMember[]
  // Custom Link
  customLinkSlug?: string
  createdAt: string
  updatedAt: string
}

export interface AvailableHours {
  monday: DaySchedule
  tuesday: DaySchedule
  wednesday: DaySchedule
  thursday: DaySchedule
  friday: DaySchedule
  saturday: DaySchedule
  sunday: DaySchedule
}

export interface DaySchedule {
  enabled: boolean
  slots: { start: string; end: string }[] // "09:00", "17:00"
}

export interface TeamMember {
  id: string
  name: string
  email: string
  avatar?: string
  googleCalendarId?: string
  weight: number // for round-robin distribution
}

export interface Booking {
  id: string
  settingsId: string
  customerId: string
  customerName: string
  customerEmail: string
  customerPhone?: string
  assignedMemberId?: string // for round-robin
  startTime: string
  endTime: string
  status: 'pending' | 'confirmed' | 'cancelled' | 'completed'
  whopCheckoutSessionId?: string
  whopPaymentId?: string
  ghlContactId?: string
  typeformResponseId?: string
  googleEventId?: string
  notes?: string
  createdAt: string
  updatedAt: string
}

// ===========================================
// WHOP TYPES
// ===========================================

export interface WhopCheckoutSession {
  id: string
  purchase_url: string
  redirect_url?: string
  plan_id: string
  metadata?: Record<string, any>
}

export interface WhopPayment {
  id: string
  status: string
  amount: number
  currency: string
  created_at: string
  membership_id: string
}

export interface WhopWebhookPayload {
  action: string
  data: {
    id: string
    status: string
    [key: string]: any
  }
}

// ===========================================
// GOHIGHLEVEL TYPES
// ===========================================

export interface GHLContact {
  id: string
  email: string
  firstName?: string
  lastName?: string
  phone?: string
  tags?: string[]
  customFields?: Record<string, string>
}

export interface GHLContactCreatePayload {
  email: string
  firstName?: string
  lastName?: string
  phone?: string
  locationId: string
  tags?: string[]
  customFields?: { id: string; value: string }[]
  source?: string
}

// ===========================================
// GOOGLE CALENDAR TYPES
// ===========================================

export interface GoogleCalendarEvent {
  id: string
  summary: string
  description?: string
  start: {
    dateTime: string
    timeZone: string
  }
  end: {
    dateTime: string
    timeZone: string
  }
  attendees?: {
    email: string
    displayName?: string
  }[]
}

export interface FreeBusyResponse {
  calendars: {
    [calendarId: string]: {
      busy: {
        start: string
        end: string
      }[]
    }
  }
}

// ===========================================
// TYPEFORM TYPES
// ===========================================

export interface TypeformResponse {
  event_id: string
  event_type: string
  form_response: {
    form_id: string
    token: string
    submitted_at: string
    answers: TypeformAnswer[]
  }
}

export interface TypeformAnswer {
  type: string
  text?: string
  email?: string
  phone_number?: string
  field: {
    id: string
    type: string
    ref: string
  }
}

// ===========================================
// API RESPONSE TYPES
// ===========================================

export interface ApiResponse<T> {
  success: boolean
  data?: T
  error?: string
}

export interface AvailableSlotsResponse {
  date: string
  slots: TimeSlot[]
}

// ===========================================
// COMPONENT PROPS
// ===========================================

export interface CalendarProps {
  selectedDate: Date | null
  onSelectDate: (date: Date) => void
  availableDates: string[] // ISO date strings
  timezone: string
}

export interface TimeSlotsProps {
  slots: TimeSlot[]
  selectedSlot: TimeSlot | null
  onSelectSlot: (slot: TimeSlot) => void
}

export interface BookingFormProps {
  settings: BookingSettings
  selectedSlot: TimeSlot
  onSubmit: (data: BookingFormData) => void
  onBack: () => void
}

export interface BookingFormData {
  name: string
  email: string
  phone?: string
  notes?: string
  typeformCompleted?: boolean
}
