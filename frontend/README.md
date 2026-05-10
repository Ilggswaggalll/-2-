# KOFEIN Frontend

Frontend часть приложения KOFEIN Analytics.

## Getting Started

### Установка зависимостей

```bash
pnpm install
```

### Разработка

```bash
pnpm dev
```

Приложение будет доступно по адресу `http://localhost:5173`

### Сборка для продакшена

```bash
pnpm build
```

### Предпросмотр собранного приложения

```bash
pnpm preview
```

## Структура проекта

- `src/` - исходный код React приложения
  - `main.jsx` - точка входа приложения
  - `app/` - компоненты приложения
    - `App.jsx` - главный компонент
    - `components/` - переиспользуемые компоненты UI
  - `styles/` - стили приложения
  - `imports/` - импортированные ресурсы

## Стек технологий

- React 18.3.1
- Vite 6.3.5
- Tailwind CSS 4.1.12
- Recharts 2.15.2 (графики)
- shadcn/ui компоненты
- React Router 7.13.0

