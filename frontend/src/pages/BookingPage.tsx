import { Link } from 'react-router-dom'

function BookingPage() {
  return (
    <main className="booking">
      <h1 className="booking-title">Страница записи</h1>
      <p className="booking-status">Эта страница в разработке</p>
      <Link className="back-link" to="/">
        ← На главную
      </Link>
    </main>
  )
}

export default BookingPage
