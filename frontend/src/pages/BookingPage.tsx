import { useState, useEffect } from 'react'
import { slotsList, eventTypesList } from '../api/sdk.gen'
import type { EventType, Slot } from '../api/types.gen'
import './BookingPage.css'

interface CalendarDay {
  date: string
  label: string
  isAvailable: boolean
}

function BookingPage() {
  const [eventTypes, setEventTypes] = useState<EventType[]>([])
  const [selectedEventType, setSelectedEventType] = useState<EventType | null>(null)
  const [selectedDate, setSelectedDate] = useState<string>('')
  const [slots, setSlots] = useState<Slot[]>([])
  const [calendarDays, setCalendarDays] = useState<CalendarDay[]>([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string>('')

  // Генерация календаря на 14 дней
  useEffect(() => {
    const days: CalendarDay[] = []
    const today = new Date()
    
    for (let i = 0; i < 14; i++) {
      const date = new Date(today)
      date.setDate(date.getDate() + i)
      const dateStr = date.toISOString().split('T')[0]
      
      days.push({
        date: dateStr,
        label: date.toLocaleDateString('ru-RU', { day: 'numeric', month: 'short' }),
        isAvailable: true,
      })
    }
    
    setCalendarDays(days)
    if (days.length > 0) {
      setSelectedDate(days[0].date)
    }
  }, [])

  // Загрузка типов встречи
  useEffect(() => {
    const loadEventTypes = async () => {
      try {
        const response = await eventTypesList()
        if (response.data) {
          setEventTypes(response.data)
          if (response.data.length > 0) {
            setSelectedEventType(response.data[0])
          }
        }
      } catch {
        setError('Не удалось загрузить типы встреч')
      }
    }

    loadEventTypes()
  }, [])

  // Загрузка слотов при изменении типа встречи или даты
  useEffect(() => {
    if (!selectedEventType || !selectedDate) return

    const loadSlots = async () => {
      setLoading(true)
      setError('')
      
      try {
        const response = await slotsList({
          query: {
            eventTypeId: selectedEventType.id,
            date: selectedDate,
          },
        })
        
        if (response.data) {
          setSlots(response.data)
        }
      } catch {
        setError('Не удалось загрузить слоты')
        setSlots([])
      } finally {
        setLoading(false)
      }
    }

    loadSlots()
  }, [selectedEventType, selectedDate])

  const formatSlotTime = (isoString: string) => {
    const date = new Date(isoString)
    return date.toLocaleTimeString('ru-RU', { hour: '2-digit', minute: '2-digit' })
  }

  return (
    <main className="booking">
      <h1 className="booking-title">Страница записи</h1>
      
      {error && <div className="booking-error">{error}</div>}

      {eventTypes.length === 0 ? (
        <div className="booking-empty">
          <p>Пока нет доступных типов встреч</p>
          <p className="booking-empty-hint">Владелец ещё не создал ни одного типа встречи</p>
        </div>
      ) : (
        <div className="booking-content">
          {/* Выбор типа встречи */}
          <section className="booking-section">
            <h2 className="booking-section-title">Тип встречи</h2>
            <div className="event-types-list">
              {eventTypes.map((eventType) => (
                <button
                  key={eventType.id}
                  className={`event-type-card ${selectedEventType?.id === eventType.id ? 'selected' : ''}`}
                  onClick={() => setSelectedEventType(eventType)}
                >
                  <div className="event-type-name">{eventType.name}</div>
                  {eventType.description && (
                    <div className="event-type-description">{eventType.description}</div>
                  )}
                  <div className="event-type-duration">{eventType.durationMinutes} мин</div>
                </button>
              ))}
            </div>
          </section>

          {/* Календарь на 14 дней */}
          <section className="booking-section">
            <h2 className="booking-section-title">Выберите день</h2>
            <div className="calendar-days">
              {calendarDays.map((day) => (
                <button
                  key={day.date}
                  className={`calendar-day ${selectedDate === day.date ? 'selected' : ''}`}
                  onClick={() => setSelectedDate(day.date)}
                >
                  {day.label}
                </button>
              ))}
            </div>
          </section>

          {/* Слоты */}
          <section className="booking-section">
            <h2 className="booking-section-title">Свободные слоты</h2>
            {loading ? (
              <div className="slots-loading">Загрузка...</div>
            ) : slots.length === 0 ? (
              <div className="slots-empty">
                <p>На этот день нет свободных слотов</p>
                <p className="slots-empty-hint">Попробуйте выбрать другой день</p>
              </div>
            ) : (
              <div className="slots-list">
                {slots.map((slot) => (
                  <button
                    key={slot.start}
                    className="slot-button"
                    disabled
                  >
                    {formatSlotTime(slot.start)} — {formatSlotTime(slot.end)}
                  </button>
                ))}
              </div>
            )}
          </section>
        </div>
      )}
    </main>
  )
}

export default BookingPage
