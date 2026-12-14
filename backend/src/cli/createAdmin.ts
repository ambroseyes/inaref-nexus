/**
 * Crée (ou promeut) un compte administrateur.
 *
 * Usage :
 *   npm run admin:create -- --email admin@inaref.com --password "un-mot-de-passe-solide"
 *   npm run admin:create            (mode interactif si les flags sont omis)
 *
 * Si le compte existe déjà, une confirmation est demandée avant de le promouvoir administrateur
 * (option --yes pour un usage non interactif). La promotion réactive le compte, révoque ses sessions
 * et est tracée dans l'audit.
 */
import { createInterface } from 'node:readline/promises';
import { prisma } from '@/lib/prisma';
import { PASSWORD_MIN_LENGTH } from '@/modules/auth/auth.validation';
import { normalizeEmail, provisionAdmin } from '@/cli/adminAccount';

function readArg(name: string): string | undefined {
  const prefix = `--${name}`;
  const arg = process.argv.find((a) => a === prefix || a.startsWith(`${prefix}=`));
  if (!arg) return undefined;
  if (arg.includes('=')) return arg.split('=').slice(1).join('=');
  const index = process.argv.indexOf(arg);
  return process.argv[index + 1];
}

async function prompt(question: string, hidden = false): Promise<string> {
  const rl = createInterface({ input: process.stdin, output: process.stdout });

  if (!hidden) {
    const answer = await rl.question(question);
    rl.close();
    return answer;
  }

  // Saisie masquée : on coupe l'écho des caractères tapés (readline n'a pas d'option native).
  const out = rl as unknown as { _writeToOutput?: (text: string) => void };
  if (typeof out._writeToOutput !== 'function') {
    // API privée de readline absente (version de Node différente) : on refuse plutôt que d'afficher le mot de passe.
    rl.close();
    throw new Error("Saisie masquée indisponible avec cette version de Node. Utilisez --password (visible dans l'historique du shell) ou une autre version de Node.");
  }
  const write = out._writeToOutput.bind(rl);
  let prompted = false;
  out._writeToOutput = (text: string) => {
    if (!prompted) {
      prompted = true;
      write(text);
    }
  };
  const answer = await rl.question(question);
  rl.close();
  process.stdout.write('\n');
  return answer;
}

function hasFlag(name: string): boolean {
  return process.argv.includes(`--${name}`);
}

async function main() {
  const rawEmail = readArg('email') ?? (await prompt("Email de l'admin : "));
  const name = readArg('name') ?? 'Admin';

  // Validation avant toute requête en base.
  const email = normalizeEmail(rawEmail);
  if (!email) {
    console.error("Erreur : l'adresse e-mail n'est pas valide.");
    process.exitCode = 1;
    return;
  }

  const outcome = await provisionAdmin({
    email,
    name,
    getPassword: async () => {
      const fromArg = readArg('password');
      if (fromArg) {
        console.warn("Attention : un mot de passe passé en argument reste visible dans l'historique du shell et la liste des processus. Préférez le mode interactif.");
        return fromArg;
      }
      return prompt(`Mot de passe (min. ${PASSWORD_MIN_LENGTH} caractères) : `, true);
    },
    confirmPromotion: async (existing) => {
      if (hasFlag('yes')) return true;
      const state = existing.isActive ? 'actif' : 'DÉSACTIVÉ (il sera réactivé)';
      const answer = await prompt(`Le compte ${existing.email} existe déjà (rôle : ${existing.role}, ${state}). Le promouvoir administrateur ? [oui/non] : `);
      return ['oui', 'o', 'yes', 'y'].includes(answer.trim().toLowerCase());
    },
  });

  switch (outcome.kind) {
    case 'created':
      console.log(`Compte administrateur créé : ${email}`);
      break;
    case 'promoted':
      console.log(`Utilisateur existant ${email} promu administrateur (compte réactivé, sessions révoquées).`);
      break;
    case 'already_admin':
      console.log(`Le compte ${email} est déjà administrateur et actif : aucun changement.`);
      break;
    case 'declined':
      console.log('Promotion annulée : aucun changement.');
      break;
    case 'invalid_password':
      console.error('Erreur :', outcome.message);
      process.exitCode = 1;
      break;
  }
}

main()
  .catch((err) => {
    console.error(err);
    process.exitCode = 1;
  })
  .finally(() => prisma.$disconnect());
