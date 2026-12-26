import Fastify from 'fastify'
import cors from '@fastify/cors'
import {
  getAllEventTypes,
  getEventTypeById,
  createEventType,
  updateEventType,
  deleteEventType,
} from './repositories/event-types.js'
import { getBookingsByEventType } from './repositories/bookings.js'
import { generateSlots } from './domain/slots.js'
import { filterAvailableSlots } from './domain/filter-slots.js'
import { isValidBookingWindow, isValidDuration } from './domain/validation.js'
import { DEFAULT_WORKING_HOURS, BOOKING_WINDOW_DAYS } from './domain/types.js'
import type { DurationMinutes } from './domain/types.js'

const fastify = Fastify({
  logger: true
})

// Разрешаем CORS для фронтенда
await fastify.register(cors, {
  origin: true
})

// Тело запроса создания/обновления Типа встречи: поля unknown — валидируются в рантайме
type EventTypeBody = {
  name?: unknown
  description?: unknown
  durationMinutes?: unknown
}

type ValidatedEventTypeInput = {
  name: string
  description?: string
  durationMinutes: DurationMinutes
}

/**
 * Валидация тела запроса Типа встречи по контракту:
 * name — строка от 1 до 100 символов, durationMinutes — из enum (15, 30, 45, 60).
 */
function validateEventTypeInput(body: EventTypeBody): ValidatedEventTypeInput | null {
  const { name, description, durationMinutes } = body

  if (typeof name !== 'string') return null
  const trimmedName = name.trim()
  if (trimmedName.length < 1 || trimmedName.length > 100) return null

  if (!isValidDuration(durationMinutes)) return null

  const trimmedDescription = typeof description === 'string' ? description.trim() : ''

  return {
    name: trimmedName,
    description: trimmedDescription !== '' ? trimmedDescription : undefined,
    durationMinutes,
  }
}

// Health-check эндпоинт
fastify.get('/health', async () => {
  return { status: 'ok', timestamp: new Date().toISOString() }
})

// ─── CRUD Типов встречи ───────────────────────────────────────────────────────

// GET /api/event-types — список всех Типов встречи
fastify.get('/api/event-types', async () => {
  return getAllEventTypes()
})

// POST /api/event-types — создание нового Типа встречи
fastify.post<{ Body: EventTypeBody }>('/api/event-types', async (request, reply) => {
  const validated = validateEventTypeInput(request.body ?? {})
  if (validated === null) {
    return reply.code(400).send({
      code: 'validation-error',
      message: 'Название должно быть строкой от 1 до 100 символов, длительность — 15, 30, 45 или 60 минут',
    })
  }

  const eventType = createEventType(validated)
  return reply.code(201).send(eventType)
})

// PUT /api/event-types/:id — изменение существующего Типа встречи
fastify.put<{ Params: { id: string }; Body: EventTypeBody }>('/api/event-types/:id', async (request, reply) => {
  const { id } = request.params

  if (!getEventTypeById(id)) {
    return reply.code(404).send({
      code: 'not-found',
      message: 'Тип встречи не найден',
    })
  }

  const validated = validateEventTypeInput(request.body ?? {})
  if (validated === null) {
    return reply.code(400).send({
      code: 'validation-error',
      message: 'Название должно быть строкой от 1 до 100 символов, длительность — 15, 30, 45 или 60 минут',
    })
  }

  const updated = updateEventType(id, validated)
  return reply.code(200).send(updated)
})

// DELETE /api/event-types/:id — удаление Типа встречи (409, если есть активные Бронирования)
fastify.delete<{ Params: { id: string } }>('/api/event-types/:id', async (request, reply) => {
  const { id } = request.params

  if (!getEventTypeById(id)) {
    return reply.code(404).send({
      code: 'not-found',
      message: 'Тип встречи не найден',
    })
  }

  if (getBookingsByEventType(id).length > 0) {
    return reply.code(409).send({
      code: 'conflict',
      message: 'Нельзя удалить Тип встречи с активными бронированиями',
    })
  }

  deleteEventType(id)
  return reply.code(204).send()
})

// ─── Свободные слоты ──────────────────────────────────────────────────────────

// GET /api/slots?eventTypeId=&date= — свободные Слоты на день
fastify.get<{ Querystring: { eventTypeId?: string; date?: string } }>('/api/slots', async (request, reply) => {
  const { eventTypeId, date } = request.query

  if (!eventTypeId) {
    return reply.code(400).send({
      code: 'validation-error',
      message: 'Параметр eventTypeId обязателен',
    })
  }

  if (!date) {
    return reply.code(400).send({
      code: 'validation-error',
      message: 'Параметр date обязателен',
    })
  }

  const eventType = getEventTypeById(eventTypeId)
  if (!eventType) {
    return reply.code(404).send({
      code: 'not-found',
      message: 'Тип встречи не найден',
    })
  }

  const parsedDate = new Date(date)
  if (Number.isNaN(parsedDate.getTime())) {
    return reply.code(400).send({
      code: 'validation-error',
      message: 'Невалидный формат даты',
    })
  }

  if (!isValidBookingWindow(parsedDate, BOOKING_WINDOW_DAYS)) {
    return reply.code(400).send({
      code: 'validation-error',
      message: 'Дата вне Окна записи (доступно сегодня и следующие 13 дней)',
    })
  }

  // Дата приходит как plainDate (YYYY-MM-DD) и парсится в полночь UTC —
  // рабочие часы отстраиваем по UTC-компонентам этого дня
  const workingStart = new Date(Date.UTC(
    parsedDate.getUTCFullYear(),
    parsedDate.getUTCMonth(),
    parsedDate.getUTCDate(),
    DEFAULT_WORKING_HOURS.start.getUTCHours(),
    DEFAULT_WORKING_HOURS.start.getUTCMinutes(),
  ))
  const workingEnd = new Date(Date.UTC(
    parsedDate.getUTCFullYear(),
    parsedDate.getUTCMonth(),
    parsedDate.getUTCDate(),
    DEFAULT_WORKING_HOURS.end.getUTCHours(),
    DEFAULT_WORKING_HOURS.end.getUTCMinutes(),
  ))

  const allSlots = generateSlots(workingStart, workingEnd, eventType.durationMinutes * 60 * 1000)
  const availableSlots = filterAvailableSlots(allSlots, getBookingsByEventType(eventType.id))

  // Ответ: массив { start, end } в ISO 8601 UTC
  return availableSlots.map(slot => ({
    start: slot.start.toISOString(),
    end: slot.end.toISOString(),
  }))
})

// Запуск сервера только при прямом запуске файла (не при импорте в тестах).
if (import.meta.main) {
  const start = async () => {
    try {
      await fastify.listen({ port: 3000, host: '0.0.0.0' })
      console.log('🚀 Backend сервер запущен на http://localhost:3000')
    } catch (err) {
      fastify.log.error(err)
      process.exit(1)
    }
  }

  start()
}

export { fastify }
