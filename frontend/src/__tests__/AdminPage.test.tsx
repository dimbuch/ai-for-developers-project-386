import { describe, it, expect, vi, beforeEach } from 'vitest'
import { render, screen, waitFor } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import AdminPage from '../pages/AdminPage'
import * as api from '../api'

vi.mock('../api', () => ({
  eventTypesList: vi.fn(),
}))

const mockEventTypesList = vi.mocked(api.eventTypesList)

describe('AdminPage', () => {
  beforeEach(() => {
    vi.resetAllMocks()
  })

  it('рендерит заголовок и подзаголовок', () => {
    mockEventTypesList.mockResolvedValue({ data: [], error: null } as never)

    render(
      <MemoryRouter>
        <AdminPage />
      </MemoryRouter>,
    )

    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('Админка')
    expect(screen.getByText('Управление Типами встречи')).toBeInTheDocument()
  })

  it('показывает сообщение, когда Типов встречи нет', async () => {
    mockEventTypesList.mockResolvedValue({ data: [], error: null } as never)

    render(
      <MemoryRouter>
        <AdminPage />
      </MemoryRouter>,
    )

    await waitFor(() => {
      expect(screen.getByText('Пока нет ни одного Типа встречи.')).toBeInTheDocument()
    })
  })

  it('отображает список Типов встречи из SDK', async () => {
    mockEventTypesList.mockResolvedValue({
      data: [
        { id: '1', name: 'Знакомство', durationMinutes: 30 },
        { id: '2', name: 'Собеседование', durationMinutes: 60 },
      ],
      error: null,
    } as never)

    render(
      <MemoryRouter>
        <AdminPage />
      </MemoryRouter>,
    )

    await waitFor(() => {
      expect(screen.getByText('Знакомство')).toBeInTheDocument()
      expect(screen.getByText('30 мин')).toBeInTheDocument()
      expect(screen.getByText('Собеседование')).toBeInTheDocument()
      expect(screen.getByText('60 мин')).toBeInTheDocument()
    })
  })

  it('показывает ошибку при сбое загрузки', async () => {
    mockEventTypesList.mockResolvedValue({ data: null, error: { code: 'server-error' } } as never)

    render(
      <MemoryRouter>
        <AdminPage />
      </MemoryRouter>,
    )

    await waitFor(() => {
      expect(screen.getByRole('alert')).toHaveTextContent('Не удалось загрузить Типы встречи')
    })
  })
})