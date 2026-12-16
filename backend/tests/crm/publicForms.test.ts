import request from 'supertest';
import { app } from '@/app';
import { prisma } from '@/lib/prisma';
import * as mailer from '@/notifications/mailer';
import { resetDb, disconnectDb } from '../helpers/db';

// Le limiteur (5 req/min/IP) est couvert par rateLimit.test.ts ; ici il gênerait les scénarios enchaînés.
jest.mock('@/middleware/rateLimiters', () => ({
  ...jest.requireActual('@/middleware/rateLimiters'),
  publicWriteLimiter: (_req: unknown, _res: unknown, next: () => void) => next(),
}));

afterEach(async () => {
  jest.restoreAllMocks();
  await resetDb();
});
afterAll(disconnectDb);

// L'envoi de la notification part en arrière-plan : on laisse la file de tâches se vider avant de vérifier.
const flushBackground = () => new Promise<void>((resolve) => setImmediate(resolve));

const FORM = { name: 'Awa Mbarga', email: 'awa@example.com', phone: '+237 657 751 413', subject: 'Formation', message: 'Je souhaite des informations.' };

describe('POST /api/contact-requests', () => {
  it('enregistre la demande, crée la fiche contact et la relie', async () => {
    const res = await request(app).post('/api/contact-requests').send(FORM);

    expect(res.status).toBe(201);
    const contact = await prisma.contact.findFirstOrThrow({ where: { email: FORM.email } });
    expect(contact).toMatchObject({ name: FORM.name, source: 'contact_form', type: 'visitor' });
    const req = await prisma.inboundRequest.findFirstOrThrow();
    expect(req).toMatchObject({ kind: 'contact_form', status: 'new', contactId: contact.id, subject: 'Formation', message: FORM.message });
  });

  it("ne rattache pas automatiquement au même courriel : fiche distincte, doublon signalé (voir intakePrivacy.test.ts)", async () => {
    await request(app).post('/api/contact-requests').send(FORM);
    await request(app).post('/api/contact-requests').send({ ...FORM, email: 'AWA@Example.com', message: 'Deuxième message.' });

    expect(await prisma.contact.count()).toBe(2);
    expect(await prisma.contact.count({ where: { email: 'awa@example.com' } })).toBe(2); // courriel normalisé (casse ignorée)
    expect(await prisma.inboundRequest.count()).toBe(2);
  });

  it('refuse un message vide ou un email invalide, sans rien enregistrer', async () => {
    expect((await request(app).post('/api/contact-requests').send({ ...FORM, message: '' })).status).toBe(422);
    expect((await request(app).post('/api/contact-requests').send({ ...FORM, email: 'pas-un-email' })).status).toBe(422);
    expect(await prisma.inboundRequest.count()).toBe(0);
  });

  it('feint le succès face aux robots (champ piège rempli) sans rien enregistrer ni notifier', async () => {
    const spy = jest.spyOn(mailer, 'sendInboundRequestNotification').mockResolvedValue(undefined);
    const res = await request(app).post('/api/contact-requests').send({ ...FORM, website: 'http://spam.example' });

    expect(res.status).toBe(201);
    expect(await prisma.inboundRequest.count()).toBe(0);
    expect(await prisma.contact.count()).toBe(0);
    expect(spy).not.toHaveBeenCalled();
  });

  it('ne perd pas la demande si la notification échoue', async () => {
    jest.spyOn(mailer, 'sendInboundRequestNotification').mockRejectedValue(new Error('SMTP down'));
    jest.spyOn(console, 'error').mockImplementation(() => undefined);

    const res = await request(app).post('/api/contact-requests').send(FORM);

    await flushBackground();

    expect(res.status).toBe(201);
    expect(await prisma.inboundRequest.count()).toBe(1);
    expect(console.error).toHaveBeenCalledWith(expect.stringContaining('kind='), expect.any(Error));
  });

  it("répond sans attendre la fin de l'envoi de la notification", async () => {
    jest.spyOn(mailer, 'sendInboundRequestNotification').mockReturnValue(new Promise(() => undefined));

    const res = await request(app).post('/api/contact-requests').send(FORM);

    expect(res.status).toBe(201);
  });

  it("notifie l'équipe quand une adresse est configurée", async () => {
    const spy = jest.spyOn(mailer, 'sendInboundRequestNotification').mockResolvedValue(undefined);
    await request(app).post('/api/contact-requests').send(FORM);
    await flushBackground();
    expect(spy).toHaveBeenCalledTimes(1);
  });
});

describe('POST /api/newsletter', () => {
  it("inscrit une adresse, et répond pareil si elle l'est déjà (pas d'énumération)", async () => {
    const a = await request(app).post('/api/newsletter').send({ email: 'Lecteur@Example.com' });
    const b = await request(app).post('/api/newsletter').send({ email: 'lecteur@example.com' });

    expect(a.status).toBe(b.status);
    expect(a.body).toEqual(b.body);
    expect(await prisma.newsletterSubscriber.count()).toBe(1);
    const sub = await prisma.newsletterSubscriber.findFirstOrThrow();
    expect(sub.email).toBe('lecteur@example.com');
    // L'abonné est relié à sa fiche contact (créée à l'inscription, sans doublon au 2e envoi).
    expect(sub.contactId).not.toBeNull();
    expect(await prisma.contact.count({ where: { email: 'lecteur@example.com' } })).toBe(1);
  });

  it("ne réinscrit jamais une adresse désinscrite depuis le formulaire public (consentement)", async () => {
    await prisma.newsletterSubscriber.create({ data: { email: 'back@example.com', status: 'unsubscribed', unsubscribedAt: new Date() } });
    const res = await request(app).post('/api/newsletter').send({ email: 'back@example.com' });

    expect(res.status).toBe(200);
    expect(await prisma.newsletterSubscriber.findFirstOrThrow()).toMatchObject({ status: 'unsubscribed' });
  });

  it('deux inscriptions simultanées de la même adresse : même réponse, un seul abonné', async () => {
    const [a, b] = await Promise.all([
      request(app).post('/api/newsletter').send({ email: 'course@example.com' }),
      request(app).post('/api/newsletter').send({ email: 'course@example.com' }),
    ]);

    expect([a.status, b.status]).toEqual([200, 200]);
    expect(a.body).toEqual(b.body);
    expect(await prisma.newsletterSubscriber.count()).toBe(1);
  });

  it('refuse un email invalide ; feint le succès face aux robots sans rien enregistrer', async () => {
    expect((await request(app).post('/api/newsletter').send({ email: 'x' })).status).toBe(422);
    expect((await request(app).post('/api/newsletter').send({ email: 'a@example.com', website: 'spam' })).status).toBe(200);
    expect(await prisma.newsletterSubscriber.count()).toBe(0);
  });
});

describe('POST /api/appointments alimente aussi le CRM', () => {
  const RDV = { patientName: 'Jean Ndzi', patientPhone: '657751413', patientEmail: 'jean@example.com', service: 'Consultation' };

  it('crée une demande entrante et une fiche contact liées au rendez-vous', async () => {
    const res = await request(app).post('/api/appointments').send(RDV);
    expect(res.status).toBe(201);

    const req = await prisma.inboundRequest.findFirstOrThrow({ include: { contact: true } });
    expect(req).toMatchObject({ kind: 'appointment', appointmentId: res.body.reference });
    expect(req.contact).toMatchObject({ name: 'Jean Ndzi', email: 'jean@example.com' });
  });

  it("ne se rattache pas à la fiche existante du même courriel (rapprochement humain)", async () => {
    const existing = await prisma.contact.create({ data: { name: 'Jean N.', email: 'jean@example.com', type: 'client' } });
    await request(app).post('/api/appointments').send(RDV);
    expect(await prisma.contact.count()).toBe(2);
    expect(await prisma.inboundRequest.count({ where: { contactId: existing.id } })).toBe(0);
  });

  it("ne rattache pas une demande sans email à la fiche d'une autre personne ayant le même téléphone", async () => {
    await prisma.contact.create({ data: { name: 'Quelqu’un d’autre', phone: '657751413' } });
    await request(app).post('/api/appointments').send({ ...RDV, patientEmail: undefined });
    expect(await prisma.contact.count()).toBe(2);
  });

  it('crée la fiche sur le téléphone quand il n’y a pas d’email', async () => {
    await request(app).post('/api/appointments').send({ ...RDV, patientEmail: undefined });
    expect(await prisma.contact.findFirstOrThrow()).toMatchObject({ phone: '657751413', email: null });
  });
});
