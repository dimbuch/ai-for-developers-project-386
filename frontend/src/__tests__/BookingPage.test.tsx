import { describe, it, expect } from 'vitest'
import { render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import BookingPage from '../pages/BookingPage'

describe('BookingPage', () => {
  it('рендерит заглушку страницы записи', () => {
    render(
      <MemoryRouter initialEntries={['/booking']}>
        <BookingPage />
      </MemoryRouter>,
    )

    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('Страница записи')
    expect(screen.getByText('Эта страница в разработке')).toBeInTheDocument()
    expect(screen.getByRole('link', { name: /На главную/ })).toBeInTheDocument()
  })
})
