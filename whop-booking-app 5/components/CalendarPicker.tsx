'use client'

import { useState, useMemo } from 'react'
import { motion } from 'framer-motion'
import {
  format,
  startOfMonth,
  endOfMonth,
  startOfWeek,
  endOfWeek,
  addDays,
  addMonths,
  subMonths,
  isSameMonth,
  isSameDay,
  isToday,
  isBefore,
  startOfDay,
} from 'date-fns'
import { toZonedTime } from 'date-fns-tz'
import { ChevronLeft, ChevronRight } from 'lucide-react'
import { AvailableHours } from '@/lib/types'
import { isDayAvailable } from '@/lib/utils'

interface CalendarPickerProps {
  selectedDate: Date | null
  onSelectDate: (date: Date) => void
  availableHours: AvailableHours
  maxDaysInAdvance: number
  minimumNoticeHours: number
  timezone: string
}

export default function CalendarPicker({
  selectedDate,
  onSelectDate,
  availableHours,
  maxDaysInAdvance,
  minimumNoticeHours,
  timezone,
}: CalendarPickerProps) {
  const now = useMemo(() => toZonedTime(new Date(), timezone), [timezone])
  const [currentMonth, setCurrentMonth] = useState(startOfMonth(now))

  // Calculate minimum selectable date (based on minimum notice)
  const minDate = useMemo(() => {
    const noticeHours = Math.ceil(minimumNoticeHours)
    const minTime = addDays(now, noticeHours / 24)
    return startOfDay(minTime)
  }, [now, minimumNoticeHours])

  // Calculate maximum selectable date
  const maxDate = useMemo(() => {
    return addDays(now, maxDaysInAdvance)
  }, [now, maxDaysInAdvance])

  // Generate calendar days
  const calendarDays = useMemo(() => {
    const monthStart = startOfMonth(currentMonth)
    const monthEnd = endOfMonth(currentMonth)
    const startDate = startOfWeek(monthStart)
    const endDate = endOfWeek(monthEnd)

    const days: Date[] = []
    let day = startDate

    while (day <= endDate) {
      days.push(day)
      day = addDays(day, 1)
    }

    return days
  }, [currentMonth])

  const handlePrevMonth = () => {
    const prevMonth = subMonths(currentMonth, 1)
    if (!isBefore(endOfMonth(prevMonth), minDate)) {
      setCurrentMonth(prevMonth)
    }
  }

  const handleNextMonth = () => {
    const nextMonth = addMonths(currentMonth, 1)
    if (!isBefore(maxDate, startOfMonth(nextMonth))) {
      setCurrentMonth(nextMonth)
    }
  }

  const isDateSelectable = (date: Date): boolean => {
    // Check if date is within range
    if (isBefore(date, minDate) || isBefore(maxDate, date)) {
      return false
    }
    // Check if day has available hours
    return isDayAvailable(date, availableHours)
  }

  const weekDays = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat']

  return (
    <div className="w-full">
      {/* Month Navigation */}
      <div className="flex items-center justify-between mb-6">
        <button
          onClick={handlePrevMonth}
          disabled={isBefore(endOfMonth(subMonths(currentMonth, 1)), minDate)}
          className="p-2 rounded-lg hover:bg-whop-card transition-colors disabled:opacity-30 disabled:cursor-not-allowed"
        >
          <ChevronLeft className="w-5 h-5 text-whop-muted" />
        </button>
        <h3 className="text-lg font-semibold text-white">
          {format(currentMonth, 'MMMM yyyy')}
        </h3>
        <button
          onClick={handleNextMonth}
          disabled={isBefore(maxDate, startOfMonth(addMonths(currentMonth, 1)))}
          className="p-2 rounded-lg hover:bg-whop-card transition-colors disabled:opacity-30 disabled:cursor-not-allowed"
        >
          <ChevronRight className="w-5 h-5 text-whop-muted" />
        </button>
      </div>

      {/* Week Day Headers */}
      <div className="grid grid-cols-7 gap-1 mb-2">
        {weekDays.map((day) => (
          <div
            key={day}
            className="text-center text-xs font-medium text-whop-muted py-2"
          >
            {day}
          </div>
        ))}
      </div>

      {/* Calendar Grid */}
      <div className="grid grid-cols-7 gap-1">
        {calendarDays.map((day, index) => {
          const isCurrentMonth = isSameMonth(day, currentMonth)
          const isSelected = selectedDate && isSameDay(day, selectedDate)
          const isTodayDate = isToday(day)
          const isSelectable = isCurrentMonth && isDateSelectable(day)

          return (
            <motion.button
              key={index}
              onClick={() => isSelectable && onSelectDate(day)}
              disabled={!isSelectable}
              whileHover={isSelectable ? { scale: 1.05 } : undefined}
              whileTap={isSelectable ? { scale: 0.95 } : undefined}
              className={`
                calendar-day
                aspect-square rounded-xl flex items-center justify-center text-sm font-medium
                transition-all duration-200 border border-transparent
                ${!isCurrentMonth ? 'opacity-0 pointer-events-none' : ''}
                ${isSelected ? 'selected' : ''}
                ${isTodayDate && !isSelected ? 'today border-whop-accent' : ''}
                ${isSelectable && !isSelected ? 'text-white hover:bg-whop-accent/10 hover:border-whop-accent/30' : ''}
                ${!isSelectable && isCurrentMonth ? 'disabled text-whop-muted' : ''}
              `}
            >
              {format(day, 'd')}
            </motion.button>
          )
        })}
      </div>

      {/* Timezone indicator */}
      <div className="mt-4 text-center text-xs text-whop-muted">
        Times shown in {timezone.replace('_', ' ')}
      </div>
    </div>
  )
}
