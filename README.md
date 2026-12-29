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
| Backend | Laravel (PHP), Sanctum for login tokens |
| Database | MySQL |

## Project status

- Done: register, login and logout, a home page for each role, five service categories, basic service request form
- Partly done: Google Sign-In (the code is ready, but it needs a Google client ID)
- Next: provider profile and verification
- Later: matching, price estimate, quotes and bookings

## Folder structure

```
SewaQuote/
├── frontend/                 React app
│   └── src/
│       ├── main.tsx          Starts the React app
│       ├── App.tsx           Links each URL to a page
│       ├── index.css         Tailwind and brand colours
│       ├── types.ts          Shapes of the data from Laravel
│       ├── api/              Functions that call Laravel
│       ├── context/          Remembers who is signed in
│       ├── pages/            One file for each screen
│       │   ├── auth/         Login, Register, Complete profile
│       │   ├── customer/     Home, New request
│       │   ├── provider/     Home
│       │   ├── admin/        Home
│       │   └── management/   Home
│       ├── components/       Parts used by many pages (Button, Input, layouts)
│       └── utils/            Helper functions (validation, districts)
│
└── backend/                  Laravel app
    ├── app/
    │   ├── Http/Controllers/ Receive requests and return answers
    │   ├── Http/Middleware/  Check the user's role
    │   ├── Models/           One class for each database table
    │   └── Services/         Check Google Sign-In tokens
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

| New file | Folder |
|---|---|
| Page for one role | `frontend/src/pages/customer`, `provider`, `admin` or `management` |
| Function that calls the backend | `frontend/src/api` |
| Reusable button, input or card | `frontend/src/components` |
| API URL | `backend/routes/api.php` |
| API logic and input checks | `backend/app/Http/Controllers` |

Names: React pages and components use `PascalCase` (`Login.tsx`), helper files use `camelCase` (`validation.ts`), and Laravel controllers end in `Controller`.

## How to run

You need Node.js, PHP, Composer and MySQL.

**Backend, first time only**

```bash
cd backend
composer install
cp .env.example .env
php artisan key:generate
mysql -u root -e "CREATE DATABASE IF NOT EXISTS sewaquote"
php artisan migrate --seed
```

If your MySQL has a password, add `-p` to the `mysql` command and set `DB_PASSWORD` in `backend/.env`.

`--seed` adds the service categories and one test user for each role. The test emails and password are in `backend/database/seeders/UserSeeder.php`. They are only for your own computer.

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

## API

All addresses start with `http://localhost:8000/api`.

| Method and address | Who can use it | What it does |
|---|---|---|
| `POST /auth/register` | Everyone | Makes a customer or provider account |
| `POST /auth/login` | Everyone, 5 attempts a minute | Checks the password and returns a token |
| `POST /auth/google` | Everyone | Signs in with Google |
| `GET /auth/me` | Signed-in users | Returns the signed-in user |
| `POST /auth/logout` | Signed-in users | Cancels the token |
| `GET /services` | Everyone | Lists categories and services |
| `GET /services/{id}/questions` | Customer | Lists the questions for one service |
| `GET /requests` | Customer | Lists the customer's own requests |
| `POST /requests` | Customer | Saves a new request |

## Google Sign-In

1. In [Google Cloud Console](https://console.cloud.google.com/auth/clients), create an OAuth client of type "Web application".
2. Under "Authorised JavaScript origins", add `http://localhost` and `http://localhost:5173`.
3. Put the client ID in `GOOGLE_CLIENT_ID` in `backend/.env`.
4. Copy `frontend/.env.example` to `frontend/.env`, and put the same ID in `VITE_GOOGLE_CLIENT_ID`.
5. Restart both servers.

## Checks

- Frontend: `npm run build` and `npm run lint`
- Backend: `php artisan test`

Never commit `.env` files. They hold passwords and keys.
