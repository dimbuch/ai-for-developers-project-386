import Fastify from 'fastify'
import cors from '@fastify/cors'
import { getAllEventTypes, createEventType, getEventTypeById } from './repositories/event-types.js'
import { getBookingsByEventType } from './repositories/bookings.js'
import { generateSlots } from './domain/slots.js'
import { filterAvailableSlots } from './domain/filter-slots.js'
import { isValidBookingWindow, isValidDuration } from './domain/validation.js'
import { DEFAULT_WORKING_HOURS, BOOKING_WINDOW_DAYS } from './domain/types.js'

const fastify = Fastify({
  logger: true
})

// Разрешаем CORS для фронтенда
await fastify.register(cors, {
  origin: true
})

// Health-check эндпоинт
fastify.get('/health', async () => {
  return { status: 'ok', timestamp: new Date().toISOString() }
})

// Типы встречи (Владелец)
fastify.get('/api/event-types', async () => {
  return getAllEventTypes()
})

fastify.post('/api/event-types', async (request, reply) => {
  const body = request.body as { name?: string; description?: string; durationMinutes?: unknown }
  
  if (!body.name || typeof body.name !== 'string') {
    return reply.code(400).send({ error: 'Поле name обязательно' })
  }
  
  if (!isValidDuration(body.durationMinutes)) {
    return reply.code(400).send({ error: 'durationMinutes должно быть 15, 30, 45 или 60' })
  }
  
  const eventType = createEventType({
    name: body.name,
    description: typeof body.description === 'string' ? body.description : undefined,
    durationMinutes: body.durationMinutes,
  })
  
  return reply.code(201).send(eventType)
})

// Свободные слоты для записи
fastify.get('/api/slots', async (request, reply) => {
  const query = request.query as { eventTypeId?: string; date?: string }
  
  // Валидация параметров
  if (!query.eventTypeId || typeof query.eventTypeId !== 'string') {
    return reply.code(400).send({ error: 'Параметр eventTypeId обязателен' })
  }
  
  if (!query.date || typeof query.date !== 'string') {
    return reply.code(400).send({ error: 'Параметр date обязателен' })
  }
  
  // Проверка существования типа встречи
  const eventType = getEventTypeById(query.eventTypeId)
  if (!eventType) {
    return reply.code(404).send({ error: 'Тип встречи не найден' })
  }
  
  // Валидация даты
  const date = new Date(query.date)
  if (isNaN(date.getTime())) {
    return reply.code(400).send({ error: 'Невалидный формат даты' })
  }
  
  // Проверка окна записи
  if (!isValidBookingWindow(date, BOOKING_WINDOW_DAYS)) {
    return reply.code(400).send({ error: 'Дата вне окна записи (доступно только 14 дней)' })
  }
  
  // Генерация слотов для выбранного дня
  const dayStart = new Date(date)
  dayStart.setHours(0, 0, 0, 0)
  
  const workingStart = new Date(dayStart)
  workingStart.setUTCHours(DEFAULT_WORKING_HOURS.start.getUTCHours(), DEFAULT_WORKING_HOURS.start.getUTCMinutes(), 0, 0)
  
  const workingEnd = new Date(dayStart)
  workingEnd.setUTCHours(DEFAULT_WORKING_HOURS.end.getUTCHours(), DEFAULT_WORKING_HOURS.end.getUTCMinutes(), 0, 0)
  
  const durationMs = eventType.durationMinutes * 60 * 1000
  const allSlots = generateSlots(workingStart, workingEnd, durationMs)
  
  // Фильтрация занятых слотов
  const bookings = getBookingsByEventType(eventType.id)
  const availableSlots = filterAvailableSlots(allSlots, bookings)
  
  // Возвращаем в формате { start, end } в ISO 8601 UTC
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