# Build without apt-get: the official Node image already ships curl, wget and
# OpenSSL (needed by Prisma), so the build does not depend on archive.ubuntu.com.

FROM node:22-bookworm AS build
WORKDIR /app

# Coolify passes build-time variables as build args. Only the NEXT_PUBLIC_*
# values are needed here: they are baked into the client bundle. Server secrets
# (DATABASE_URL, NEXTAUTH_SECRET, ...) are runtime-only and stay out of the image.
ARG TZ=Europe/Vienna
ARG NEXT_PUBLIC_TICKET_SALE_DATE
ARG NEXT_PUBLIC_ALUMNI_TICKET_SALE_DATE
ARG NEXT_PUBLIC_PICKUP_DATE_1
ARG NEXT_PUBLIC_PICKUP_DATE_1_START_TIME
ARG NEXT_PUBLIC_PICKUP_DATE_1_END_TIME
ARG NEXT_PUBLIC_PICKUP_DATE_2
ARG NEXT_PUBLIC_PICKUP_DATE_2_START_TIME
ARG NEXT_PUBLIC_PICKUP_DATE_2_END_TIME
ARG NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY

ENV NEXT_TELEMETRY_DISABLED=1

# Install dependencies first so this layer is cached when only source changes.
# postinstall runs `prisma generate`, so the schema must be present.
COPY package.json package-lock.json ./
COPY prisma ./prisma
RUN --mount=type=cache,target=/root/.npm npm ci

COPY . .
RUN --mount=type=cache,target=/app/.next/cache npm run build


FROM node:22-bookworm AS runtime
WORKDIR /app

ENV NODE_ENV=production \
    NEXT_TELEMETRY_DISABLED=1 \
    TZ=Europe/Vienna \
    PORT=3000 \
    HOSTNAME=0.0.0.0

# node_modules includes the Prisma CLI (devDependency) for migrations at start.
COPY --from=build /app/package.json /app/package-lock.json ./
COPY --from=build /app/node_modules ./node_modules
COPY --from=build /app/prisma ./prisma
COPY --from=build /app/public ./public
COPY --from=build /app/.next ./.next
COPY --from=build /app/next.config.js ./next.config.js

EXPOSE 3000

# Migrations used to run during the Nixpacks install step; run them on start
# instead, against the runtime database.
CMD ["sh", "-c", "npx prisma migrate deploy && npm start -- -p 3000 -H 0.0.0.0"]
