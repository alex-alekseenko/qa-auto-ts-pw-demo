# qa-auto-ts-pw-demo

![Playwright](https://img.shields.io/badge/Playwright-^1.50.0-45ba4b?logo=playwright&logoColor=white)
![TypeScript](https://img.shields.io/badge/TypeScript-^5.7.0-3178c6?logo=typescript&logoColor=white)
![Node.js](https://img.shields.io/badge/Node.js-20_LTS-339933?logo=nodedotjs&logoColor=white)
![Allure](https://img.shields.io/badge/Allure_v3-no_Java-ff6600)

Production-grade Playwright + TypeScript E2E automation framework targeting [Plane](https://plane.so) (running locally at `http://localhost:3000`).

**[View the live Allure test report](https://alex-alekseenko.github.io/qa-auto-ts-pw-demo/)**

---

## Table of Contents

- [Tech Stack](#tech-stack)
- [Prerequisites](#prerequisites)
- [Quick Start](#quick-start)
- [CLI Usage](#cli-usage)
- [Environment Configuration](#environment-configuration)
- [Reports](#reports)
- [Docker](#docker)
- [Code Quality](#code-quality)
- [Target Application](#target-application)
- [Project Structure](#project-structure)

---

## Tech Stack

| Tool       | Version                          | Role                       |
| ---------- | -------------------------------- | -------------------------- |
| Playwright | ^1.50.0                          | Browser automation         |
| TypeScript | ^5.7.0                           | Language                   |
| Node.js    | 20 LTS                           | Runtime                    |
| Allure v3  | ^3.1.0 (CLI) / ^3.4.0 (reporter) | Reports (no Java required) |
| Zod        | ^3.23                            | Config validation          |
| tslog      | ^4.10                            | Structured logging         |
| ESLint v9  | flat config                      | Linting                    |
| Prettier   | ^3.4                             | Formatting                 |
| Husky v9   | pre-commit                       | Git hooks                  |
| Docker     | playwright:v1.50.0-noble         | Container                  |

---

## Prerequisites

- **Node.js 20+** — [download](https://nodejs.org/)
- **Plane** running locally at `http://localhost:3000` — see [Target Application](#target-application)
- **Docker** (optional) — only needed for containerised test runs

---

## Quick Start

```bash
# Install dependencies
npm install

# Install Playwright browsers (first time only)
npx playwright install

# Copy environment config and fill in your credentials
cp config/environments.example.yaml config/environments.yaml
# Edit config/environments.yaml with your credentials

# Run smoke tests
npm run test:run -- -s smoke

# Run with UI mode (interactive)
npm run test:run -- --ui
```

> `config/environments.yaml` is gitignored — your credentials stay local.

---

## CLI Usage

All test execution goes through the unified CLI:

```bash
npm run test:run -- [options] [files...]
```

### Options

| Flag                  | Short | Default    | Description                                                                                                                 |
| --------------------- | ----- | ---------- | --------------------------------------------------------------------------------------------------------------------------- |
| `--env <name>`        | `-e`  | `local`    | Target environment (`local` / `dev` / `staging` / `production`). Loads credentials and URLs from `config/environments.yaml` |
| `--suite <name...>`   | `-s`  | _(all)_    | Test suite/tag (`smoke` / `regression` / `auth` / `board` / `critical` or any custom tag). Repeatable                       |
| `--browser <name...>` | `-b`  | `chromium` | Browser project (`chromium` / `firefox` / `webkit` / `mobile-chrome` / `mobile-safari`). Repeatable                         |
| `--workers <n>`       | `-w`  | `1`        | Number of parallel workers                                                                                                  |
| `--retries <n>`       | `-r`  | `1`        | Number of retries for failed tests                                                                                          |
| `--headed`            |       | `false`    | Run browsers in headed (visible) mode                                                                                       |
| `--ci`                |       | `false`    | CI mode — sets `CI=true` (enables `forbidOnly` + `blob` reporter), forces headless                                          |
| `--shard <x/y>`       |       | —          | Split tests across parallel CI runners (e.g. `--shard 1/4` runs 1st quarter)                                                |
| `--debug`             |       | `false`    | Open Playwright Inspector for step-by-step debugging                                                                        |
| `--ui`                |       | `false`    | Open Playwright visual test runner                                                                                          |
| `--dry-run`           | `-d`  | `false`    | Print the resolved command without executing                                                                                |
| `--report`            |       | `false`    | Generate Allure report to `allure-report/` after run                                                                        |

### Examples

```bash
# Smoke tests on staging
npm run test:run -- -e staging -s smoke

# Regression with 4 workers on firefox
npm run test:run -- -s regression -b firefox -w 4

# Multiple suites
npm run test:run -- -s auth -s board

# Custom tag (e.g. @my-ticket-123 on a test you're debugging)
npm run test:run -- -s my-ticket-123

# CI pipeline with sharding
npm run test:run -- --ci -e staging -s smoke --shard 1/4

# Generate Allure report for CI artifact
npm run test:run -- --ci -e staging -s smoke --report

# Preview command without running
npm run test:run -- -e staging -s smoke --dry-run

# Run a specific test file
npm run test:run -- tests/auth/login.spec.ts

# Debug a specific test
npm run test:run -- --debug tests/auth/login.spec.ts
```

---

## Environment Configuration

All environment-specific data (URLs, credentials) lives in a single YAML file:

```bash
cp config/environments.example.yaml config/environments.yaml
```

The file is keyed by environment name — the CLI's `--env` flag selects which section to use:

```yaml
local:
  base_url: http://localhost:3000
  api_url: http://localhost:3000/api
  test_username: test_user@plane.local
  test_password: changeme

staging:
  base_url: https://staging.example.com
  api_url: https://staging.example.com/api
  test_username: staging_user@example.com
  test_password: changeme

production:
  base_url: https://app.example.com
  api_url: https://app.example.com/api
  test_username: prod_test@example.com
  test_password: changeme
```

Runtime settings (workers, retries, headed, etc.) are controlled exclusively via CLI flags — not stored in config files.

---

## Reports

**[Live Allure Report](https://alex-alekseenko.github.io/qa-auto-ts-pw-demo/)** — interactive test results hosted on GitHub Pages (no setup required).

| Command                                 | What it does                                                                                        |
| --------------------------------------- | --------------------------------------------------------------------------------------------------- |
| `npm run test:run -- -s smoke --report` | Run tests then generate an Allure report to `allure-report/` (no browser — CI-friendly)             |
| `npm run report:allure`                 | Generate and **open** the Allure report interactively (categorised results, history, screenshots)    |
| `npm run report:html`                   | Open Playwright's built-in HTML report (single-page trace viewer with video/screenshot attachments) |

---

## Docker

The Docker setup uses the same CLI — the default command runs `--ci` mode.

> The container uses `extra_hosts` to map `host.docker.internal` to the host machine. If Plane runs on your host at `localhost:3000`, set `base_url: http://host.docker.internal:3000` in your `environments.yaml` so the container can reach it.

```bash
# Build the image
docker compose build

# Run all tests in CI mode (default CMD)
docker compose up --abort-on-container-exit

# Run with a specific environment
TEST_ENV=staging docker compose up --abort-on-container-exit

# Override the command to run a specific suite
docker compose run --rm tests npx tsx scripts/run-tests.ts --ci -s smoke

# Override with custom flags (e.g. staging + regression + 4 workers)
docker compose run --rm tests npx tsx scripts/run-tests.ts --ci -e staging -s regression -w 4

# Generate Allure report inside Docker (results mounted to ./allure-results)
docker compose run --rm tests npx tsx scripts/run-tests.ts --ci -s smoke --report
```

Test results are mounted to the host via volumes (`./allure-results`, `./test-results`, `./playwright-report`).

---

## Code Quality

```bash
npm run lint          # ESLint
npm run lint:fix      # ESLint with auto-fix
npm run format        # Prettier
npm run format:check  # Prettier check
npm run types:check   # TypeScript check (no emit)
```

---

## Target Application

All tests in this repository are written for a specific version of [Plane](https://github.com/makeplane/plane). To set up the exact version the tests target:

```bash
git clone git@github.com:makeplane/plane.git && cd plane && git checkout f53446340b9021c6916259aa9cf772920309415d
```

Follow the Plane self-hosted setup instructions to run it locally at `http://localhost:3000` before executing the tests.

---

## Project Structure

```
├── .dockerignore
├── .gitignore
├── .husky/
│   └── pre-commit                 # lint-staged hook
├── .prettierrc                    # Prettier config
│
├── components/                    # Reusable UI component objects
│   ├── DataTable.ts
│   ├── Modal.ts
│   ├── NavigationBar.ts
│   └── Toast.ts
├── config/
│   ├── environments.example.yaml  # Template — copy and fill in
│   ├── environments.yaml          # Per-env URLs & credentials (gitignored)
│   ├── env.config.ts              # Zod-validated config singleton
│   └── test.config.ts             # Timeouts, viewports, storage state, test tags
├── data/                          # Static test data & templates
│   └── users.example.json
├── fixtures/
│   ├── base.fixture.ts            # Single import for all tests (mergeTests)
│   ├── artifacts.fixture.ts       # Auto-activating failure artifact collection
│   ├── logger.fixture.ts          # Per-test logger injection
│   └── page-objects.fixture.ts    # Page object auto-wiring
├── models/                        # TypeScript interfaces
│   ├── ApiResponse.ts
│   └── User.ts
├── pages/                         # Page Object classes (extend BasePage)
│   ├── BasePage.ts
│   ├── BoardPage.ts
│   ├── DashboardPage.ts
│   ├── IssuePage.ts
│   ├── LoginPage.ts
│   ├── ProjectPage.ts
│   └── SettingsPage.ts
├── reporters/
│   └── logging.reporter.ts       # Custom tslog-based Playwright reporter
├── scripts/
│   ├── run-tests.ts               # CLI entry point (commander)
│   └── lib/
│       ├── cli-options.ts         # Option validation
│       ├── command-builder.ts     # Builds the playwright command
│       └── runner.ts              # Spawns Playwright + Allure report
├── tests/
│   ├── global.setup.ts            # Auth setup (runs once before all projects)
│   ├── global.teardown.ts         # Cleanup
│   ├── auth/                      # Login tests
│   ├── board/                     # Board view & drag-and-drop tests
│   ├── dashboard/                 # Dashboard tests
│   ├── issues/                    # Ticket lifecycle & work item tests
│   ├── settings/                  # Settings tests
│   └── showcase/                  # Demo/example tests (deliberate failures, known issues)
├── types/                         # Type definitions & process.env augmentation
│   ├── env.d.ts
│   └── test-data.types.ts
├── utils/
│   ├── api.helper.ts              # HTTP helper for API calls
│   ├── date.utils.ts              # Date formatting utilities
│   ├── logger.ts                  # tslog instance factory
│   └── test-data.generator.ts     # Dynamic test data builder
│
├── allure.config.mjs              # Allure report configuration
├── docker-compose.yml
├── Dockerfile
├── eslint.config.mts              # ESLint v9 flat config
├── FRAMEWORK_PLAN.md              # Architecture decision log
├── LICENSE                        # GPL-3.0
├── package.json
├── playwright.config.ts
├── README.md
└── tsconfig.json
```
