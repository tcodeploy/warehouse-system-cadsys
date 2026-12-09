# Система учёта складских остатков и автоматического формирования заявок

Проектирование и разработка информационной системы для автоматизации складского учёта. Система отслеживает остатки товаров и автоматически формирует заявки на закупку, когда количество товара падает ниже минимального порога.

## Технологический стек
- **Backend:** Node.js, NestJS, TypeScript
- **Database:** PostgreSQL (в Docker-контейнере)
- **ORM:** TypeORM
- **Frontend:** React, TypeScript, Vite, Ant Design, Axios
- **Документация API:** Swagger (OpenAPI)

## Быстрый старт

### Предварительные требования
Убедитесь, что на компьютере установлены:
- [Node.js 20+](https://nodejs.org/)
- [Docker Desktop](https://www.docker.com/products/docker-desktop)

### 1. Запуск базы данных
Откройте терминал в корневой папке проекта и выполните:
```bash
docker-compose up -d

cd backend
npm install
npm run start:dev

Swagger-документация будет доступна по адресу: http://127.0.0.1:3000/api
Интерфейс будет доступен по адресу: http://localhost:5173