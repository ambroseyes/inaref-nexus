import request from 'supertest';
import { app } from '@/app';
import { resetDb, disconnectDb } from '../helpers/db';

jest.mock('@/middleware/rateLimiters', () => ({
  ...jest.requireActual('@/middleware/rateLimiters'),
  publicWriteLimiter: (_req: unknown, _res: unknown, next: () => void) => next(),
}));

afterEach(async () => {
  jest.restoreAllMocks();
  await resetDb();
});
afterAll(disconnectDb);

const VALID = { patientName: 'Test Patient', patientPhone: '+212 600 000 000', service: 'Consultation' };
const UNKNOWN_ID = '3f2b8c1e-5d4a-4b7e-9c6f-0a1b2c3d4e5f';

describe('POST /api/appointments : références inexistantes', () => {
  it.each([
    ['serviceId', { serviceId: UNKNOWN_ID }],
    ['therapistId', { therapistId: UNKNOWN_ID }],
  ])('répond 422 (et non 500) pour un %s inexistant, sans fuite interne', async (_name, extra) => {
    jest.spyOn(console, 'error').mockImplementation(() => undefined);

    const res = await request(app).post('/api/appointments').send({ ...VALID, ...extra });

    expect(res.status).toBe(422);
    expect(res.body.message).toBe('Une ressource référencée est introuvable.');
    expect(JSON.stringify(res.body)).not.toMatch(/foreign key|constraint|appointments|prisma|P2003|fk/i);
  });
});
