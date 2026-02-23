# ============================================================
# Stage 1: Install dependencies (cached layer)
# ============================================================
FROM node:20-bookworm-slim AS deps
WORKDIR /app

COPY package.json package-lock.json ./
RUN npm ci --ignore-scripts

# ============================================================
# Stage 2: Test runtime with Playwright browsers pre-installed
# ============================================================
FROM mcr.microsoft.com/playwright:v1.50.0-noble AS runner
WORKDIR /app

COPY --from=deps /app/node_modules ./node_modules
COPY . .

RUN mkdir -p allure-results test-results playwright-report playwright/.auth

USER pwuser

CMD ["npx", "tsx", "scripts/run-tests.ts", "--ci"]
