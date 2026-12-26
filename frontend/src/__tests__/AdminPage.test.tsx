import { describe, it, expect, vi, beforeEach } from 'vitest'
import { render, screen, waitFor, fireEvent } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import AdminPage from '../pages/AdminPage'
import * as api from '../api'

vi.mock('../api', () => ({
  eventTypesList: vi.fn(),
  eventTypesCreate: vi.fn(),
  eventTypesUpdate: vi.fn(),
  eventTypesRemove: vi.fn(),
}))

const mockEventTypesList = vi.mocked(api.eventTypesList)
const mockEventTypesCreate = vi.mocked(api.eventTypesCreate)
const mockEventTypesUpdate = vi.mocked(api.eventTypesUpdate)
const mockEventTypesRemove = vi.mocked(api.eventTypesRemove)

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

  it('создаёт Тип встречи через форму', async () => {
    mockEventTypesList.mockResolvedValue({ data: [], error: null } as never)
    mockEventTypesCreate.mockResolvedValue({
      data: { id: '3', name: 'Новый тип', durationMinutes: 45 },
      error: null,
    } as never)

    render(
      <MemoryRouter>
        <AdminPage />
      </MemoryRouter>,
    )

    await screen.findByRole('button', { name: 'Создать Тип встречи' })
    fireEvent.click(screen.getByRole('button', { name: 'Создать Тип встречи' }))

    fireEvent.change(screen.getByLabelText('Название *'), { target: { value: 'Новый тип' } })
    fireEvent.change(screen.getByLabelText('Длительность (мин) *'), { target: { value: '45' } })
    fireEvent.click(screen.getByRole('button', { name: 'Создать' }))

    await waitFor(() => {
      expect(mockEventTypesCreate).toHaveBeenCalledWith({
        body: { name: 'Новый тип', description: '', durationMinutes: 45 },
      })
    })
  })

  it('обновляет Тип встречи через форму редактирования', async () => {
    mockEventTypesList.mockResolvedValue({
      data: [{ id: '1', name: 'Знакомство', durationMinutes: 30 }],
      error: null,
    } as never)
    mockEventTypesUpdate.mockResolvedValue({ data: {}, error: null } as never)

    render(
      <MemoryRouter>
        <AdminPage />
      </MemoryRouter>,
    )

    fireEvent.click(await screen.findByRole('button', { name: 'Редактировать' }))

    fireEvent.change(screen.getByLabelText('Название *'), { target: { value: 'Новое название' } })
    fireEvent.click(screen.getByRole('button', { name: 'Сохранить' }))

    await waitFor(() => {
      expect(mockEventTypesUpdate).toHaveBeenCalledWith({
        path: { id: '1' },
        body: { name: 'Новое название', description: '', durationMinutes: 30 },
      })
    })
  })

  it('показывает ошибку при сбое удаления (например, 409 при наличии броней)', async () => {
    vi.spyOn(window, 'confirm').mockReturnValue(true)
    mockEventTypesList.mockResolvedValue({
      data: [{ id: '1', name: 'Знакомство', durationMinutes: 30 }],
      error: null,
    } as never)
    mockEventTypesRemove.mockResolvedValue({
      data: null,
      error: { code: 'conflict', message: 'Нельзя удалить Тип встречи с активными бронированиями' },
    } as never)

    render(
      <MemoryRouter>
        <AdminPage />
      </MemoryRouter>,
    )

    fireEvent.click(await screen.findByRole('button', { name: 'Удалить' }))

    await waitFor(() => {
      expect(screen.getByRole('alert')).toHaveTextContent('Не удалось удалить Тип встречи')
    })
  })
})
