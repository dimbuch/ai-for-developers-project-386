import Fastify from 'fastify'
import cors from '@fastify/cors'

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

// Типы встречи (Владелец). На этом шаге — пустой список: доменная логика
// (хранение, валидация, CRUD) добавляется в тикете «Домен» и «Типы встречи».
// Контракт: GET /api/event-types → EventType[] (см. backend/spec/calendar.tsp).
fastify.get('/api/event-types', async () => {
  return []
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