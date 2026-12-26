import { describe, it, expect } from 'vitest'
import { fastify } from '../server.js'

describe('GET /api/event-types', () => {
  it('возвращает 200 и массив Типов встречи', async () => {
    const response = await fastify.inject({
      method: 'GET',
      url: '/api/event-types',
    })

    expect(response.statusCode).toBe(200)

    const body = JSON.parse(response.body)
    expect(Array.isArray(body)).toBe(true)
  })

  it('структура ответа совпадает со схемой EventType из контракта', async () => {
    const response = await fastify.inject({
      method: 'GET',
      url: '/api/event-types',
    })

    const body = JSON.parse(response.body)

    // Пустой массив на этом шаге — доменная логика в тикетах «Домен» и «Типы встречи».
    // Проверяем, что при непустом ответе каждый элемент соответствует EventType.
    for (const eventType of body) {
      expect(eventType).toHaveProperty('id')
      expect(eventType).toHaveProperty('name')
      expect(eventType).toHaveProperty('durationMinutes')
      expect([15, 30, 45, 60]).toContain(eventType.durationMinutes)
    }
  })
})