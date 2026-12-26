import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { eventTypesList, type EventType } from '../api'

function AdminPage() {
  const [eventTypes, setEventTypes] = useState<EventType[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    let cancelled = false

    const load = async () => {
      try {
        const { data, error: err } = await eventTypesList()
        if (cancelled) return
        if (err) {
          setError('Не удалось загрузить Типы встречи')
          setEventTypes([])
        } else {
          setEventTypes(data ?? [])
          setError(null)
        }
      } catch {
        if (!cancelled) {
          setError('Ошибка сети при загрузке Типов встречи')
          setEventTypes([])
        }
      } finally {
        if (!cancelled) setLoading(false)
      }
    }

    load()

    return () => {
      cancelled = true
    }
  }, [])

  return (
    <main className="admin">
      <h1 className="admin-title">Админка</h1>
      <p className="admin-subtitle">Управление Типами встречи</p>

      {loading && <p className="admin-status">Загрузка…</p>}

      {error && <p className="admin-error" role="alert">{error}</p>}

      {!loading && !error && eventTypes.length === 0 && (
        <p className="admin-empty">Пока нет ни одного Типа встречи.</p>
      )}

      {!loading && !error && eventTypes.length > 0 && (
        <ul className="admin-list">
          {eventTypes.map((eventType) => (
            <li key={eventType.id} className="admin-item">
              <span className="admin-item-name">{eventType.name}</span>
              <span className="admin-item-duration">{eventType.durationMinutes} мин</span>
            </li>
          ))}
        </ul>
      )}

      <Link className="back-link" to="/">
        ← На главную
      </Link>
    </main>
  )
}

export default AdminPage