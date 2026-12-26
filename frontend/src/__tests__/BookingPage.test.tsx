import { describe, it, expect } from 'vitest'
import { render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import BookingPage from '../pages/BookingPage'

describe('BookingPage', () => {
  it('рендерит заголовок и пустое состояние когда нет типов встреч', async () => {
    render(
      <MemoryRouter initialEntries={['/booking']}>
        <BookingPage />
      </MemoryRouter>,
    )

    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('Страница записи')
    
    // Ждём пока загрузятся данные и отобразится пустое состояние
    const emptyMessage = await screen.findByText('Пока нет доступных типов встреч')
    expect(emptyMessage).toBeInTheDocument()
  })
})

