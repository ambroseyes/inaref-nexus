import request from 'supertest';
import { app } from '@/app';
import { prisma } from '@/lib/prisma';
import { resetDb, disconnectDb } from '../helpers/db';
import { userWithSession } from '../helpers/auth';

afterEach(resetDb);
afterAll(disconnectDb);

async function seed() {
  const collab = await userWithSession('collaborator');
  const other = await userWithSession('collaborator');
  const mine = await prisma.contact.create({ data: { name: 'Mine', ownerId: collab.user.id } });
  const theirs = await prisma.contact.create({ data: { name: 'Theirs', ownerId: other.user.id } });
  const unowned = await prisma.contact.create({ data: { name: 'Unowned' } });
  const myReq = await prisma.inboundRequest.create({ data: { kind: 'contact_form', assignedToId: collab.user.id } });
  const theirReq = await prisma.inboundRequest.create({ data: { kind: 'contact_form', assignedToId: other.user.id } });
  const freeReq = await prisma.inboundRequest.create({ data: { kind: 'contact_form' } });
  return { collab, other, mine, theirs, unowned, myReq, theirReq, freeReq };
}

describe('périmètre crm:own (collaborateur)', () => {
  it('liste uniquement ses propres contacts', async () => {
    const s = await seed();
    const res = await request(app).get('/api/admin/contacts').set('Cookie', s.collab.cookie);
    expect(res.status).toBe(200);
    expect(res.body.data.map((c: { id: string }) => c.id)).toEqual([s.mine.id]);
    expect(res.body.meta.total).toBe(1);
  });

  it("ne peut ni lire ni modifier le contact d'un autre ou sans responsable (404, sans fuite)", async () => {
    const s = await seed();
    for (const id of [s.theirs.id, s.unowned.id]) {
      const get = await request(app).get(`/api/admin/contacts/${id}`).set('Cookie', s.collab.cookie);
      expect(get.status).toBe(404);
      const patch = await request(app).patch(`/api/admin/contacts/${id}`).set('Cookie', s.collab.cookie).send({ name: 'Hack' });
      expect(patch.status).toBe(404);
    }
    expect((await prisma.contact.findUniqueOrThrow({ where: { id: s.theirs.id } })).name).toBe('Theirs');
  });

  it('lit et modifie son propre contact, sans pouvoir le réattribuer', async () => {
    const s = await seed();
    const get = await request(app).get(`/api/admin/contacts/${s.mine.id}`).set('Cookie', s.collab.cookie);
    expect(get.status).toBe(200);
    expect(get.body.duplicates).toEqual([]);
    const ok = await request(app).patch(`/api/admin/contacts/${s.mine.id}`).set('Cookie', s.collab.cookie).send({ city: 'Douala' });
    expect(ok.status).toBe(200);
    const steal = await request(app).patch(`/api/admin/contacts/${s.mine.id}`).set('Cookie', s.collab.cookie).send({ ownerId: s.other.user.id });
    expect(steal.status).toBe(403);
  });

  it('un contact créé par un collaborateur lui appartient, quel que soit ownerId demandé', async () => {
    const s = await seed();
    const res = await request(app).post('/api/admin/contacts').set('Cookie', s.collab.cookie).send({ name: 'Nouveau', ownerId: s.other.user.id });
    expect(res.status).toBe(201);
    expect(res.body.contact.ownerId).toBe(s.collab.user.id);
  });

  it('ne voit que les demandes qui lui sont assignées, et ne peut pas toucher aux autres', async () => {
    const s = await seed();
    const list = await request(app).get('/api/admin/requests').set('Cookie', s.collab.cookie);
    expect(list.status).toBe(200);
    expect(list.body.data.map((r: { id: string }) => r.id)).toEqual([s.myReq.id]);
    for (const id of [s.theirReq.id, s.freeReq.id]) {
      const res = await request(app).patch(`/api/admin/requests/${id}`).set('Cookie', s.collab.cookie).send({ status: 'processed' });
      expect(res.status).toBe(404);
    }
    const mine = await request(app).patch(`/api/admin/requests/${s.myReq.id}`).set('Cookie', s.collab.cookie).send({ status: 'processed' });
    expect(mine.status).toBe(200);
  });

  it('le filtre assignedToId ne permet pas de voir les demandes des autres', async () => {
    const s = await seed();
    const res = await request(app).get(`/api/admin/requests?assignedToId=${s.other.user.id}`).set('Cookie', s.collab.cookie);
    expect(res.status).toBe(200);
    expect(res.body.data).toEqual([]);
  });

  it('les rendez-vous (données de santé potentielles) restent interdits', async () => {
    const s = await seed();
    expect((await request(app).get('/api/admin/appointments').set('Cookie', s.collab.cookie)).status).toBe(403);
  });
});

describe('rôles à accès CRM global ou nul', () => {
  it.each([
    ['viewer', 'GET', '/api/admin/contacts', 200],
    ['viewer', 'POST', '/api/admin/contacts', 403],
    ['sales_manager', 'GET', '/api/admin/requests', 200],
    ['editor', 'GET', '/api/admin/contacts', 403],
    ['editor', 'GET', '/api/admin/requests', 403],
    ['user', 'GET', '/api/admin/contacts', 403],
  ] as const)('%s : %s %s → %i', async (role, method, path, status) => {
    const { cookie } = await userWithSession(role);
    const res = await request(app)[method === 'GET' ? 'get' : 'post'](path).set('Cookie', cookie).send({ name: 'x' });
    expect(res.status).toBe(status);
  });

  it('un viewer voit toutes les fiches (comportement documenté)', async () => {
    const s = await seed();
    const viewer = await userWithSession('viewer');
    const res = await request(app).get('/api/admin/contacts').set('Cookie', viewer.cookie);
    expect(res.body.meta.total).toBe(3);
    expect(s.mine.id).toBeTruthy();
  });

  it('sans session : 401', async () => {
    expect((await request(app).get('/api/admin/contacts')).status).toBe(401);
  });
});

describe('médecins : coordonnées privées', () => {
  it("l'API publique n'expose ni courriel ni téléphone", async () => {
    const t = await prisma.therapist.create({ data: { fullName: 'Dr Test', specialty: 'Neurologie', email: 'dr@example.com', phone: '+237600000000' } });
    const list = await request(app).get('/api/therapists');
    expect(list.status).toBe(200);
    expect(JSON.stringify(list.body)).not.toMatch(/dr@example\.com|\+237600000000/);
    const one = await request(app).get(`/api/therapists/${t.id}`);
    expect(one.status).toBe(200);
    expect(one.body).not.toHaveProperty('email');
    expect(one.body).not.toHaveProperty('phone');
    expect(one.body.fullName).toBe('Dr Test');
  });

  it("les médecins d'un service (route publique) n'exposent pas non plus les coordonnées", async () => {
    const t = await prisma.therapist.create({ data: { fullName: 'Dr Lien', specialty: 'ORL', email: 'lien@example.com', phone: '+237611111111' } });
    const svc = await prisma.service.create({ data: { name: "ORL" } });
    await prisma.therapistService.create({ data: { therapistId: t.id, serviceId: svc.id, isPrimary: true, status: "confirme" } });
    for (const path of [`/api/services/${svc.id}/therapists`, `/api/services/${svc.id}/therapists/available`]) {
      const res = await request(app).get(path);
      expect(res.status).toBe(200);
      expect(JSON.stringify(res.body)).not.toMatch(/lien@example\.com|\+237611111111/);
    }
  });

  it("l'API admin conserve les coordonnées pour un éditeur", async () => {
    await prisma.therapist.create({ data: { fullName: 'Dr Test', specialty: 'Neurologie', email: 'dr@example.com' } });
    const { cookie } = await userWithSession('editor');
    const res = await request(app).get('/api/admin/therapists').set('Cookie', cookie);
    expect(JSON.stringify(res.body)).toMatch(/dr@example\.com/);
  });
});
