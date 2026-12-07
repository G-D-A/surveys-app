# Surveys

A small end-to-end feature: surveys in a mobile app. A user sees a list of active surveys, fills one out and submits the answers. The backend stores surveys and responses and serves them over HTTP.

```
.
├── backend/            Node.js + TypeScript + Express + Zod + PostgreSQL
├── mobile/             React Native (Expo) + TypeScript app
└── docker-compose.yml  PostgreSQL for local development
```

## Backend

### Requirements

- Node.js 22.13+ and npm (the mobile app requires it; the same Node works for the backend)
- Docker (only used to run PostgreSQL). Any PostgreSQL 14+ works too, see "Without Docker" below.

### Setup and run

```bash
# 1. Start PostgreSQL (port 5440, user/password/db: surveys)
docker compose up -d

# 2. Install dependencies and configure
cd backend
npm install
cp .env.example .env

# 3. Create tables and add sample surveys
npm run migrate
npm run seed

# 4. Start the API on http://localhost:3000
npm run dev
```

Check that it works: <http://localhost:3000/health> returns `{"status":"ok"}`, and <http://localhost:3000/surveys> returns the active surveys.

Other scripts: `npm run typecheck`, `npm run build`, `npm start` (runs the build).
`migrate` and `seed` can be run repeatedly: tables are created with `IF NOT EXISTS`, seed data is upserted.

### Without Docker

Create a database and put its connection string in `backend/.env`:

```
DATABASE_URL=postgresql://USER:PASSWORD@localhost:5432/DBNAME
```

Then run steps 3 and 4 above.

### Configuration (`backend/.env`)

| Variable       | Default (in `.env.example`)                         | Meaning               |
| -------------- | --------------------------------------------------- | --------------------- |
| `PORT`         | `3000`                                              | API port              |
| `DATABASE_URL` | `postgresql://surveys:surveys@localhost:5440/surveys` | PostgreSQL connection |

### Data model

Two tables (see `backend/migrations/001_init.sql`). Questions and answers are stored as `jsonb`, not as separate tables.

- `surveys`: `id`, `title`, `description`, `status` (`draft` | `active` | `closed`), `questions` (jsonb), `created_at`
- `responses`: `id`, `survey_id` (FK), `user_id`, `answers` (jsonb), `created_at`

### Sample data (seed)

| id    | Title                     | Status | Notes                                              |
| ----- | ------------------------- | ------ | -------------------------------------------------- |
| srv_1 | App feedback              | active | All three question types: text, single_choice, rating |
| srv_2 | Delivery experience       | active | single_choice + optional rating                    |
| srv_3 | New feature ideas (draft) | draft  | Not listed, not answerable                         |
| srv_4 | Summer promo (closed)     | closed | Rejects new answers, results are visible           |

Seed also adds a few demo responses (user ids `seed_user_1`…`seed_user_3`) so the results are not empty. Re-running the seed replaces only these demo responses; everything runs in one transaction.

### API

There is no authentication. The client generates a random user id on app start and sends it in the `X-User-Id` header with requests that need to identify the user.

#### `GET /surveys`

Active surveys with their questions.

```json
[
  {
    "id": "srv_1",
    "title": "App feedback",
    "description": "Tell us what you think about the app",
    "status": "active",
    "questions": [
      { "id": "q1", "text": "What do you like most?", "type": "text", "required": true },
      { "id": "q2", "text": "How fast does the app feel?", "type": "single_choice",
        "required": true, "options": ["fast", "normal", "slow"] },
      { "id": "q3", "text": "Overall rating", "type": "rating", "required": true }
    ]
  }
]
```

#### `POST /surveys/:id/responses`

Headers: `Content-Type: application/json`, `X-User-Id: <user id>`.

```bash
curl -X POST http://localhost:3000/surveys/srv_1/responses \
  -H 'Content-Type: application/json' -H 'X-User-Id: user_123' \
  -d '{"answers":[
        {"questionId":"q1","value":"Great app, very convenient"},
        {"questionId":"q2","selectedOption":"fast"},
        {"questionId":"q3","rating":5}
      ]}'
```

The body may also contain `"surveyId"`, as in the task example; it must match `:id` in the URL.

Returns `201` with `{ "id", "surveyId", "userId", "createdAt" }`.

Server-side validation:

- `X-User-Id` header is required
- body shape is checked with Zod; `rating` must be an integer from 1 to 5; text is at most 2000 characters; null characters (`\u0000`) and broken surrogate pairs (an emoji cut in half) are rejected
- every answer must refer to a question of this survey, no duplicates
- the answer field must match the question type (`value` / `selectedOption` / `rating`); an answer without a value is rejected (skip an optional question by not sending it)
- `selectedOption` must be one of the question's options
- every required question must be answered
- a `single_choice` question must have options (checked when survey data is created, i.e. in the seed)

| Situation                     | Status |
| ----------------------------- | ------ |
| Invalid body or answers       | 400    |
| Body is not valid JSON        | 400    |
| Survey not found, or a draft  | 404    |
| Survey is closed              | 409    |
| Body larger than 512 KB       | 413    |

#### `GET /surveys/:id/results`

Aggregated results for `active` and `closed` surveys (a draft returns 404).

```json
{
  "surveyId": "srv_1", "title": "App feedback", "status": "active", "totalResponses": 3,
  "questions": [
    { "questionId": "q1", "text": "What do you like most?", "type": "text", "answered": 3, "answers": ["Great app", "..."] },
    { "questionId": "q2", "text": "How fast does the app feel?", "type": "single_choice", "answered": 3,
      "options": [{ "option": "fast", "count": 2 }, { "option": "normal", "count": 1 }, { "option": "slow", "count": 0 }] },
    { "questionId": "q3", "text": "Overall rating", "type": "rating", "answered": 3, "average": 4.33,
      "distribution": { "1": 0, "2": 0, "3": 0, "4": 2, "5": 1 } }
  ]
}
```

#### Errors

All errors have the same shape:

```json
{ "error": { "code": "validation_error", "message": "Answers do not match the survey",
             "details": [{ "questionId": "q2", "message": "\"huge\" is not one of the options: fast, normal, slow" }] } }
```

### Design notes

- Layers: `routes/` (HTTP, thin) → `services/` (business logic: surveys, responses, results) → `db.ts` (SQL via `pg`).
- No ORM: plain SQL through `pg` with parameterized queries.
- A user can submit several responses to one survey; the task does not ask to prevent it (a unique index on `(survey_id, user_id)` would be enough to add that).

## Mobile app

React Native (Expo SDK 58) + TypeScript. Zustand for client state, TanStack Query for server state, react-hook-form + zod for the survey form, Expo Router for navigation.

### Requirements

- Node.js 22.13+ and npm (required by Expo SDK 58 / React Native 0.88)
- The backend running (see above)
- One of:
  - **iOS Simulator**: full Xcode installed (`sudo xcode-select -s /Applications/Xcode.app/Contents/Developer`)
  - **Android Emulator**: Android Studio
  - **A real phone** with the Expo Go app, on the same Wi-Fi as your computer

### Setup and run

Start the backend first (steps 1-4 above), then in a second terminal:

```bash
cd mobile
npm install
npm start
```

In the terminal that `npm start` opens press `i` for the iOS Simulator, `a` for the Android Emulator, or scan the QR code with Expo Go on a phone. Expo Go is installed into the simulator automatically.

### API address

The app finds the backend like this:

| Where the app runs   | API address                       | What to do                          |
| -------------------- | --------------------------------- | ----------------------------------- |
| iOS Simulator        | `http://localhost:3000`           | nothing                             |
| Android Emulator     | `http://10.0.2.2:3000`            | nothing                             |
| Real phone (Expo Go) | `http://<your computer IP>:3000`  | set `EXPO_PUBLIC_API_URL` (below)   |

For a real phone, find the IP of your computer on the Wi-Fi network (for example `192.168.0.10`) and start the app with:

```bash
EXPO_PUBLIC_API_URL=http://192.168.0.10:3000 npm start
```

(or copy `mobile/.env.example` to `mobile/.env` and set the variable there). Restart `npm start` after changing it.

### Screens

- **Survey list** (`src/screens/survey-list`): active surveys with title, description and number of questions; loading, empty and error (with "Try again") states; pull down to refresh. Each card has "Take survey" and "Results".
- **Fill survey** (`src/screens/fill-survey`): a text field for `text`, radio buttons for `single_choice`, five stars for `rating`. The form is validated with zod (required questions, option from the list, rating 1-5) and the errors are shown under each question. On success a toast is shown and the app returns to the list. If submitting fails, a clear message is shown and the entered answers are kept.
- **Results** (`src/screens/survey-results`): text answers, votes per option with bars, average rating with a distribution.

### Structure

```
mobile/src
├── app/         only re-exports of screens (Expo Router routes) + the navigation layout
├── root/        global providers (React Query, status bar, toast host) in one place
├── screens/     one folder per screen: composes UI components and feature logic
├── features/    all logic of a feature in one place
│   ├── api/       HTTP client, ApiError, QueryClient
│   ├── session/   random userId (Zustand)
│   ├── toast/     toast store + host component
│   └── surveys/   types, API calls, query hooks, form schema, survey components
├── components/  dumb reusable UI (Button, Card, TextField, RadioGroup, StarRating, ...)
└── constants/   colors
```

- `app/` has no logic: for example `src/app/survey/[id].tsx` is `export { default } from "@/screens/fill-survey"`.
- Components in `components/` know nothing about surveys or the API; they only get props.
- Imports use the `@/` alias (= `src/`).

### How it works

- On the first app start Zustand creates a random `userId` and keeps it in local storage (AsyncStorage via Zustand `persist`; `localStorage` on web), so it stays the same after the app is restarted. The API client sends it in the `X-User-Id` header when submitting a response. No login.
- `features/api/client.ts` is the single place that talks to the backend. Network errors, timeouts (10 s) and backend errors (`{ error: { message } }`) become an `ApiError` with a message that can be shown to the user.
- TanStack Query caches the survey list; the form reads the survey from that cache and keeps it while the user is filling it in (a survey closed in the meantime is rejected by the server with 409, shown as a message). The results query is invalidated after a successful submit.
- Failed requests are retried once for network/server errors, not for 4xx. If refreshing the list or the results fails, the old data stays and a message is shown above it.
- The toast host is rendered once in `root/`, so the toast survives the navigation back to the list.

Other scripts: `npm run typecheck`.
