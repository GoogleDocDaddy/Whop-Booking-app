'use client'

import { motion } from 'framer-motion'
import { TimeSlot } from '@/lib/types'
import { formatTime } from '@/lib/utils'

interface TimeSlotPickerProps {
  slots: TimeSlot[]
  selectedSlot: TimeSlot | null
  onSelectSlot: (slot: TimeSlot) => void
  timezone: string
}

export default function TimeSlotPicker({
  slots,
  selectedSlot,
  onSelectSlot,
  timezone,
}: TimeSlotPickerProps) {
  const availableSlots = slots.filter((slot) => slot.available)
  const unavailableSlots = slots.filter((slot) => !slot.available)

  if (availableSlots.length === 0) {
    return (
      <div className="text-center py-12">
        <div className="text-whop-muted text-lg mb-2">No available times</div>
        <p className="text-whop-muted text-sm">
          Please select a different date
        </p>
      </div>
    )
  }

  // Group slots by morning/afternoon/evening
  const morning = availableSlots.filter((slot) => {
    const hour = new Date(slot.start).getHours()
    return hour < 12
  })
  const afternoon = availableSlots.filter((slot) => {
    const hour = new Date(slot.start).getHours()
    return hour >= 12 && hour < 17
  })
  const evening = availableSlots.filter((slot) => {
    const hour = new Date(slot.start).getHours()
    return hour >= 17
  })

  const renderSlots = (slotGroup: TimeSlot[], label: string) => {
    if (slotGroup.length === 0) return null

    return (
      <div className="mb-6">
        <h4 className="text-sm font-medium text-whop-muted mb-3">{label}</h4>
        <div className="grid grid-cols-3 sm:grid-cols-4 gap-2">
          {slotGroup.map((slot, index) => {
            const isSelected = selectedSlot?.start === slot.start
            return (
              <motion.button
                key={slot.start}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.02 }}
                onClick={() => onSelectSlot(slot)}
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                className={`
                  time-slot
                  py-3 px-3 rounded-xl text-sm font-medium
                  border transition-all duration-200
                  ${
                    isSelected
                      ? 'selected text-white border-transparent shadow-glow-sm'
                      : 'bg-whop-card border-whop-border text-white hover:border-whop-accent/50'
                  }
                `}
              >
                {formatTime(slot.start, timezone)}
              </motion.button>
            )
          })}
        </div>
      </div>
    )
  }

  return (
    <div>
      {renderSlots(morning, 'Morning')}
      {renderSlots(afternoon, 'Afternoon')}
      {renderSlots(evening, 'Evening')}
    </div>
  )
}
