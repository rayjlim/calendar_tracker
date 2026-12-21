[![PHP Composer](https://github.com/rayjlim/calendar_tracker/actions/workflows/php.yml/badge.svg)](https://github.com/rayjlim/calendar_tracker/actions/workflows/php.yml)
[![Node.js CI](https://github.com/rayjlim/calendar_tracker/actions/workflows/node.js.yml/badge.svg)](https://github.com/rayjlim/calendar_tracker/actions/workflows/node.js.yml)

# Calendar Tracker

A personal goal-tracking application inspired by the [Strides](https://www.stridesapp.com/), Habit, and Don't break the Chain apps.

The project is split into a Lumen (Laravel) REST API backend and a React Native Web frontend
that visualizes tracked goals with Chart.js.

## Features

- REST API for logging and retrieving goal records
- Configurable tracks, each with its own goal target, points, and averaging period
- Yearly and same-day analytics endpoints
- Aggregated metrics and scheduled email reports
- Chart-based frontend for trends, heatmaps, and progress

## Tech Stack

| Layer | Technology |
| --- | --- |
| Backend | PHP 7.3+ / 8.0, Lumen 8 |
| Frontend | React 17, React Native Web, Chart.js 4 |
| Testing | PHPUnit, Codeception (backend); React Testing Library (frontend) |
| Tooling | Composer, npm |

## Project Structure

```
calendar_tracker/
├── backend/     Lumen API (routes, controllers, models, database)
├── frontend/    React Native Web client
├── docs/        Additional documentation
└── scripts/     Deployment and release helpers
```

## Getting Started

### Prerequisites

- PHP 7.3 or 8.0 with the `xml` and `mbstring` extensions
- [Composer](https://getcomposer.org/)
- Node.js and npm
- A MySQL-compatible database

On Debian/Ubuntu, the PHP packages can be installed with:

```bash
apt install php8.2 php8.2-cli php8.2-common php8.2-xml php8.2-mbstring
```

### Backend Setup

```bash
cd backend
composer install
```

1. Create the database using the schema under `backend/database/migrations/`.
2. Copy `.env.example` to `.env` (and `.env.production` for deployments), then update the
   database credentials and application settings.

This sets up the API.

### Frontend Setup

```bash
cd frontend
npm install
npm run start
```

## Available Scripts

### Backend

| Command | Description |
| --- | --- |
| `vendor/bin/phpunit` | Run the test suite |
| `vendor/bin/phpcs` | Lint the source (`cs-ruleset.xml`) |
| `vendor/bin/phpstan analyse` | Static analysis |
| `vendor/bin/codecept run unit` | Run Codeception unit tests |

### Frontend

| Command | Description |
| --- | --- |
| `npm run start` | Start the development server |
| `npm run build` | Create a production build |
| `npm run test` | Run the test suite |
| `npm run analyze` | Inspect the production bundle size |

## Documentation

See the [additional docs](docs/index.md) for project notes and the
[GitHub issue tracker](https://github.com/rayjlim/calendar_tracker/issues) for open work.

## Troubleshooting

### Deployment error

```
Parse error: syntax error, unexpected '?', expecting variable (T_VARIABLE)
in .../vendor/slim/slim/Slim/Factory/AppFactory.php on line 84
```

This is caused by the host running an outdated PHP version. Set the domain to use a
supported PHP version (8.0+) to resolve it.

## License

Released under the [MIT License](LICENSE).

## Links

- [Repository](https://github.com/rayjlim/calendar_tracker)
