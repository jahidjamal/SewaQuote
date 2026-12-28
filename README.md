# SewaQuote

SewaQuote is a web platform for home services in Nepal. Customers ask for a service, and local providers send quotes.
It is a final-year project with four user roles: customer, provider, admin and management team.

## How it works

```
React pages (frontend)  -->  Laravel API (backend)  -->  MySQL database
     what users see           rules and security           saved data
```

The frontend and backend are separate apps in one repository. The frontend never talks to the database directly.

## Technology

| Part | Tools |
|---|---|
| Frontend | React, TypeScript, Tailwind CSS, Vite |
| Backend | Laravel (PHP) |
| Database | MySQL (planned; the new backend uses Laravel's default SQLite file until MySQL is connected) |

## Project status

- Done: login and register page design, form checks, project structure
- Next: MySQL connection, login and register API
- Later: Google sign-in, service requests, quotes and bookings

## Folder structure

```
SewaQuote/
├── frontend/                 React app
│   └── src/
│       ├── main.tsx          Starts the React app
│       ├── App.tsx           Links each URL to a page
│       ├── index.css         Tailwind and brand colours
│       ├── pages/            One file for each screen
│       │   └── auth/         Login and Register
│       ├── components/       Parts used by many pages (Button, Input, AuthLayout)
│       └── utils/            Helper functions (validation)
│
└── backend/                  Laravel app
    ├── app/
    │   ├── Http/Controllers/ Receive requests and return answers
    │   └── Models/           One class for each database table
    ├── routes/               List of backend URLs
    ├── database/
    │   ├── migrations/       Create the database tables
    │   ├── factories/        Make fake data for tests
    │   └── seeders/          Add starting data
    ├── config/               Laravel settings
    ├── tests/                Automatic tests
    └── .env.example          Sample settings (copy to .env)
```

The other backend folders (`bootstrap`, `public`, `resources`, `storage`) come with Laravel and rarely need changes.

Setup files in `frontend/`:

| File | Purpose |
|---|---|
| `index.html` | The single web page that React loads into |
| `package.json`, `package-lock.json` | List of packages, and their exact versions |
| `tsconfig.json` | TypeScript settings |
| `vite.config.ts` | Settings for Vite, which runs and builds the app |
| `.oxlintrc.json` | Code checking rules |

In VS Code, `.vscode/settings.json` groups most of these under `package.json` and hides `node_modules`, `vendor` and `dist`.

## Where to put new files

Add these folders when the first file for them is written, so there are no empty folders.

| New file | Folder |
|---|---|
| Page for one role | `frontend/src/pages/customer`, `provider`, `admin` or `management` |
| Function that calls the backend | `frontend/src/api` |
| Reusable button, input or card | `frontend/src/components` |
| API URL | `backend/routes/api.php` |
| API logic | `backend/app/Http/Controllers` |
| Input checking rules | `backend/app/Http/Requests` |

Names: React pages and components use `PascalCase` (`Login.tsx`), helper files use `camelCase` (`validation.ts`), and Laravel controllers end in `Controller`.

## How to run

You need Node.js, PHP and Composer.

**Backend, first time only**

```bash
cd backend
composer install
cp .env.example .env
php artisan key:generate
touch database/database.sqlite
php artisan migrate
```

**Backend** runs at http://localhost:8000

```bash
cd backend
php artisan serve
```

**Frontend** runs at http://localhost:5173 (use a second terminal)

```bash
cd frontend
npm install
npm run dev
```

## Checks

- Frontend: `npm run build` and `npm run lint`
- Backend: `php artisan test`

Never commit `.env` files. They hold passwords and keys.
