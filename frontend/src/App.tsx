import { useState, useEffect } from 'react'
import './App.css'

function App() {
  const [health, setHealth] = useState<{ status: string; timestamp: string } | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetch('/api/health')
      .then((res) => res.json())
      .then((data) => {
        setHealth(data)
        setLoading(false)
      })
      .catch((err) => {
        console.error('Ошибка при запросе к серверу:', err)
        setLoading(false)
      })
  }, [])

  return (
    <div className="App">
      <header className="App-header">
        <h1>📅 Календарь звонков</h1>
        {loading ? (
          <p>Загрузка...</p>
        ) : health ? (
          <div className="status-card">
            <p className="status-ok">✅ Сервер работает</p>
            <p className="status-info">Статус: {health.status}</p>
            <p className="status-info">Время: {new Date(health.timestamp).toLocaleString('ru-RU')}</p>
          </div>
        ) : (
          <p className="status-error">❌ Ошибка подключения к серверу</p>
        )}
      </header>
    </div>
  )
}

export default App