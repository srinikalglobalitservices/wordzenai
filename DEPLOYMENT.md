# Production Deployment & PostgreSQL Setup

SQLite (`file:./dev.db`) is enabled for local zero-config development, and **PostgreSQL** is recommended for multi-user production hosting (Neon, Supabase, Railway, Render, AWS RDS).

All models in `prisma/schema.prisma` are already PostgreSQL-compatible.

## Switch to PostgreSQL for Production

1. Create a managed PostgreSQL database (for example on Neon, Supabase, or Railway) and copy its connection string.
2. Update your production environment variables (see `.env.example`):
   ```env
   DATABASE_URL="postgresql://USER:PASSWORD@HOST:5432/wordzenai?sslmode=require"
   AUTH_SECRET="your-long-random-secret"
   ```
3. Switch the Prisma provider to PostgreSQL, generate the client, push the schema, and seed the 52-week curriculum:
   ```bash
   npm run db:postgres
   npm run db:deploy
   ```
4. Build and start:
   ```bash
   npm run build
   npm run start
   ```

To switch back to local SQLite development at any time:
```bash
npm run db:sqlite
npx prisma generate
```
