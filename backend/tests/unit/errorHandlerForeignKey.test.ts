import type { Request, Response } from 'express';
import { Prisma } from '@prisma/client';

jest.mock('@/config/env', () => ({ env: { NODE_ENV: 'development', DEBUG_ERRORS: false } }));

import { errorHandler } from '@/middleware/errorHandler';

describe('errorHandler : clé étrangère (P2003)', () => {
  test('répond 422 avec un message explicite, sans exposer le nom de la contrainte', () => {
    const err = new Prisma.PrismaClientKnownRequestError('Foreign key constraint failed on `appointments_service_id_fkey`', {
      code: 'P2003',
      clientVersion: 'test',
      meta: { field_name: 'appointments_service_id_fkey' },
    });
    const res = { status: jest.fn().mockReturnThis(), json: jest.fn().mockReturnThis() } as unknown as Response;

    errorHandler(err, {} as Request, res, jest.fn());

    expect(res.status).toHaveBeenCalledWith(422);
    const body = (res.json as jest.Mock).mock.calls[0][0];
    expect(body.message).toBe('Une ressource référencée est introuvable.');
    expect(JSON.stringify(body)).not.toMatch(/fkey|appointments/);
  });
});
