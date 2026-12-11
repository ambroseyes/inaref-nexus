import dotenv from 'dotenv';
import path from 'node:path';

dotenv.config({ path: path.resolve(__dirname, '../.env.test') });

// Adresse de notification factice : les tests vérifient l'appel au mailer (pilote 'log', aucun envoi réel).
process.env.NOTIFY_EMAIL ??= 'equipe@inaref-test.com';
