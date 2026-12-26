import { useEffect, useState, type FormEvent } from 'react'
import { Link } from 'react-router-dom'
import { 
  eventTypesList, 
  eventTypesCreate, 
  eventTypesUpdate, 
  eventTypesRemove,
  type EventType,
  type EventTypeInput,
  type DurationMinutes 
} from '../api'
import './AdminPage.css'

const DURATIONS: DurationMinutes[] = [15, 30, 45, 60]

function AdminPage() {
  const [eventTypes, setEventTypes] = useState<EventType[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [isCreating, setIsCreating] = useState(false)
  const [editingId, setEditingId] = useState<string | null>(null)
  const [formData, setFormData] = useState<EventTypeInput>({
    name: '',
    description: '',
    durationMinutes: 30
  })
  const [submitError, setSubmitError] = useState<string | null>(null)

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

  const resetForm = () => {
    setFormData({ name: '', description: '', durationMinutes: 30 })
    setIsCreating(false)
    setEditingId(null)
    setSubmitError(null)
  }

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault()
    setSubmitError(null)

    try {
      if (editingId) {
        // Обновление
        const { error: err } = await eventTypesUpdate({
          path: { id: editingId },
          body: formData
        })
        if (err) {
          setSubmitError('Не удалось обновить Тип встречи')
          return
        }
      } else {
        // Создание
        const { error: err } = await eventTypesCreate({
          body: formData
        })
        if (err) {
          setSubmitError('Не удалось создать Тип встречи')
          return
        }
      }

      // Перезагружаем список
      const { data } = await eventTypesList()
      setEventTypes(data ?? [])
      resetForm()
    } catch {
      setSubmitError('Ошибка сети')
    }
  }

  const handleEdit = (eventType: EventType) => {
    setFormData({
      name: eventType.name,
      description: eventType.description || '',
      durationMinutes: eventType.durationMinutes
    })
    setEditingId(eventType.id)
    setIsCreating(false)
    setSubmitError(null)
  }

  const handleDelete = async (id: string) => {
    if (!confirm('Удалить этот Тип встречи?')) return

    try {
      const { error: err } = await eventTypesRemove({
        path: { id }
      })
      if (err) {
        setSubmitError('Не удалось удалить Тип встречи')
        return
      }

      // Перезагружаем список
      const { data } = await eventTypesList()
      setEventTypes(data ?? [])
    } catch {
      setSubmitError('Ошибка сети')
    }
  }

  return (
    <main className="admin">
      <h1 className="admin-title">Админка</h1>
      <p className="admin-subtitle">Управление Типами встречи</p>

      {loading && <p className="admin-status">Загрузка…</p>}

      {error && <p className="admin-error" role="alert">{error}</p>}

      {submitError && <p className="admin-error" role="alert">{submitError}</p>}

      {!loading && !error && (
        <>
          {/* Форма создания/редактирования */}
          {!isCreating && !editingId && (
            <button 
              className="admin-create-button"
              onClick={() => setIsCreating(true)}
            >
              Создать Тип встречи
            </button>
          )}

          {(isCreating || editingId) && (
            <form className="admin-form" onSubmit={handleSubmit}>
              <h2 className="admin-form-title">
                {editingId ? 'Редактировать Тип встречи' : 'Новый Тип встречи'}
              </h2>

              <div className="admin-form-field">
                <label htmlFor="name">Название *</label>
                <input
                  id="name"
                  type="text"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  required
                  minLength={1}
                  maxLength={100}
                />
              </div>

              <div className="admin-form-field">
                <label htmlFor="description">Описание</label>
                <textarea
                  id="description"
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                />
              </div>

              <div className="admin-form-field">
                <label htmlFor="duration">Длительность (мин) *</label>
                <select
                  id="duration"
                  value={formData.durationMinutes}
                  onChange={(e) => {
                    const next = DURATIONS.find(d => d === Number(e.target.value))
                    if (next !== undefined) {
                      setFormData({ ...formData, durationMinutes: next })
                    }
                  }}
                  required
                >
                  <option value={15}>15 минут</option>
                  <option value={30}>30 минут</option>
                  <option value={45}>45 минут</option>
                  <option value={60}>60 минут</option>
                </select>
              </div>

              <div className="admin-form-actions">
                <button type="submit" className="admin-form-submit">
                  {editingId ? 'Сохранить' : 'Создать'}
                </button>
                <button 
                  type="button" 
                  className="admin-form-cancel"
                  onClick={resetForm}
                >
                  Отмена
                </button>
              </div>
            </form>
          )}

          {/* Список Типов встречи */}
          {eventTypes.length === 0 && (
            <p className="admin-empty">Пока нет ни одного Типа встречи.</p>
          )}

          {eventTypes.length > 0 && (
            <ul className="admin-list">
              {eventTypes.map((eventType) => (
                <li key={eventType.id} className="admin-item">
                  <div className="admin-item-content">
                    <span className="admin-item-name">{eventType.name}</span>
                    {eventType.description && (
                      <span className="admin-item-description">{eventType.description}</span>
                    )}
                    <span className="admin-item-duration">{eventType.durationMinutes} мин</span>
                  </div>
                  <div className="admin-item-actions">
                    <button
                      className="admin-item-edit"
                      onClick={() => handleEdit(eventType)}
                    >
                      Редактировать
                    </button>
                    <button
                      className="admin-item-delete"
                      onClick={() => handleDelete(eventType.id)}
                    >
                      Удалить
                    </button>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </>
      )}

      <Link className="back-link" to="/">
        ← На главную
      </Link>
    </main>
  )
}

export default AdminPage