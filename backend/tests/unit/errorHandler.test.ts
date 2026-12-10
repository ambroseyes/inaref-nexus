import type { Request, Response } from 'express';
import { z, ZodError } from 'zod';
import { AppError } from '@/lib/AppError';

const mockEnv = { NODE_ENV: 'development', DEBUG_ERRORS: false };
jest.mock('@/config/env', () => ({ env: mockEnv }));

import { errorHandler } from '@/middleware/errorHandler';

function run(err: unknown) {
  const res = { status: jest.fn().mockReturnThis(), json: jest.fn().mockReturnThis() } as unknown as Response;
  jest.spyOn(console, 'error').mockImplementation(() => undefined);
  errorHandler(err, {} as Request, res, jest.fn());
  return { res, body: (res.json as jest.Mock).mock.calls[0][0], status: (res.status as jest.Mock).mock.calls[0][0] };
}

describe('errorHandler : erreurs inattendues', () => {
  const secretError = new Error("connect ECONNREFUSED 10.0.0.5:3306 (/app/dist/lib/prisma.js)");

  beforeEach(() => {
    mockEnv.NODE_ENV = 'development';
    mockEnv.DEBUG_ERRORS = false;
  });

  test('masque le détail par défaut, même hors production', () => {
    const { status, body } = run(secretError);

    expect(status).toBe(500);
    expect(body).toEqual({ message: 'Erreur interne.' });
  });

  test('journalise toujours le détail côté serveur', () => {
    run(secretError);

    expect(console.error).toHaveBeenCalledWith(secretError);
  });

  test('renvoie le détail uniquement si DEBUG_ERRORS est actif hors production', () => {
    mockEnv.DEBUG_ERRORS = true;

    const { body } = run(secretError);

    expect(body.message).toContain('ECONNREFUSED');
  });

  test('ne renvoie jamais le détail en production, même si DEBUG_ERRORS est actif', () => {
    mockEnv.NODE_ENV = 'production';
    mockEnv.DEBUG_ERRORS = true;

    const { body } = run(secretError);

    expect(body).toEqual({ message: 'Erreur interne.' });
  });

  test('garde le message des erreurs métier (AppError)', () => {
    const { status, body } = run(new AppError(403, 'Accès refusé.'));

    expect(status).toBe(403);
    expect(body.message).toBe('Accès refusé.');
  });

  test('garde la réponse 422 détaillée des erreurs de validation', () => {
    const result = z.object({ email: z.string().email() }).safeParse({ email: 'x' });
    const { status, body } = run(result.error as ZodError);

    expect(status).toBe(422);
    expect(body.errors.email).toBeDefined();
  });
});

describe('env : DEBUG_ERRORS', () => {
  const base = { FRONTEND_URL: 'http://localhost:5173', DATABASE_URL: 'mysql://u:p@h/db', JWT_SECRET: 'x'.repeat(32), NODE_ENV: 'test' };

  function loadEnv(extra: Record<string, string>) {
    const saved = process.env;
    process.env = { ...base, ...extra } as NodeJS.ProcessEnv;
    try {
      let loaded: { DEBUG_ERRORS: boolean } | undefined;
      jest.isolateModules(() => {
        jest.dontMock('@/config/env');
        loaded = jest.requireActual('@/config/env').env;
      });
      return loaded as { DEBUG_ERRORS: boolean };
    } finally {
      process.env = saved;
    }
  }

  test('est désactivé quand la variable est absente', () => {
    expect(loadEnv({}).DEBUG_ERRORS).toBe(false);
  });

  test("n'est actif que pour la valeur « true »", () => {
    expect(loadEnv({ DEBUG_ERRORS: 'true' }).DEBUG_ERRORS).toBe(true);
    expect(loadEnv({ DEBUG_ERRORS: 'false' }).DEBUG_ERRORS).toBe(false);
  });
});
