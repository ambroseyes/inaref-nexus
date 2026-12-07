import bcrypt from 'bcrypt';

const SALT_ROUNDS = 12;

// Hash bcrypt (12 tours) d'une valeur jetable : comparé quand le compte n'existe pas, pour que le temps de
// réponse ne révèle pas si l'email est connu.
const DUMMY_HASH = bcrypt.hashSync('compte-inexistant-valeur-jetable', SALT_ROUNDS);

export function verifyAgainstDummy(plain: string): Promise<boolean> {
  return bcrypt.compare(plain, DUMMY_HASH);
}

export function hashPassword(plain: string): Promise<string> {
  return bcrypt.hash(plain, SALT_ROUNDS);
}

export function verifyPassword(plain: string, hash: string): Promise<boolean> {
  return bcrypt.compare(plain, hash);
}
