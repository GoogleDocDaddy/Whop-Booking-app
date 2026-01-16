import { BookingSettings, Booking, AvailableHours, TeamMember } from './types'
import { v4 as uuidv4 } from 'uuid'

// ===========================================
// IN-MEMORY STORAGE
// For production, replace with a real database
// (Prisma + PostgreSQL, MongoDB, etc.)
// ===========================================

const bookingSettingsStore = new Map<string, BookingSettings>()
const bookingsStore = new Map<string, Booking>()
const tokenStore = new Map<string, { accessToken: string; refreshToken?: string }>()

// ===========================================
// DEFAULT AVAILABLE HOURS
// ===========================================

const defaultAvailableHours: AvailableHours = {
  monday: { enabled: true, slots: [{ start: '09:00', end: '17:00' }] },
  tuesday: { enabled: true, slots: [{ start: '09:00', end: '17:00' }] },
  wednesday: { enabled: true, slots: [{ start: '09:00', end: '17:00' }] },
  thursday: { enabled: true, slots: [{ start: '09:00', end: '17:00' }] },
  friday: { enabled: true, slots: [{ start: '09:00', end: '17:00' }] },
  saturday: { enabled: false, slots: [] },
  sunday: { enabled: false, slots: [] },
}

// ===========================================
// BOOKING SETTINGS OPERATIONS
// ===========================================

export async function getBookingSettings(id: string): Promise<BookingSettings | null> {
  return bookingSettingsStore.get(id) || null
}

export async function getBookingSettingsByCompany(companyId: string): Promise<BookingSettings | null> {
  for (const settings of bookingSettingsStore.values()) {
    if (settings.companyId === companyId) {
      return settings
    }
  }
  return null
}

export async function getBookingSettingsBySlug(slug: string): Promise<BookingSettings | null> {
  for (const settings of bookingSettingsStore.values()) {
    if (settings.customLinkSlug === slug) {
      return settings
    }
  }
  return null
}

export async function createBookingSettings(data: {
  companyId: string
  name: string
  description?: string
  duration?: number
  price?: number
  timezone?: string
}): Promise<BookingSettings> {
  const id = uuidv4()
  const now = new Date().toISOString()

  const settings: BookingSettings = {
    id,
    companyId: data.companyId,
    name: data.name,
    description: data.description || '',
    duration: data.duration || 30,
    price: data.price || 0,
    currency: 'USD',
    timezone: data.timezone || 'America/Chicago',
    availableHours: defaultAvailableHours,
    bufferBefore: 0,
    bufferAfter: 15,
    minimumNotice: 24,
    maxDaysInAdvance: 60,
    googleCalendarConnected: false,
    typeformEnabled: false,
    roundRobinEnabled: false,
    roundRobinMembers: [],
    customLinkSlug: id.slice(0, 8),
    createdAt: now,
    updatedAt: now,
  }

  bookingSettingsStore.set(id, settings)
  return settings
}

export async function updateBookingSettings(
  id: string,
  data: Partial<BookingSettings>
): Promise<BookingSettings | null> {
  const existing = bookingSettingsStore.get(id)
  if (!existing) return null

  const updated: BookingSettings = {
    ...existing,
    ...data,
    updatedAt: new Date().toISOString(),
  }

  bookingSettingsStore.set(id, updated)
  return updated
}

// ===========================================
// BOOKING OPERATIONS
// ===========================================

export async function getBooking(id: string): Promise<Booking | null> {
  return bookingsStore.get(id) || null
}

export async function getBookingsBySettings(settingsId: string): Promise<Booking[]> {
  return Array.from(bookingsStore.values()).filter(
    (b) => b.settingsId === settingsId
  )
}

export async function getBookingByCheckoutSession(sessionId: string): Promise<Booking | null> {
  for (const booking of bookingsStore.values()) {
    if (booking.whopCheckoutSessionId === sessionId) {
      return booking
    }
  }
  return null
}

export async function createBooking(data: {
  settingsId: string
  customerId: string
  customerName: string
  customerEmail: string
  customerPhone?: string
  startTime: string
  endTime: string
  assignedMemberId?: string
  notes?: string
}): Promise<Booking> {
  const id = uuidv4()
  const now = new Date().toISOString()

  const booking: Booking = {
    id,
    settingsId: data.settingsId,
    customerId: data.customerId,
    customerName: data.customerName,
    customerEmail: data.customerEmail,
    customerPhone: data.customerPhone,
    assignedMemberId: data.assignedMemberId,
    startTime: data.startTime,
    endTime: data.endTime,
    status: 'pending',
    notes: data.notes,
    createdAt: now,
    updatedAt: now,
  }

  bookingsStore.set(id, booking)
  return booking
}

export async function updateBooking(
  id: string,
  data: Partial<Booking>
): Promise<Booking | null> {
  const existing = bookingsStore.get(id)
  if (!existing) return null

  const updated: Booking = {
    ...existing,
    ...data,
    updatedAt: new Date().toISOString(),
  }

  bookingsStore.set(id, updated)
  return updated
}

export async function deleteBooking(id: string): Promise<boolean> {
  return bookingsStore.delete(id)
}

// ===========================================
// TOKEN STORAGE (for Google OAuth)
// ===========================================

export async function saveTokens(
  settingsId: string,
  accessToken: string,
  refreshToken?: string
): Promise<void> {
  tokenStore.set(settingsId, { accessToken, refreshToken })
}

export async function getTokens(settingsId: string): Promise<{
  accessToken: string
  refreshToken?: string
} | null> {
  return tokenStore.get(settingsId) || null
}

// ===========================================
// ROUND ROBIN ASSIGNMENT
// ===========================================

export async function getNextRoundRobinMember(
  members: TeamMember[],
  availableMemberIds: string[]
): Promise<TeamMember | null> {
  // Simple weighted round-robin
  // In production, track last assigned and distribute evenly
  const availableMembers = members.filter((m) => availableMemberIds.includes(m.id))
  
  if (availableMembers.length === 0) return null

  // Calculate total weight
  const totalWeight = availableMembers.reduce((sum, m) => sum + m.weight, 0)
  
  // Random selection weighted by member weight
  let random = Math.random() * totalWeight
  
  for (const member of availableMembers) {
    random -= member.weight
    if (random <= 0) {
      return member
    }
  }

  return availableMembers[0]
}

// ===========================================
// SEED DATA (for development)
// ===========================================

export async function seedDemoData(): Promise<void> {
  // Create demo booking settings
  const settings = await createBookingSettings({
    companyId: 'biz_demo123',
    name: 'Strategy Call',
    description: 'Book a 1-on-1 strategy session to accelerate your growth',
    duration: 30,
    price: 9900, // $99.00
    timezone: 'America/Chicago',
  })

  // Update with more details
  await updateBookingSettings(settings.id, {
    customLinkSlug: 'strategy-call',
    typeformEnabled: false,
    availableHours: {
      monday: { enabled: true, slots: [{ start: '09:00', end: '12:00' }, { start: '14:00', end: '17:00' }] },
      tuesday: { enabled: true, slots: [{ start: '09:00', end: '12:00' }, { start: '14:00', end: '17:00' }] },
      wednesday: { enabled: true, slots: [{ start: '09:00', end: '12:00' }, { start: '14:00', end: '17:00' }] },
      thursday: { enabled: true, slots: [{ start: '09:00', end: '12:00' }, { start: '14:00', end: '17:00' }] },
      friday: { enabled: true, slots: [{ start: '09:00', end: '12:00' }] },
      saturday: { enabled: false, slots: [] },
      sunday: { enabled: false, slots: [] },
    },
  })

  console.log('Demo data seeded:', settings)
}

// Initialize demo data if in development
if (process.env.NODE_ENV === 'development') {
  seedDemoData()
}
