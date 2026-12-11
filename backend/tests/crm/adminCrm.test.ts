import request from 'supertest';
import { app } from '@/app';
import { prisma } from '@/lib/prisma';
import { resetDb, disconnectDb } from '../helpers/db';
import { userWithSession } from '../helpers/auth';

afterEach(resetDb);
afterAll(disconnectDb);

const asAdmin = () => userWithSession('admin');

describe('contacts (/api/admin/contacts)', () => {
  it('lecture : crm:read ; écriture : crm:write ; refus sinon', async () => {
    const viewer = await userWithSession('viewer');
    const editor = await userWithSession('editor');
    const sales = await userWithSession('sales_manager');

    expect((await request(app).get('/api/admin/contacts').set('Cookie', editor.cookie)).status).toBe(403);
    expect((await request(app).get('/api/admin/contacts').set('Cookie', viewer.cookie)).status).toBe(200);
    expect((await request(app).post('/api/admin/contacts').set('Cookie', viewer.cookie).send({ name: 'X' })).status).toBe(403);
    expect((await request(app).post('/api/admin/contacts').set('Cookie', sales.cookie).send({ name: 'X' })).status).toBe(201);
  });

  it('crée, liste (recherche, type, pagination) et trace', async () => {
    const { user, cookie } = await asAdmin();
    await request(app).post('/api/admin/contacts').set('Cookie', cookie).send({ name: 'Marie Fouda', email: 'marie@example.com', type: 'client' });
    await request(app).post('/api/admin/contacts').set('Cookie', cookie).send({ name: 'Paul Etoa', type: 'partner', organization: 'Hôpital Central' });

    const byType = await request(app).get('/api/admin/contacts?type=partner').set('Cookie', cookie);
    expect(byType.body.data).toHaveLength(1);
    const bySearch = await request(app).get('/api/admin/contacts?q=hôpital').set('Cookie', cookie);
    expect(bySearch.body.data[0].name).toBe('Paul Etoa');
    const paged = await request(app).get('/api/admin/contacts?perPage=1&page=2').set('Cookie', cookie);
    expect(paged.body.meta).toMatchObject({ total: 2, page: 2, perPage: 1, totalPages: 2 });

    expect(await prisma.auditLog.count({ where: { action: 'contact.create', userId: user.id } })).toBe(2);
  });

  it('signale les doublons par email sans jamais fusionner', async () => {
    const { cookie } = await asAdmin();
    const a = await request(app).post('/api/admin/contacts').set('Cookie', cookie).send({ name: 'Marie', email: 'dup@example.com' });
    const b = await request(app).post('/api/admin/contacts').set('Cookie', cookie).send({ name: 'Marie F.', email: 'DUP@example.com' });

    expect(b.status).toBe(201);
    expect(b.body.contact.duplicateIds).toEqual([a.body.contact.id]);
    expect(await prisma.contact.count()).toBe(2);
    const detail = await request(app).get(`/api/admin/contacts/${b.body.contact.id}`).set('Cookie', cookie);
    expect(detail.body.duplicates.map((d: { id: string }) => d.id)).toEqual([a.body.contact.id]);
  });

  it('archive au lieu de supprimer, masque par défaut, restaurable', async () => {
    const { cookie } = await asAdmin();
    const c = await request(app).post('/api/admin/contacts').set('Cookie', cookie).send({ name: 'À archiver' });
    const id = c.body.contact.id;

    await request(app).patch(`/api/admin/contacts/${id}`).set('Cookie', cookie).send({ archived: true });
    expect((await request(app).get('/api/admin/contacts').set('Cookie', cookie)).body.data).toHaveLength(0);
    expect((await request(app).get('/api/admin/contacts?archived=true').set('Cookie', cookie)).body.data).toHaveLength(1);
    expect(await prisma.contact.count()).toBe(1);

    await request(app).patch(`/api/admin/contacts/${id}`).set('Cookie', cookie).send({ archived: false });
    expect((await request(app).get('/api/admin/contacts').set('Cookie', cookie)).body.data).toHaveLength(1);
  });

  it('valide les entrées : nom requis, type inconnu, email invalide, 404', async () => {
    const { cookie } = await asAdmin();
    expect((await request(app).post('/api/admin/contacts').set('Cookie', cookie).send({})).status).toBe(422);
    expect((await request(app).post('/api/admin/contacts').set('Cookie', cookie).send({ name: 'A', type: 'roi' })).status).toBe(422);
    expect((await request(app).post('/api/admin/contacts').set('Cookie', cookie).send({ name: 'A', email: 'nope' })).status).toBe(422);
    expect((await request(app).patch('/api/admin/contacts/inconnu').set('Cookie', cookie).send({ name: 'B' })).status).toBe(404);
    // Un identifiant vide doit être refusé proprement (422), pas provoquer une erreur de clé étrangère (500).
    expect((await request(app).post('/api/admin/contacts').set('Cookie', cookie).send({ name: 'A', ownerId: '' })).status).toBe(422);
  });

  it('sans session : 401', async () => {
    expect((await request(app).get('/api/admin/contacts')).status).toBe(401);
  });
});

describe('demandes entrantes (/api/admin/requests)', () => {
  async function seedRequest() {
    const contact = await prisma.contact.create({ data: { name: 'Awa', email: 'awa@example.com' } });
    return prisma.inboundRequest.create({ data: { kind: 'contact_form', subject: 'Info', message: 'Bonjour', contactId: contact.id } });
  }

  it('liste filtrable par statut et type, avec la fiche contact', async () => {
    const { cookie } = await asAdmin();
    await seedRequest();
    const res = await request(app).get('/api/admin/requests?status=new&kind=contact_form').set('Cookie', cookie);
    expect(res.body.data).toHaveLength(1);
    expect(res.body.data[0].contact.name).toBe('Awa');
    expect((await request(app).get('/api/admin/requests?status=processed').set('Cookie', cookie)).body.data).toHaveLength(0);
  });

  it('change le statut (handledAt posé quand traité) et trace', async () => {
    const { user, cookie } = await asAdmin();
    const r = await seedRequest();
    const res = await request(app).patch(`/api/admin/requests/${r.id}`).set('Cookie', cookie).send({ status: 'processed' });
    expect(res.status).toBe(200);
    expect(res.body.request.handledAt).not.toBeNull();
    expect(await prisma.auditLog.count({ where: { action: 'request.status_change', userId: user.id } })).toBe(1);
  });

  it("l'assignation exige crm:assign : refusée au lecteur-écrivain, permise au responsable commercial", async () => {
    const r = await seedRequest();
    const target = await userWithSession('collaborator');
    const sales = await userWithSession('sales_manager');

    const ok = await request(app).patch(`/api/admin/requests/${r.id}`).set('Cookie', sales.cookie).send({ assignedToId: target.user.id });
    expect(ok.status).toBe(200);
    expect(ok.body.request.assignedToId).toBe(target.user.id);

    const viewer = await userWithSession('viewer');
    expect((await request(app).patch(`/api/admin/requests/${r.id}`).set('Cookie', viewer.cookie).send({ status: 'in_progress' })).status).toBe(403);
  });

  it("refuse d'assigner à un compte inexistant ou public, et de relier un contact inexistant", async () => {
    const { cookie } = await asAdmin();
    const r = await seedRequest();
    const publicUser = await userWithSession('user');
    expect((await request(app).patch(`/api/admin/requests/${r.id}`).set('Cookie', cookie).send({ assignedToId: 'inconnu' })).status).toBe(422);
    expect((await request(app).patch(`/api/admin/requests/${r.id}`).set('Cookie', cookie).send({ assignedToId: publicUser.user.id })).status).toBe(422);
    expect((await request(app).patch(`/api/admin/requests/${r.id}`).set('Cookie', cookie).send({ contactId: 'inconnu' })).status).toBe(422);
  });

  it("refuse un identifiant vide pour l'assignation ou le contact (422, pas 500)", async () => {
    const { cookie } = await asAdmin();
    const r = await seedRequest();
    expect((await request(app).patch(`/api/admin/requests/${r.id}`).set('Cookie', cookie).send({ assignedToId: '' })).status).toBe(422);
    expect((await request(app).patch(`/api/admin/requests/${r.id}`).set('Cookie', cookie).send({ contactId: '' })).status).toBe(422);
  });

  it('relie la demande à une fiche existante', async () => {
    const { cookie } = await asAdmin();
    const r = await seedRequest();
    const other = await prisma.contact.create({ data: { name: 'Autre' } });
    const res = await request(app).patch(`/api/admin/requests/${r.id}`).set('Cookie', cookie).send({ contactId: other.id });
    expect(res.body.request.contactId).toBe(other.id);
  });
});

describe('newsletter (/api/admin/newsletter)', () => {
  it('réservée à newsletter:manage ; liste, filtre, désinscription tracée', async () => {
    const sales = await userWithSession('sales_manager');
    const viewer = await userWithSession('viewer');
    const sub = await prisma.newsletterSubscriber.create({ data: { email: 'a@example.com' } });
    await prisma.newsletterSubscriber.create({ data: { email: 'b@example.com', status: 'unsubscribed' } });

    expect((await request(app).get('/api/admin/newsletter').set('Cookie', viewer.cookie)).status).toBe(403);
    const list = await request(app).get('/api/admin/newsletter?status=subscribed').set('Cookie', sales.cookie);
    expect(list.body.data).toHaveLength(1);

    const res = await request(app).patch(`/api/admin/newsletter/${sub.id}`).set('Cookie', sales.cookie).send({ status: 'unsubscribed' });
    expect(res.body.subscriber).toMatchObject({ status: 'unsubscribed' });
    expect(res.body.subscriber.unsubscribedAt).not.toBeNull();
    expect(await prisma.auditLog.count({ where: { action: 'newsletter.status_change' } })).toBe(1);
  });
});

describe('tableau de bord (/api/admin/dashboard)', () => {
  it('renvoie de vrais comptages, y compris zéro quand il n’y a rien', async () => {
    const { cookie } = await asAdmin();
    const empty = await request(app).get('/api/admin/dashboard').set('Cookie', cookie);
    expect(empty.status).toBe(200);
    expect(empty.body.crm).toMatchObject({ contacts: 0, newRequests: 0, subscribers: 0, appointmentsPending: 0 });

    await prisma.contact.create({ data: { name: 'A', type: 'client' } });
    await prisma.inboundRequest.create({ data: { kind: 'contact_form', message: 'm' } });
    await prisma.newsletterSubscriber.create({ data: { email: 'c@example.com' } });
    const res = await request(app).get('/api/admin/dashboard').set('Cookie', cookie);
    expect(res.body.crm).toMatchObject({ contacts: 1, newRequests: 1, subscribers: 1 });
    expect(res.body.crm.contactsByType).toMatchObject({ client: 1 });
    expect(res.body.crm.recentRequests).toHaveLength(1);
  });

  it("n'expose pas le CRM à un rôle sans crm:read", async () => {
    const editor = await userWithSession('editor');
    const res = await request(app).get('/api/admin/dashboard').set('Cookie', editor.cookie);
    expect(res.status).toBe(200);
    expect(res.body.crm).toBeNull();
    expect(res.body.content).toBeDefined();
  });

  it('refuse sans session ni rôle', async () => {
    expect((await request(app).get('/api/admin/dashboard')).status).toBe(401);
    const u = await userWithSession('user');
    expect((await request(app).get('/api/admin/dashboard').set('Cookie', u.cookie)).status).toBe(403);
  });
});
