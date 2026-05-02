# Говорящий букет — PRD

## Original Problem Statement
Build app from two PDFs about FloraCode 2.1 — a system that converts text messages into bouquets where each flower carries phonetic, semantic, grammatical meaning. Russian-language web app with two modes: "Хочу букет" (sender) and "Флорист" (florist).

## User Choices
- LLM (text): **Claude Sonnet 4.5** (`claude-sonnet-4-5-20250929`) via Emergent Universal Key
- Image gen: **Gemini Nano Banana** (`gemini-3.1-flash-image-preview`) via Emergent Universal Key
- Payment: **Demo QR** only (no real payment integration)
- Auth: **Anonymous** (no user accounts)

## Architecture
- **Backend**: FastAPI + MongoDB + emergentintegrations + qrcode[pil]
- **Frontend**: React 19 + react-router-dom + framer-motion + Tailwind + Playfair Display / Outfit / Cormorant Garamond
- **Routes**: `/`, `/mode`, `/build`, `/result`, `/florist`
- **API**: `/api/bouquet/generate`, `/api/bouquet/preview`, `/api/bouquet/{id}`, `/api/florist/suggest`, `/api/payment/qr`

## Implemented (2026-01)
- Landing с поэтичным hero, тремя столпами FloraCode и цитатой
- Выбор режима (Хочу букет / Флорист)
- Билдер букета: textarea (150 чарs), слайдер размера (8 опций), стиль и тон, дополнительные настройки (форма/колорит/упаковка/традиция)
- Страница результата: AI-описание, карточки растений (имя/латынь/количество/цвет/смысл), генерация студийного фото и QR оплаты 250₽
- Режим флориста: ввод ассортимента, AI-подбор стандартного набора по региону
- Полная FloraCode 2.1 system-prompt инструкция Claude
- Дизайн: ботанический editorial — бежево-зелёная палитра, серифные заголовки, без AI-slop

## Backlog / Future
- P1: реальная платёжная интеграция (ЮKassa / Stripe)
- P1: история букетов и шаринг через ссылку/QR с описанием для получателя
- P2: режим флориста — связь ассортимента с генерацией (использовать `inventory` параметр уже поддерживается на backend, прокинуть в UI build)
- P2: больше языков (en/fr) и культурных профилей
- P2: возможность дозаказа/печати открытки с расшифровкой
