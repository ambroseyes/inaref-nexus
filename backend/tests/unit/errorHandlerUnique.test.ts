import type { Request, Response } from 'express';
import { Prisma } from '@prisma/client';

jest.mock('@/config/env', () => ({ env: { NODE_ENV: 'development', DEBUG_ERRORS: false } }));

import { errorHandler } from '@/middleware/errorHandler';

function run(err: unknown) {
  const res = { status: jest.fn().mockReturnThis(), json: jest.fn().mockReturnThis() } as unknown as Response;
  errorHandler(err, {} as Request, res, jest.fn());
  return { status: (res.status as jest.Mock).mock.calls[0][0], body: (res.json as jest.Mock).mock.calls[0][0] };
}

describe('errorHandler : unicité (P2002)', () => {
  test('répond 422 avec un message fixe, sans exposer le nom de l’index interne', () => {
    const err = new Prisma.PrismaClientKnownRequestError('Unique constraint failed on the constraint: `users_email_key`', {
      code: 'P2002',
      clientVersion: 'test',
      meta: { target: 'users_email_key' },
    });

    const { status, body } = run(err);

    expect(status).toBe(422);
    expect(body).toEqual({ message: 'Cette valeur est déjà utilisée.' });
    expect(JSON.stringify(body)).not.toMatch(/users_email_key|_key/);
  });

  test('même réponse quand meta.target est absent', () => {
    const err = new Prisma.PrismaClientKnownRequestError('Unique constraint failed', {
      code: 'P2002',
      clientVersion: 'test',
    });

    expect(run(err).body).toEqual({ message: 'Cette valeur est déjà utilisée.' });
  });
});
