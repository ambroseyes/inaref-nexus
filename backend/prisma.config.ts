import 'dotenv/config';
import { defineConfig } from 'prisma/config';

// Prisma 7 : l'URL de connexion n'est plus dans schema.prisma, elle est lue ici
// (utilisée par la CLI : migrate, db seed). `generate` n'en a pas besoin : on ne rend donc pas la
// variable obligatoire ici, une URL vide fait de toute façon échouer `migrate` avec un message clair.
export default defineConfig({
  schema: 'prisma/schema.prisma',
  migrations: { path: 'prisma/migrations' },
  datasource: { url: process.env.DATABASE_URL ?? '' },
});
