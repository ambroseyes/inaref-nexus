import request from 'supertest';
import { app } from '@/app';
import { prisma } from '@/lib/prisma';
import { resetDb, disconnectDb } from '../helpers/db';

// La limite de débit a son propre fichier de test (rateLimit.test.ts) : ici on la neutralise.
jest.mock('@/middleware/rateLimiters', () => ({
  ...jest.requireActual('@/middleware/rateLimiters'),
  searchLimiter: (_req: unknown, _res: unknown, next: () => void) => next(),
}));

const search = (q?: string, extra = '') => request(app).get(`/api/search${q === undefined ? '' : `?q=${encodeURIComponent(q)}`}${extra}`);

beforeEach(resetDb);
afterAll(async () => {
  await resetDb();
  await disconnectDb();
});

describe('GET /api/search — résultats', () => {
  it('renvoie services, médecins et articles publiés correspondant à la requête, sans authentification', async () => {
    await prisma.service.create({ data: { name: 'Cardiologie adulte', category: 'Médecine' } });
    await prisma.therapist.create({ data: { fullName: 'Awa Cardinal', specialty: 'Cardiologue', title: 'Dr' } });
    await prisma.article.create({ data: { title: 'Journée cardio', category: 'Sante', excerpt: 'Prévention', isPublished: true } });
    await prisma.service.create({ data: { name: 'Dermatologie' } });

    const res = await search('cardi');

    expect(res.status).toBe(200);
    expect(res.body.query).toBe('cardi');
    expect(res.body.services.map((s: { name: string }) => s.name)).toEqual(['Cardiologie adulte']);
    expect(res.body.therapists.map((t: { fullName: string }) => t.fullName)).toEqual(['Awa Cardinal']);
    expect(res.body.articles.map((a: { title: string }) => a.title)).toEqual(['Journée cardio']);
  });

  it('recherche sans tenir compte de la casse et dans la spécialité du médecin', async () => {
    await prisma.therapist.create({ data: { fullName: 'Jean Dupont', specialty: 'Neurologue' } });

    const res = await search('NEURO');

    expect(res.body.therapists).toHaveLength(1);
  });

  it('exclut les articles non publiés', async () => {
    await prisma.article.create({ data: { title: 'Brouillon secret', category: 'Sante', isPublished: false } });
    await prisma.article.create({ data: { title: 'Publié secret', category: 'Sante', isPublished: true } });

    const res = await search('secret');

    expect(res.body.articles.map((a: { title: string }) => a.title)).toEqual(['Publié secret']);
  });

  it('limite à 5 résultats par catégorie', async () => {
    for (let i = 0; i < 8; i += 1) {
      await prisma.service.create({ data: { name: `Imagerie ${i}` } });
      await prisma.therapist.create({ data: { fullName: `Imagerie Dr ${i}`, specialty: 'Radiologie' } });
      await prisma.article.create({ data: { title: `Imagerie news ${i}`, category: 'Sante' } });
    }

    const res = await search('imagerie');

    expect(res.body.services).toHaveLength(5);
    expect(res.body.therapists).toHaveLength(5);
    expect(res.body.articles).toHaveLength(5);
  });

  it('restreint à une catégorie quand category est fourni', async () => {
    await prisma.service.create({ data: { name: 'Pédiatrie' } });
    await prisma.article.create({ data: { title: 'Pédiatrie news', category: 'Sante' } });

    const res = await search('pédiatrie', '&category=articles');

    expect(res.status).toBe(200);
    expect(res.body.services).toEqual([]);
    expect(res.body.articles).toHaveLength(1);
  });

  it('renvoie des listes vides (200) quand rien ne correspond', async () => {
    const res = await search('introuvable');

    expect(res.status).toBe(200);
    expect(res.body).toEqual({ query: 'introuvable', services: [], therapists: [], articles: [] });
  });
});

describe('GET /api/search — aucune fuite de données privées', () => {
  it('ne renvoie ni contacts, ni demandes, ni comptes, ni abonnés newsletter', async () => {
    await prisma.contact.create({ data: { name: 'Zorglub Contact', email: 'zorglub@contact.test', source: 'contact_form' } });
    await prisma.inboundRequest.create({ data: { kind: 'contact_form', subject: 'zorglub', message: 'zorglub' } });
    await prisma.newsletterSubscriber.create({ data: { email: 'zorglub@news.test' } });
    await prisma.user.create({ data: { name: 'Zorglub User', email: 'zorglub@user.test', password: 'x' } });

    const res = await search('zorglub');

    expect(res.status).toBe(200);
    expect(res.body).toEqual({ query: 'zorglub', services: [], therapists: [], articles: [] });
    expect(JSON.stringify(res.body)).not.toContain('zorglub@');
  });

  it("n'expose pas les coordonnées privées des médecins ni le contenu complet des articles", async () => {
    await prisma.therapist.create({ data: { fullName: 'Marie Secrete', specialty: 'Oncologie', email: 'marie@priv.test', phone: '+237600000000', bio: 'bio privée' } });
    await prisma.article.create({ data: { title: 'Oncologie article', category: 'Sante', content: 'CONTENU-COMPLET', author: 'Auteur', tags: 'x' } });
    await prisma.service.create({ data: { name: 'Oncologie service', fullContent: 'FULL-CONTENT' } });

    const body = JSON.stringify((await search('oncologie')).body);

    expect(body).not.toContain('marie@priv.test');
    expect(body).not.toContain('+237600000000');
    expect(body).not.toContain('CONTENU-COMPLET');
    expect(body).not.toContain('FULL-CONTENT');
    expect(body).not.toContain('bio privée');
  });
});

describe('GET /api/search — validation et injection', () => {
  it.each([[undefined], [''], ['a'], [' a '], ['   ']])('refuse une requête vide ou trop courte (%p) avec 422', async (q) => {
    const res = await search(q);

    expect(res.status).toBe(422);
    expect(res.body.errors.q).toBeDefined();
  });

  it('refuse une requête de plus de 100 caractères avec 422', async () => {
    expect((await search('a'.repeat(101))).status).toBe(422);
    expect((await search('a'.repeat(100))).status).toBe(200);
  });

  it('refuse une catégorie inconnue avec 422', async () => {
    expect((await search('abc', '&category=users')).status).toBe(422);
  });

  it("traite ' OR 1=1 -- comme du texte : aucun résultat, aucune erreur", async () => {
    await prisma.service.create({ data: { name: 'Cardiologie' } });
    await prisma.therapist.create({ data: { fullName: 'Awa', specialty: 'Cardio' } });

    const res = await search("' OR 1=1 --");

    expect(res.status).toBe(200);
    expect(res.body.services).toEqual([]);
    expect(res.body.therapists).toEqual([]);
  });

  it.each([['%%'], ['__'], ['a%'], ['_a']])('traite les jokers LIKE %p comme des caractères littéraux', async (q) => {
    await prisma.service.create({ data: { name: 'Cardiologie' } });
    await prisma.service.create({ data: { name: 'Taux 100%% garanti' } });

    const res = await search(q);

    expect(res.status).toBe(200);
    expect(res.body.services.map((s: { name: string }) => s.name).filter((n: string) => n === 'Cardiologie')).toEqual([]);
  });

  it('retrouve un texte contenant réellement un joker', async () => {
    await prisma.service.create({ data: { name: 'Remise 50% été' } });
    await prisma.service.create({ data: { name: 'Remise 500 été' } });

    const res = await search('50%');

    expect(res.body.services.map((s: { name: string }) => s.name)).toEqual(['Remise 50% été']);
  });
});
