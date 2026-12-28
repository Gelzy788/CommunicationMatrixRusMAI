# Слова — Матрица коммуникаций

Веб-сервис для родителей и специалистов, разработанный командой студентов
Московского авиационного института. Помогает отслеживать коммуникативные навыки
ребёнка с помощью опросника «Матрица коммуникаций», сохранять наблюдения и
обсуждать результаты со специалистами.

## Возможности MVP

- Регистрация, вход, выход и удаление аккаунта.
- Личный кабинет с профилями детей.
- Прохождение опросника «Матрица коммуникаций» с вопросами по уровням и навыкам.
- Расчёт результата и его отображение в виде матрицы.
- Сохранение и просмотр истории прохождений, удаление результатов.
- Скачивание PDF-отчёта и отправка результата в логоцентр или на указанный email.

Сенсорный профиль — направление дальнейшего развития проекта.

## Стек и структура

| Компонент | Технологии и назначение |
| --- | --- |
| [frontend/](frontend/) | React, TypeScript, Vite, Tailwind CSS, TanStack Query |
| [backend/](backend/) | Java 21, Spring Boot, Spring Security, Spring Session JDBC, Maven |
| База данных | PostgreSQL 16, миграции Flyway |
| [deploy/](deploy/) | Docker, nginx, обратное проксирование API |
| [.github/workflows/](.github/workflows/) | GitHub Actions: проверки и деплой dev-сервера |

## Запуск приложения

Потребуются Git, Docker Engine, Docker Compose v2 и HTTPS-прокси (например,
Nginx Proxy Manager или Caddy).

```bash
git clone https://github.com/Gelzy788/CommunicationMatrixRusMAI.git
cd CommunicationMatrixRusMAI
cp .env.example .env
cp backend/.env.example backend/.env
```

В `backend/.env` задайте значения `POSTGRES_DB`, `POSTGRES_USER`,
`POSTGRES_PASSWORD`, параметры SMTP и `LOGOCENTER_EMAIL` — адрес логоцентра
«Слова». Внутри Docker Compose адрес и порт БД задаются автоматически.
В корневом `.env` настройте `NGINX_BIND` и `NGINX_PORT` под свой прокси.
Не публикуйте файлы `.env` с реальными значениями.

```bash
docker compose up -d --build
docker compose ps
docker compose logs -f backend
```

По умолчанию nginx доступен на `127.0.0.1:8081`. Настройте TLS-прокси перед ним
и открывайте приложение по HTTPS: аутентификация использует защищённые
сессионные cookie. PostgreSQL хранит данные в именованном томе
`matrix_users_data`. Миграции применяются автоматически при запуске backend.

Подробнее о настройке прокси и проверках — в [DEPLOY.md](DEPLOY.md).

Для остановки сервисов используйте `docker compose down`. Для сохранения данных
оставляйте том PostgreSQL и делайте резервные копии перед обновлением.

## Проверки

Для frontend понадобятся Node.js 26 и pnpm 12.16.1.

```bash
cd frontend
pnpm install --frozen-lockfile
pnpm check
```

Для backend понадобятся JDK 21, доступная тестовая PostgreSQL и настроенное
окружение по `backend/.env.example`.

```bash
cd backend
bash ./mvnw test
```

В [backend/postman-tests/](backend/postman-tests/) есть коллекция API-тестов.
Используйте изолированный тестовый экземпляр приложения.

## Работа с репозиторием

- `main` — релизные версии.
- `develop` — интеграционная ветка.
- Каждая задача выполняется в отдельной ветке от свежего `develop` и попадает
  в него через pull request.

Формат веток — `<fe|be>/<тип>/<что-делаем>`. Используйте латиницу, нижний
регистр и дефисы между словами. Типы — `feat`, `fix`, `refactor`, `chore`,
`docs`.

Примеры: `fe/feat/register-form`, `be/fix/csrf-config`.

Формат коммитов — `<тип>(<область>): <что сделано>`. Описание пишется на английском. Примеры:

- `feat(auth): add registration form with validation`
- `fix(api): add CSRF header to POST requests`
- `feat(attempts): add endpoint for saving assessments`
- `chore: add React Router`

Релиз собирается через pull request из `develop` в `main` после проверок.

## Команда

- Негм Али Абделазизович — Team Lead, Backend.
- Королев Лев Игоревич — Backend, Data Analysis.
- Кривцов Ярослав Олегович — Backend, DevOps.
- Кузмичев Даниил Евгеньевич — Frontend, UX Design.
- Ханукаев Максим Спартакович — Frontend, UI Design.
