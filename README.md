# Energy Dashboard UI

Angular SPA frontend for the **Solargy Dashboard powered by Shell Global** — a solar energy admin dashboard.

## Tech Stack

- **Angular 19** (standalone components)
- **TypeScript 5.6**
- **Chart.js 4** + **ng2-charts 6**
- **SCSS** with CSS custom properties for theming

## Getting Started

### Prerequisites

- Node.js 22+
- npm 10+
- Backend API running on `http://localhost:8080` (see `energy-dashboard-api`)

### Install

```bash
cd energy-dashboard-ui
npm install
```

### Run

```bash
npx ng serve
```

Open **http://localhost:4200**. Login with `admin` / `admin123`.

### Build

```bash
npx ng build
```

Output: `dist/energy-dashboard-ui/`

## Features

### Authentication
- Login page with credential validation against the backend API
- Session-based auth stored in `sessionStorage`
- Route guard redirects unauthenticated users to `/login`

### Dashboard (`/dashboard`)
- **User typeahead search** — debounced search dropdown filtering 20 users by name
- **"Viewing: [UserName]"** label showing the currently selected user
- **Period selector** — Current Week / Month / Year
- **Line chart** — blue line for generation, pink line for consumption (Chart.js)
- **Stats panel** — total kWh, daily min/max for generation and consumption
- **Alert banner** — appears when total consumption exceeds the configured threshold

### Monthly Overview (top bar, always visible)
- Energy Generation, Energy Consumption, and Export to Grid for the current month
- Updates when a different user is selected

### Profile Settings (`/profile-settings`)
- Edit admin display name (synced with backend and "Welcome" header)
- Light / Dark theme toggle (persisted in `localStorage`)

### Settings (`/settings`)
- Edit global alert threshold (default 500 kWh, persisted via API)

## Routes

| Path                | Component              | Guard |
|---------------------|------------------------|-------|
| `/login`            | LoginComponent         | —     |
| `/dashboard`        | DashboardComponent     | Auth  |
| `/profile-settings` | ProfileSettingsComponent| Auth  |
| `/settings`         | SettingsComponent      | Auth  |

All authenticated routes render inside a layout shell with a left sidebar and top bar.

## Theming

Two themes available, toggled from Profile Settings:

- **Light** (default) — white backgrounds, dark text
- **Dark** — dark backgrounds, light text

Theme preference is saved in `localStorage` and applied via CSS custom properties on `<body>`. Shell brand colors: yellow `#FBCE07`, red `#DD1D21`, dark gray `#404040`.

## Project Structure

```
src/app/
├── app.component.ts
├── app.config.ts
├── app.routes.ts
├── guards/
│   └── auth.guard.ts
├── models/
│   ├── auth.model.ts
│   ├── energy.model.ts
│   ├── settings.model.ts
│   └── user.model.ts
├── services/
│   ├── admin.service.ts
│   ├── auth.service.ts
│   ├── energy.service.ts
│   ├── settings.service.ts
│   ├── theme.service.ts
│   └── user.service.ts
├── layout/
│   ├── layout.component.ts
│   ├── sidebar/
│   │   └── sidebar.component.ts
│   └── top-bar/
│       └── top-bar.component.ts
└── pages/
    ├── login/
    │   └── login.component.ts
    ├── dashboard/
    │   └── dashboard.component.ts
    ├── profile-settings/
    │   └── profile-settings.component.ts
    └── settings/
        └── settings.component.ts
```

## Environment

API base URL is configured in `src/environments/environment.ts`:

```ts
export const environment = {
  production: false,
  apiUrl: 'http://localhost:8080'
};
```
