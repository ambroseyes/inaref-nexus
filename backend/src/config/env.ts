import 'dotenv/config';
import { envSchema } from '@/config/envSchema';
import { explicitNodeEnvProblem } from '@/config/nodeEnvGuard';

// Code compilé sans NODE_ENV : le défaut « development » serait dangereux en production (voir nodeEnvGuard).
const nodeEnvProblem = explicitNodeEnvProblem(process.env.NODE_ENV, __filename);
if (nodeEnvProblem) {
  console.error(`Configuration invalide : ${nodeEnvProblem}`);
  process.exit(1);
}

const parsed = envSchema.safeParse(process.env);

if (!parsed.success) {
  // Échec rapide et explicite plutôt qu'un crash obscur plus tard dans l'app.
  console.error('Configuration invalide (.env) :', parsed.error.flatten().fieldErrors);
  process.exit(1);
}

export const env = parsed.data;
