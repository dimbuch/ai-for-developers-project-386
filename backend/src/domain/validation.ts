/**
 * Валидация для доменных объектов
 */

import type { DurationMinutes } from './types.js'

/** Валидация длительности встречи */
export function isValidDuration(duration: unknown): duration is DurationMinutes {
  return duration === 15 || duration === 30 || duration === 45 || duration === 60
}

/** Валидация имени гостя */
export function isValidGuestName(name: unknown): name is string {
  if (typeof name !== 'string') return false
  const trimmed = name.trim()
  return trimmed.length >= 1 && trimmed.length <= 100
}

/** Валидация UUID */
export function isValidUUID(id: unknown): id is string {
  if (typeof id !== 'string') return false
  const uuidRegex = /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i
  return uuidRegex.test(id)
}

/** Валидация даты в окне записи (сегодня + 13 следующих дней) */
export function isValidBookingWindow(date: Date, windowDays: number = 14): boolean {
  const today = new Date()
  today.setHours(0, 0, 0, 0)
  
  const dateToCheck = new Date(date)
  dateToCheck.setHours(0, 0, 0, 0)
  
  const maxDate = new Date(today)
  maxDate.setDate(maxDate.getDate() + windowDays - 1)
  maxDate.setHours(23, 59, 59, 999)
  
  return dateToCheck >= today && dateToCheck <= maxDate
}