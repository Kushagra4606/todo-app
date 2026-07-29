# To-Do App — React Native (TypeScript) + Node.js/Express + MongoDB

A full-stack mobile To-Do app: a React Native CLI (TypeScript) client with JWT
authentication, backed by a Node.js/Express + MongoDB REST API.

```
todo-app/
├── backend/     Node.js + Express + MongoDB + TypeScript REST API
└── frontend/    React Native CLI + TypeScript mobile app (Android-first)
```

---

## 1. Feature checklist (mapped to the assignment brief)

| Requirement | Where it's implemented |
|---|---|
| Register with email/password | `backend/src/controllers/authController.ts` (`register`), `frontend/src/screens/RegisterScreen.tsx` |
| Log in with credentials | `authController.ts` (`login`), `frontend/src/screens/LoginScreen.tsx` |
| Add tasks: title, description, date-time, deadline, priority | `frontend/src/screens/AddEditTaskScreen.tsx`, `backend/src/models/Task.ts` |
| Mark tasks complete | `TaskItem.tsx` checkbox → `toggleTask` thunk → `PATCH /tasks/:id/toggle` |
| Delete tasks | `TaskItem.tsx` delete button → `removeTask` thunk → `DELETE /tasks/:id` |
| View task list with status | `frontend/src/screens/TaskListScreen.tsx` |
| Backend API (Node.js + MongoDB) | `backend/` (Express + Mongoose) |
| React Native CLI + TypeScript | `frontend/` (RN 0.74, strict TS) |
| Authentication system | Custom JWT auth (bcrypt-hashed passwords, signed tokens, protected routes) |
| State management | Redux Toolkit (`authSlice`, `tasksSlice`) |
| Clean, commented, organized code | See inline comments throughout; layered structure below |
| **Bonus:** due dates | `deadline` + `scheduledAt` fields |
| **Bonus:** priority + deadline + time sort algorithm | `utils/sortTasks.ts` (backend and frontend) — see §4 |
| **Bonus:** categories/tags | `category` field on tasks |
| **Bonus:** filtering | Pending / Completed / All chips on the task list |
| **Bonus:** visually distinctive UI | Custom dark theme, priority color-coding, FAB, empty state — see `frontend/src/theme/` |

---

## 2. Architecture

**Backend** — layered Express app:
```
src/
├── config/db.ts            Mongo connection
├── models/                 Mongoose schemas (User, Task)
├── middleware/auth.ts      JWT verification middleware
├── controllers/            Route handler logic
├── routes/                 Route definitions
├── utils/sortTasks.ts      Hybrid urgency-scoring algorithm
└── server.ts                Express app entry point
```
Passwords are hashed with bcrypt before saving (never stored in plaintext).
Every `/api/tasks` route requires a valid `Authorization: Bearer <token>`
header, and all queries are scoped to `req.userId` so users can only ever
see their own tasks.

**Frontend** — layered RN app with Redux Toolkit for state:
```
src/
├── api/          Axios calls (auth.ts, tasks.ts) + a client with a JWT interceptor
├── store/        Redux Toolkit slices (authSlice, tasksSlice) + typed hooks
├── navigation/   Auth stack vs. main app stack, switched by auth state
├── screens/      Login, Register, TaskList, AddEditTask
├── components/   Reusable presentational pieces (TaskItem, CustomButton, etc.)
├── theme/        Centralized color palette + typography
├── utils/        AsyncStorage wrapper, sort algorithm
└── types/        Shared TypeScript types
```
On cold start, the app checks `AsyncStorage` for a saved JWT (`bootstrapAuth`
thunk) so users stay logged in between sessions. `AppNavigator` renders the
auth flow or the main app flow purely based on whether a token is present in
the Redux store — no manual "isLoggedIn" flag to keep in sync.

---

## 3. Running it

### Backend
```bash
cd backend
npm install
cp .env.example .env        # then fill in MONGO_URI / JWT_SECRET
npm run dev                 # http://localhost:5000
```
Needs a MongoDB instance — either local (`mongod`) or a free
[MongoDB Atlas](https://www.mongodb.com/atlas) cluster; just drop the
connection string into `.env` as `MONGO_URI`.

### Frontend
The `frontend/` folder ships the app's **source code**; it deliberately does
not include the generated native `android/`/`ios/` folders (those are large,
mostly-binary/boilerplate, and not meaningful to hand-edit). To run it:

```bash
# 1. Scaffold a fresh RN CLI TypeScript project (creates android/ and ios/)
npx @react-native-community/cli init TodoAppShell --template react-native-template-typescript

# 2. Copy this project's source over the generated shell
cp -r frontend/src TodoAppShell/src
cp frontend/App.tsx TodoAppShell/App.tsx
cp frontend/package.json TodoAppShell/package.json   # merge if you changed the shell's version

# 3. Install dependencies
cd TodoAppShell
npm install

# 4. Point the API base URL at your backend (already defaults to the
#    Android emulator's localhost alias, 10.0.2.2 — change it in
#    src/api/client.ts if you're using a physical device or iOS simulator)

# 5. Run on Android
npx react-native run-android
```

> The `@react-native-community/datetimepicker` package auto-links on RN CLI
> 0.74+, so no manual native linking should be required — just a rebuild
> after `npm install`.

---

## 4. The sorting algorithm (bonus)

`utils/sortTasks.ts` (implemented identically on both backend and frontend
for instant client-side re-sorting) blends three signals into one urgency
score instead of doing a rigid "sort by priority, then by date":

- **Priority weight** — high = 3, medium = 2, low = 1
- **Time to deadline** — the closer the deadline, the higher the score
- **Overdue bonus** — an incomplete, overdue task always floats to the top

A hard multi-key sort (priority first, deadline second) would let a
low-priority task due in two minutes get buried under a stack of
high-priority tasks due next month. Blending the signals into one score
means genuine urgency can override priority, while priority still acts as a
tiebreaker between similarly-urgent tasks. Completed tasks are always sunk
to the bottom regardless of score.

---

## 5. Design notes

The UI uses a dark, focused palette (deep indigo background, soft violet
primary) with a semantic red/amber/green trio for priority, so status is
readable at a glance without reading text. Key interactions:
- Tap a task to edit it; tap the circle to complete it; tap ✕ to delete
  (with a confirmation prompt).
- Filter chips (All / Pending / Completed) instantly re-filter and re-sort
  on-device.
- A floating action button opens the add-task form.
- Pull-to-refresh re-fetches from the server.

---

## 6. What I'd add with more time

- Swipe-to-delete / swipe-to-complete gestures
- Push notifications for approaching deadlines
- Offline support with a local cache and background sync
- Unit tests for the sorting algorithm and auth reducers (Jest)
- Refresh tokens instead of a single long-lived JWT
