import { createHmac } from 'node:crypto';
import jwt from 'jsonwebtoken';
import { signUnsubscribeToken, verifyUnsubscribeToken } from '@/modules/newsletter/unsubscribeToken';
import { buildUnsubscribeUrl } from '@/modules/newsletter/unsubscribeUrl';

const ID = '3f0c1d2e-4b5a-4c6d-8e7f-9a0b1c2d3e4f';

describe('jeton de désinscription', () => {
  it("accepte un jeton qu'on vient de signer et renvoie l'identifiant de l'abonné", () => {
    expect(verifyUnsubscribeToken(signUnsubscribeToken(ID))).toBe(ID);
  });

  it('est déterministe et ne contient ni e-mail ni caractère à encoder dans une URL', () => {
    const token = signUnsubscribeToken(ID);
    expect(token).toBe(signUnsubscribeToken(ID));
    expect(token).toMatch(/^[A-Za-z0-9_.-]+$/);
    expect(token).not.toContain('@');
  });

  it('rejette une signature falsifiée', () => {
    const [id, sig] = signUnsubscribeToken(ID).split('.');
    const flipped = `${sig!.slice(0, -1)}${sig!.endsWith('A') ? 'B' : 'A'}`;
    expect(verifyUnsubscribeToken(`${id}.${flipped}`)).toBeNull();
  });

  it("rejette un jeton dont l'identifiant a été remplacé (signature reprise d'un autre abonné)", () => {
    const [, sig] = signUnsubscribeToken(ID).split('.');
    expect(verifyUnsubscribeToken(`other-id.${sig}`)).toBeNull();
  });

  it.each(['', 'abc', 'a.b.c', '.', `${ID}.`, `.${'x'.repeat(43)}`, 'é.è'])('rejette un jeton mal formé (%j)', (bad) => {
    expect(verifyUnsubscribeToken(bad)).toBeNull();
  });

  it('rejette un jeton signé pour un autre usage (mauvais contexte)', () => {
    // HMAC direct avec JWT_SECRET, sans le contexte dédié.
    const rawSig = createHmac('sha256', process.env.JWT_SECRET!).update(ID).digest('base64url');
    expect(verifyUnsubscribeToken(`${ID}.${rawSig}`)).toBeNull();
    // Un JWT de session valide ne doit pas servir de lien de désinscription.
    const session = jwt.sign({ sub: ID, tokenVersion: 0 }, process.env.JWT_SECRET!, { algorithm: 'HS256' });
    expect(verifyUnsubscribeToken(session)).toBeNull();
  });

  it('rejette un jeton signé avec un autre secret', () => {
    let foreign = '';
    const previous = process.env.JWT_SECRET;
    jest.isolateModules(() => {
      process.env.JWT_SECRET = 'un-autre-secret-un-autre-secret-123456';
      // eslint-disable-next-line @typescript-eslint/no-require-imports
      const other = require('@/modules/newsletter/unsubscribeToken') as typeof import('@/modules/newsletter/unsubscribeToken');
      foreign = other.signUnsubscribeToken(ID);
    });
    process.env.JWT_SECRET = previous;

    expect(foreign).not.toBe('');
    expect(verifyUnsubscribeToken(foreign)).toBeNull();
  });
});

describe('buildUnsubscribeUrl', () => {
  it("fabrique l'URL publique de la page de désinscription avec un jeton vérifiable", () => {
    const url = new URL(buildUnsubscribeUrl(ID));
    expect(url.origin).toBe(new URL(process.env.FRONTEND_URL!).origin);
    expect(url.pathname).toBe('/newsletter/desinscription');
    expect(verifyUnsubscribeToken(url.searchParams.get('token') ?? '')).toBe(ID);
    expect(url.toString()).not.toContain('@');
  });
});
