# CoinDash

A digital wallet app: add money, send money to other users by phone number, and view your balance and transfers.

Built with Next.js, Prisma, PostgreSQL and Turborepo.

## Setup

### Prerequisites

- Node.js 24 or newer
- Docker

### 1. Install

```bash
git clone https://github.com/<your-username>/<repo-name>.git
cd <repo-name>
npm install
```

### 2. Start PostgreSQL

```bash
docker run --name payments-db -e POSTGRES_PASSWORD=mysecretpassword -p 5432:5432 -d postgres:16
```

### 3. Add environment variables

```bash
cp packages/db/.env.example packages/db/.env
cp apps/user-app/.env.example apps/user-app/.env
```

Then fill in the values:

```
# packages/db/.env
DATABASE_URL="postgresql://postgres:mysecretpassword@localhost:5432/postgres"

# apps/user-app/.env
NEXTAUTH_URL="http://localhost:3001"
NEXTAUTH_SECRET="any-long-random-string"
```

### 4. Set up the database

```bash
cd packages/db
npx prisma generate
npx prisma migrate dev --name init
cd ../..
```

### 5. Run

```bash
npm run dev
```

Open [http://localhost:3001](http://localhost:3001).

## Project Structure

```
apps/user-app    Main Next.js app
packages/db      Prisma schema and client
packages/ui      Shared components
```
