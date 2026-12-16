import request from 'supertest';
import { app } from '@/app';
import { prisma } from '@/lib/prisma';
import * as mailer from '@/notifications/mailer';
import { resetDb, disconnectDb } from '../helpers/db';
import { userWithSession } from '../helpers/auth';

jest.mock('@/middleware/rateLimiters', () => ({
  ...jest.requireActual('@/middleware/rateLimiters'),
  publicWriteLimiter: (_req: unknown, _res: unknown, next: () => void) => next(),
}));

afterEach(async () => {
  jest.restoreAllMocks();
  await resetDb();
});
afterAll(disconnectDb);

const flushBackground = () => new Promise<void>((resolve) => setImmediate(resolve));
const FORM = { name: 'Intrus', email: 'victime@example.com', phone: '+237 600 000 001', subject: 'Formation', message: 'Message confidentiel.' };
const RDV = { patientName: 'Jean Ndzi', patientPhone: '657751413', patientEmail: 'victime@example.com', service: 'Neurologie', notes: 'Migraines chroniques' };

async function existingContact() {
  return prisma.contact.create({ data: { name: 'Victime Réelle', email: 'victime@example.com', type: 'client', notes: 'Suivi privé' } });
}

describe("pas de rattachement automatique par courriel non vérifié", () => {
  it("le formulaire de contact crée une fiche distincte, sans toucher à la fiche existante", async () => {
    const victim = await existingContact();
    const res = await request(app).post('/api/contact-requests').send(FORM);
    expect(res.status).toBe(201);

    expect(await prisma.contact.count()).toBe(2);
    const created = await prisma.contact.findFirstOrThrow({ where: { id: { not: victim.id } } });
    expect(created).toMatchObject({ name: 'Intrus', source: 'contact_form' });
    const req = await prisma.inboundRequest.findFirstOrThrow();
    expect(req.contactId).toBe(created.id);
    expect(await prisma.inboundRequest.count({ where: { contactId: victim.id } })).toBe(0);
    expect(await prisma.contact.findUniqueOrThrow({ where: { id: victim.id } })).toMatchObject({ name: 'Victime Réelle', type: 'client', notes: 'Suivi privé' });
  });

  it('une demande de rendez-vous ne se greffe pas non plus sur la fiche existante', async () => {
    const victim = await existingContact();
    await request(app).post('/api/appointments').send(RDV);
    expect(await prisma.contact.count()).toBe(2);
    expect(await prisma.inboundRequest.count({ where: { contactId: victim.id } })).toBe(0);
  });

  it('une inscription newsletter crée sa propre fiche', async () => {
    const victim = await existingContact();
    await request(app).post('/api/newsletter').send({ email: 'victime@example.com' });
    const sub = await prisma.newsletterSubscriber.findFirstOrThrow();
    expect(sub.contactId).not.toBe(victim.id);
  });

  it('le doublon est signalé au personnel pour rapprochement humain, jamais fusionné', async () => {
    const victim = await existingContact();
    await request(app).post('/api/contact-requests').send(FORM);
    const admin = await userWithSession('admin');
    const res = await request(app).get(`/api/admin/contacts/${victim.id}`).set('Cookie', admin.cookie);
    expect(res.status).toBe(200);
    expect(res.body.duplicates).toHaveLength(1);
    expect(res.body.duplicates[0].name).toBe('Intrus');
  });

  it('deux envois du même visiteur donnent deux fiches signalées comme doublons (rapprochement humain)', async () => {
    await request(app).post('/api/contact-requests').send(FORM);
    await request(app).post('/api/contact-requests').send({ ...FORM, message: 'Deuxième.' });
    expect(await prisma.contact.count()).toBe(2);
    expect(await prisma.inboundRequest.count()).toBe(2);
  });
});

describe('réponse publique de rendez-vous minimale', () => {
  it("ne renvoie qu'une référence opaque et un statut non sensible", async () => {
    const res = await request(app).post('/api/appointments').send(RDV);
    expect(res.status).toBe(201);
    expect(Object.keys(res.body).sort()).toEqual(['reference', 'status']);
    expect(res.body.status).toBe('received');
    const stored = await prisma.appointment.findFirstOrThrow();
    expect(res.body.reference).toBe(stored.id);
    const text = JSON.stringify(res.body);
    for (const secret of ['Jean Ndzi', '657751413', 'victime@example.com', 'Neurologie', 'Migraines']) expect(text).not.toContain(secret);
  });

  it('un robot reçoit une réponse de même forme, sans rien enregistrer', async () => {
    const res = await request(app).post('/api/appointments').send({ ...RDV, website: 'http://spam.example' });
    expect(res.status).toBe(201);
    expect(Object.keys(res.body).sort()).toEqual(['reference', 'status']);
    expect(await prisma.appointment.count()).toBe(0);
  });
});

describe('notifications minimisées', () => {
  it("ne transmet que le type de demande, jamais l'identité ni le contenu", async () => {
    const spy = jest.spyOn(mailer, 'sendInboundRequestNotification').mockResolvedValue(undefined);
    await request(app).post('/api/contact-requests').send(FORM);
    await request(app).post('/api/appointments').send(RDV);
    await request(app).post('/api/newsletter').send({ email: 'abonne@example.com' });
    await flushBackground();

    expect(spy).toHaveBeenCalledTimes(3);
    for (const [, notice] of spy.mock.calls) expect(Object.keys(notice)).toEqual(['kind']);
    expect(spy.mock.calls.map(([, n]) => n.kind).sort()).toEqual(['appointment', 'contact_form', 'newsletter']);
  });

  it("le courriel rendu ne contient ni nom, ni courriel, ni téléphone, ni message, ni motif médical", async () => {
    const log = jest.spyOn(console, 'log').mockImplementation(() => undefined);
    await request(app).post('/api/appointments').send(RDV);
    await flushBackground();
    await flushBackground();

    const mail = log.mock.calls.map((c) => String(c[0])).find((l) => l.startsWith('[mail:log]'));
    expect(mail).toBeDefined();
    for (const secret of ['Jean Ndzi', '657751413', 'victime@example.com', 'Neurologie', 'Migraines']) expect(mail).not.toContain(secret);
    expect(mail).toContain('/admin/demandes');
  });
});
