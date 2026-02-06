# TabHub Monorepo

This is a monorepo for the TabHub application, managed with [Turbo](https://turbo.build/repo).

## Structure

```
.
├── apps/
│   ├── app/          # React frontend application
│   └── core/         # NestJS backend server
├── package.json      # Root package.json with workspace configuration
├── turbo.json        # Turbo configuration
└── .env.example      # Environment variable examples
```

## Prerequisites

- Node.js >= 16.0.0
- npm >= 8.0.0

## Getting Started

### 1. Install Dependencies

```bash
npm install
```

This will install dependencies for all workspaces.

### 2. Set Up Environment Variables

Copy the example environment files and fill in your values:

```bash
# For the frontend app
cp apps/app/.env.example apps/app/.env

# For the backend core
cp apps/core/.env.example apps/core/.env
```

Make sure to update the values in `.env` files with your actual configuration.

### 3. Development

Run all apps in development mode:

```bash
npm run dev
```

Or run specific apps:

```bash
# Frontend only
npm run dev --workspace=@tabhub-official/tabhub-app

# Backend only
npm run dev --workspace=tab-server
```

### 4. Build

Build all apps:

```bash
npm run build
```

Build specific app:

```bash
npm run build --workspace=@tabhub-official/tabhub-app
npm run build --workspace=tab-server
```

## Available Scripts

### Root Level

- `npm run build` - Build all apps
- `npm run dev` - Run all apps in development mode
- `npm run start` - Start all apps
- `npm run lint` - Lint all apps
- `npm run lint:fix` - Fix linting issues in all apps
- `npm run format` - Format code in all apps
- `npm run check` - Check linting and formatting in all apps
- `npm run test` - Run tests in all apps
- `npm run clean` - Clean build artifacts and node_modules

### App Level

Each app has its own scripts. See individual `package.json` files for details.

## Code Quality

### Linting

This monorepo uses ESLint for code linting. Configuration is shared at the root level.

```bash
# Lint all apps
npm run lint

# Fix linting issues
npm run lint:fix
```

### Formatting

Prettier is used for code formatting with shared configuration.

```bash
# Format all code
npm run format

# Check formatting
npm run check
```

### Pre-commit Hooks

This project uses [Husky](https://typicode.github.io/husky/) and [lint-staged](https://github.com/okonet/lint-staged) to automatically lint and format code before commits.

## Turbo

This monorepo uses [Turbo](https://turbo.build/repo) for:

- **Caching**: Build outputs are cached to speed up subsequent builds
- **Parallel Execution**: Tasks run in parallel across workspaces
- **Dependency Management**: Turbo understands workspace dependencies

### Turbo Commands

Turbo automatically handles task orchestration. You can also use Turbo directly:

```bash
# Run a specific task
npx turbo run build

# Run with filtering
npx turbo run build --filter=@tabhub-official/tabhub-app

# Clear cache
npx turbo run build --force
```

## Workspaces

This monorepo uses npm workspaces. Workspaces are defined in the root `package.json`:

- `apps/app` - React frontend
- `apps/core` - NestJS backend

## Environment Variables

### Frontend (apps/app)

See `apps/app/.env.example` for required environment variables.

Key variables:
- `REACT_APP_ENV` - Environment (DEVELOPMENT | PRODUCTION)
- `REACT_APP_FIREBASE_*` - Firebase configuration
- `REACT_APP_BACKEND_URL` - Backend API URL
- `REACT_APP_BACKEND_WS_URL` - WebSocket URL

### Backend (apps/core)

See `apps/core/.env.example` for required environment variables.

Key variables:
- `SERVER_PORT` - Server port (default: 8080)
- `NODE_ENV` - Node environment
- `FIREBASE_SECRET` - Firebase Admin SDK credentials (JSON string)
- `OPENAI_API_KEY` - OpenAI API key
- `GOOGLE_CLOUD_STORAGE_BUCKET` - GCS bucket name
- `REDIS_HOST` / `REDIS_PORT` - Redis configuration

## Contributing

1. Make your changes
2. Ensure code passes linting: `npm run lint`
3. Format your code: `npm run format`
4. Commit your changes (pre-commit hooks will run automatically)

## Troubleshooting

### Clear Cache

If you encounter build issues, try clearing Turbo cache:

```bash
npx turbo run build --force
```

### Clean Install

For a fresh start:

```bash
npm run clean
npm install
```

### Workspace Issues

If workspace dependencies aren't resolving correctly:

```bash
rm -rf node_modules apps/*/node_modules
npm install
```
