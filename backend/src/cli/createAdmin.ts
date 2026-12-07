/**
 * Crée (ou promeut) un compte administrateur.
 *
 * Usage :
 *   npm run admin:create -- --email admin@inaref.com --password "un-mot-de-passe-solide"
 *   npm run admin:create            (mode interactif si les flags sont omis)
 */
import { createInterface } from 'node:readline/promises';
import { z } from 'zod';
import { prisma } from '@/lib/prisma';
import { hashPassword } from '@/lib/password';
import { PASSWORD_MIN_LENGTH } from '@/modules/auth/auth.validation';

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

  // readline n'a pas d'option "mot de passe masqué" native simple : on accepte l'affichage
  // en clair dans ce contexte CLI local (pas une UI web), c'est un compromis assumé.
  const answer = await rl.question(question);
  rl.close();
  return answer;
}

const credentialsSchema = z.object({
  email: z.string().email(),
  password: z.string().min(PASSWORD_MIN_LENGTH, `Le mot de passe doit faire au moins ${PASSWORD_MIN_LENGTH} caractères.`),
});

async function main() {
  let email = readArg('email');
  let password = readArg('password');
  const name = readArg('name') ?? 'Admin';

  if (!email) {
    email = await prompt('Email de l\'admin : ');
  }

  const existing = await prisma.user.findUnique({ where: { email } });

  if (existing) {
    await prisma.user.update({ where: { id: existing.id }, data: { role: 'admin' } });
    console.log(`Utilisateur existant ${email} promu administrateur.`);
    return;
  }

  if (!password) {
    password = await prompt('Mot de passe (min. 8 caractères) : ', true);
  }

  const result = credentialsSchema.safeParse({ email, password });

  if (!result.success) {
    console.error('Erreur :', result.error.issues.map((i) => i.message).join(' '));
    process.exitCode = 1;
    return;
  }

  await prisma.user.create({
    data: {
      name,
      email: result.data.email,
      password: await hashPassword(result.data.password),
      role: 'admin',
    },
  });

  console.log(`Compte administrateur créé : ${email}`);
}

main()
  .catch((err) => {
    console.error(err);
    process.exitCode = 1;
  })
  .finally(() => prisma.$disconnect());
