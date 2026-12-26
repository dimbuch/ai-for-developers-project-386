# Календарь звонков

Учебный проект Хекслета: сервис для бронирования календаря (аналог cal.com).

## Стек

- **Бекенд**: Fastify + TypeScript
- **Фронтенд**: Vite + React + TypeScript
- **Тесты**: Vitest
- **Линтеры**: ESLint + Prettier
- **Менеджер задач**: mise

## Команды

### Разработка

```bash
# Запуск бекенда
mise run dev-backend

# Запуск фронтенда
mise run dev-frontend

# Установка зависимостей
mise run setup
```

### Проверки

```bash
# Все проверки разом (линтеры + типы + тесты)
mise run check

# Только линтеры
mise run lint

# Только проверка типов
mise run typecheck

# Только тесты
mise run test
```

### Сборка

```bash
mise run build
```

## Структура проекта

```
.
├── backend/          # Fastify сервер
│   ├── src/
│   │   ├── server.ts
│   │   └── __tests__/
│   └── package.json
├── frontend/         # Vite + React
│   ├── src/
│   │   ├── App.tsx
│   │   └── main.tsx
│   └── package.json
├── mise.toml         # Версии инструментов и задачи
└── AGENTS.md         # Этот файл
```

## Правила

### Коммиты

Используем формат [Conventional Commits](https://www.conventionalcommits.org/):

- `feat:` — новая функциональность
- `fix:` — исправление бага
- `docs:` — изменения в документации
- `style:` — изменения форматирования кода
- `refactor:` — рефакторинг без изменения функциональности
- `test:` — добавление или изменение тестов
- `chore:` — изменения в сборке, конфигурации и т.д.

Пример:
```
feat: добавить эндпоинт для получения типов встреч
```

### Ветки

- `main` — стабильная версия
- Feature-ветки: `feature/<описание>`
- Fix-ветки: `fix/<описание>`

### Код

- TypeScript strict mode включён
- Перед коммитом запускай `mise run check`
- Линтеры должны проходить без ошибок