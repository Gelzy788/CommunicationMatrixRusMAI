# Архитектура «Слова» — Матрица коммуникаций

Документ описывает устройство MVP v0.1.0, взаимодействие компонентов, модель
данных и основные сценарии приложения.

## 1. Общая схема

Приложение состоит из одностраничного веб-интерфейса (SPA), модульного монолита
на Spring Boot и реляционной базы данных PostgreSQL. Frontend и backend
развёртываются отдельными Docker-контейнерами. API доступен с того же домена,
что и веб-интерфейс.

```mermaid
flowchart LR
    U["Браузер пользователя"] <-->|HTTPS| TLS["Внешний TLS-прокси"]
    TLS <-->|HTTP| NG["nginx"]
    NG --> STATIC["Статические файлы React"]
    NG -->|/api/| BE["Spring Boot"]
    BE -->|JDBC| DB[("PostgreSQL 16")]
    BE -->|SMTP over TLS| MAIL["Почтовый сервер"]
    MAIL -->|PDF-отчёт| CENTER["Логоцентр"]
    U -.->|Видеопримеры| VIDEO["RUTUBE"]
```

| Компонент | Технологии | Назначение |
| --- | --- | --- |
| Frontend | React, TypeScript, Vite, Tailwind CSS | Пользовательский интерфейс |
| Состояние frontend | TanStack Query, React Router, Zod | Работа с серверным состоянием, маршрутизация, проверка данных |
| Backend | Java 21, Spring Boot, Spring Web MVC | REST API и бизнес-логика |
| Безопасность | Spring Security, Spring Session JDBC | Аутентификация, авторизация, CSRF, сессии |
| Хранение данных | PostgreSQL 16, Spring Data JPA, Flyway | Данные пользователей и результатов, миграции |
| PDF и почта | Thymeleaf, OpenHTMLtoPDF, JavaMail | Формирование отчётов и отправка по email |
| Инфраструктура | Docker Compose, nginx, GitHub Actions, GHCR | Сборка, развёртывание и обратное проксирование |

## 2. Frontend

Исходный код расположен в [frontend/src](../frontend/src).

| Каталог | Ответственность |
| --- | --- |
| `app/` | Маршрутизация, общий layout и защищённые маршруты |
| `pages/` | Страницы регистрации, входа, профиля, прохождения, результатов и отправки отчёта |
| `features/auth/` | Формы авторизации, работа с текущей сессией |
| `features/children/` | Профили детей и выбор ребёнка перед тестированием |
| `features/questionnaire/` | Получение опросника, черновик ответов, переходы между вопросами и ячейками |
| `features/attempts/` | Отправка результатов, визуализация матрицы |
| `features/matrix-results/` | Загрузка истории сохранённых прохождений |
| `components/ui/` | Переиспользуемые компоненты интерфейса |
| `lib/api/` | Общий HTTP-клиент, CSRF-токены и обработка ошибок |

React Router разделяет общедоступные страницы и страницы, требующие сессии.
Компонент `RequireAuth` проверяет текущего пользователя через
`GET /api/auth/me`. TanStack Query управляет загрузкой, кешированием и
обновлением серверного состояния. Общий HTTP-клиент использует относительные
URL `/api/...` и отправляет cookie текущего домена.

## 3. Backend

Backend построен как модульный монолит. Пакеты группируются по предметным
областям и расположены в
[backend/src/main/java/ru/matrix/matrix](../backend/src/main/java/ru/matrix/matrix).

```mermaid
flowchart TB
    API["REST Controllers"] --> SERVICE["Services"]
    SERVICE --> REPO["Spring Data JPA Repositories"]
    REPO --> DB[("PostgreSQL")]
    SERVICE --> DOMAIN["Validation, Scoring, Domain Models"]
    SERVICE --> PDF["PDF Generator"]
    SERVICE --> MAIL["Mail Sender"]
    SECURITY["Spring Security"] --> API
    SECURITY --> DB
```

| Пакет | Ответственность |
| --- | --- |
| `auth` | Регистрация, вход, выход, текущий пользователь, удаление аккаунта, управление сессиями |
| `children` | CRUD профилей детей с проверкой принадлежности родителю |
| `questionnaire` | Загрузка и выдача определения опросника, версии и справочников ответов |
| `attempts` | Валидация, сохранение, получение и удаление прохождений |
| `scoring` | Расчёт статусов ячеек матрицы по ответам |
| `report` | Генерация PDF, выбор получателя и SMTP-отправка отчёта |
| `common` | Единый формат ошибок, HTTP-статусы и конфигурация времени |

Контроллеры принимают DTO и возвращают HTTP-ответы. Сервисы реализуют бизнес-логику
и границы транзакций. Репозитории выполняют операции с PostgreSQL. Для
валидации входных данных используются Jakarta Validation и проверки
предметной области. Глобальный обработчик исключений возвращает единый JSON
с полями `code` и `message`.

## 4. Модель данных

```mermaid
erDiagram
    USERS ||--o{ USERS_CHILDREN : has
    USERS_CHILDREN ||--o{ TESTS_RESULTS : has
    SPRING_SESSION ||--o{ SPRING_SESSION_ATTRIBUTES : contains

    USERS {
        bigint parent_id PK
        varchar user_fullname
        varchar email UK
        text hash_password
        boolean user_agreement
    }
    USERS_CHILDREN {
        bigint child_id PK
        bigint parent_id FK
        varchar child_name
        date birth_date
        timestamptz created_at
    }
    TESTS_RESULTS {
        bigint test_id PK
        bigint child_id FK
        varchar test_type
        jsonb test_result
        timestamptz test_completed_at
        timestamptz sent_to_center_at
    }
    SPRING_SESSION {
        char primary_id PK
        char session_id UK
        bigint expiry_time
        varchar principal_name
    }
    SPRING_SESSION_ATTRIBUTES {
        char session_primary_id PK, FK
        varchar attribute_name PK
        bytea attribute_bytes
    }
```

- `users` хранит учётные записи, хеши паролей и факт принятия согласия.
- `users_children` связывает профили детей с родителем. У одного пользователя
  может быть несколько детей.
- `tests_results` хранит прохождения. В JSONB сохраняются версия опросника,
  ответы на входные вопросы уровней, ответы по ячейкам и комментарии.
  Статусы ячеек рассчитываются на сервере из сохранённых ответов.
- `spring_session` и `spring_session_attributes` обеспечивают хранение
  сессий Spring Session в PostgreSQL.

Внешние ключи с `ON DELETE CASCADE` обеспечивают удаление зависимых профилей
и прохождений. Индексы по родителю, ребёнку и дате помогают получать список
детей и историю результатов. Сервис хранит до пяти последних прохождений
каждого типа для каждого ребёнка, удаляя самое старое при сохранении нового.

Схема управляется [миграциями Flyway](../backend/src/main/resources/db/migration).
При первом запуске на чистой базе Flyway создаёт таблицы, при обновлении
применяет новые миграции. Hibernate проверяет соответствие схемы моделям
(`ddl-auto: validate`). Данные PostgreSQL сохраняются в Docker-томе
`matrix_users_data`.

## 5. Аутентификация и разграничение доступа

- При регистрации email приводится к нижнему регистру, пароль хешируется
  с помощью BCrypt. После регистрации или входа создаётся аутентифицированная
  сессия Spring Security.
- Сессия хранится в PostgreSQL. Cookie `SESSION` использует `HttpOnly`,
  `Secure` и `SameSite=Lax`. Таймаут бездействия составляет 30 минут,
  допускается до трёх одновременных сессий.
- Изменяющие запросы защищены CSRF. Frontend получает токен через
  `GET /api/auth/csrf`, читает cookie `XSRF-TOKEN` и отправляет его
  в заголовке `X-XSRF-TOKEN`.
- Без аутентификации доступны регистрация, вход и получение CSRF-токена.
  Для операций с детьми, прохождениями и отчётами backend проверяет
  принадлежность запрашиваемого объекта текущему пользователю.
  Чужой объект возвращается как `404 NOT_FOUND`.
- При выходе завершается текущая сессия. Удаление аккаунта требует пароля,
  удаляет данные пользователя и завершает все его сессии.

## 6. Прохождение опросника и расчёт результата

Определение методики находится в
[QuestionsData.json](../backend/src/main/resources/QuestionsData.json).
Опросник версии `1.0` содержит семь уровней, ячейки, входные вопросы и вопросы
о поведении. Backend загружает его при старте и выдаёт JSON вместе с ETag.
Frontend проверяет формат ответа и управляет последовательностью шагов.

```mermaid
sequenceDiagram
    participant U as Пользователь
    participant F as Frontend
    participant B as Backend
    participant D as PostgreSQL

    U->>F: Выбирает ребёнка
    F->>B: GET /api/questionnaires/COMMUNICATION_MATRIX
    B-->>F: Версия и структура опросника
    U->>F: Отвечает на вопросы
    F->>B: POST /api/children/{childId}/attempts
    B->>B: Проверка владельца, версии, структуры и ответов
    B->>D: Сохранение ответов
    D-->>B: Идентификатор прохождения
    B->>B: Расчёт статусов ячеек
    B-->>F: Результат с рассчитанными статусами
    F-->>U: Матрица и история результатов
```

Для входных вопросов уровней используются коды `yes`, `noStop` и
`noOutgrown`. Ответы о поведении имеют вес 0 (`notUsed`), 1 (`emerging`),
2 (`mastered`). Frontend формирует полную структуру ответов, включая
пропущенные после остановки уровни. `MatrixAttemptValidator` проверяет версию,
идентификаторы, полноту ответов, отсутствие повторов и длину комментариев
(до 1000 символов).

`MatrixScoringService` рассчитывает долю набранных баллов от максимально
возможных отдельно для каждой ячейки.

| Результат | Условие |
| --- | --- |
| `NOT_USED` | Менее 40% |
| `EMERGING` | От 40% до менее 80% |
| `MASTERED` | От 80% |
| `SURPASSED` | Уровень помечен как переросший (`noOutgrown`) |

Frontend также рассчитывает предварительное представление матрицы для
интерфейса. Backend повторно вычисляет статусы из сохранённых ответов при
получении результата и формировании PDF.

## 7. PDF и отправка результата

`MatrixReportService` получает сохранённое прохождение с проверкой владельца,
рассчитывает статусы и передаёт их в `MatrixPdfService`. PDF формируется
из HTML-шаблона Thymeleaf, CSS и встроенных шрифтов Inter через OpenHTMLtoPDF.
Он возвращается пользователю с типом `application/pdf` и заголовком
`Cache-Control: no-store`.

Для отправки контроллер проверяет согласие на передачу данных в DTO
`SendToCenterRequest`, а `CenterSendService` проверяет признак предыдущей отправки. Получатель выбирается на сервере по
`recipient: SLOVA` из `LOGOCENTER_EMAIL` либо по `recipient: CUSTOM` и
указанному `email`. `CenterMailSender` отправляет письмо с PDF-вложением
через настроенный SMTP-сервер. Адрес родителя используется в `Reply-To`.
Время `sent_to_center_at` устанавливается после успешного вызова почтового
сервиса. При повторном запросе к уже отправленному прохождению возвращается
`ALREADY_SENT`.

## 8. REST API

Все маршруты имеют префикс `/api`.

| Метод | Путь | Назначение |
| --- | --- | --- |
| GET | `/auth/csrf` | Получить CSRF-токен |
| POST | `/auth/register` | Зарегистрироваться |
| POST | `/auth/login` | Войти в аккаунт |
| GET | `/auth/me` | Получить текущего пользователя |
| POST | `/auth/logout` | Выйти из аккаунта |
| DELETE | `/auth/me` | Удалить аккаунт |
| GET, POST | `/children` | Список детей, создание профиля |
| GET, PUT, DELETE | `/children/{childId}` | Получение, изменение, удаление профиля |
| GET | `/questionnaires/{testType}` | Получить опросник |
| GET, POST | `/children/{childId}/attempts?testType=COMMUNICATION_MATRIX` | История и сохранение прохождения |
| GET, DELETE | `/attempts/{attemptId}` | Получение или удаление прохождения |
| GET | `/attempts/{attemptId}/pdf` | Скачать PDF |
| POST | `/attempts/{attemptId}/send` | Отправить PDF получателю |

В MVP backend поддерживает только `COMMUNICATION_MATRIX`.
Коллекция для проверки API находится в
[backend/postman-tests](../backend/postman-tests).

## 9. Развёртывание и CI/CD

[Docker Compose](../docker-compose.yml) запускает PostgreSQL, backend и nginx.
Nginx отдаёт статические файлы React, направляет `/api/` в Spring Boot и
возвращает `index.html` для клиентских маршрутов. Внешний TLS-прокси
завершает HTTPS и передаёт `X-Forwarded-Proto`. База и backend доступны
снаружи Docker-сети только через loopback хоста.

Конфигурация разделена между [корневым .env.example](../.env.example)
(nginx) и [backend/.env.example](../backend/.env.example) (БД, SMTP, логоцентр).
Рабочие файлы `.env` исключены из Git.

В [GitHub Actions](../.github/workflows) настроены следующие процессы.

- `frontend-ci.yml` — установка зависимостей, ESLint, Prettier, сборка frontend.
- `smoke-test.yml` — запуск Spring Boot и проверка Flyway на отдельной PostgreSQL.
- `api-tests.yml` — ручной запуск Postman/Newman при включённой переменной
  `ENABLE_CONTRACT_TESTS` на изолированном тестовом стенде.
- `dev-server.yml` — при push в `develop` или ручном запуске собирает образы
  backend и nginx, публикует их в GHCR с тегами SHA коммита и `latest`,
  затем вызывает скрипт развёртывания на VPS по SSH.

```mermaid
flowchart LR
    TASK["Ветка задачи"] -->|PR| DEV["develop"]
    DEV -->|CI/CD| GHCR["GHCR"]
    GHCR --> VPS["Dev-сервер"]
    DEV -->|Релизный PR| MAIN["main"]
    MAIN --> RELEASE["GitHub Release"]
```

Подробные инструкции по запуску и настройке HTTPS находятся в
[README.md](../README.md) и [DEPLOY.md](../DEPLOY.md).

## 10. Границы MVP

- Поддерживается методика «Матрица коммуникаций». Сенсорный профиль остаётся
  запланированной функциональностью.
- Политика конфиденциальности временно представлена заглушкой, адрес логоцентра
  используется тестовый.
- Текущий MVP размещается на dev-сервере. Развёртывание у заказчика
  согласовывается отдельно.
