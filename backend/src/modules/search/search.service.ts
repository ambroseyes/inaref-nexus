import { prisma } from '@/lib/prisma';
import type { SearchQuery } from './search.validation';

/** Nombre maximal de résultats renvoyés par catégorie. */
export const SEARCH_LIMIT_PER_CATEGORY = 5;

type Category = NonNullable<SearchQuery['category']>;

export type SearchResults = {
  query: string;
  services: { id: string; name: string; category: string | null; department: string | null }[];
  therapists: {
    id: string;
    fullName: string;
    title: string | null;
    specialty: string;
    specialtyCategory: string | null;
    photoUrl: string | null;
  }[];
  articles: { id: string; title: string; category: string; excerpt: string | null; imageUrl: string | null }[];
};

// Prisma `contains` génère un LIKE paramétré (aucune concaténation SQL). Il n'échappe pas % et _ :
// on les neutralise ici pour que la saisie soit toujours un texte littéral.
const escapeLike = (term: string): string => term.replace(/[\\%_]/g, (c) => `\\${c}`);

const matches = (term: string, fields: string[]) => ({
  OR: fields.map((field) => ({ [field]: { contains: escapeLike(term) } })),
});

const wants = (wanted: Category | undefined, category: Category) => wanted === undefined || wanted === category;

function findServices(term: string) {
  return prisma.service.findMany({
    where: matches(term, ['name', 'category', 'department', 'description', 'conditionsTreated']),
    select: { id: true, name: true, category: true, department: true },
    orderBy: [{ order: 'asc' }, { name: 'asc' }],
    take: SEARCH_LIMIT_PER_CATEGORY,
  });
}

function findTherapists(term: string) {
  return prisma.therapist.findMany({
    where: matches(term, ['fullName', 'specialty', 'specialtyCategory', 'department']),
    select: { id: true, fullName: true, title: true, specialty: true, specialtyCategory: true, photoUrl: true },
    orderBy: [{ order: 'asc' }, { fullName: 'asc' }],
    take: SEARCH_LIMIT_PER_CATEGORY,
  });
}

function findArticles(term: string) {
  return prisma.article.findMany({
    where: { isPublished: true, ...matches(term, ['title', 'excerpt', 'tags']) },
    select: { id: true, title: true, category: true, excerpt: true, imageUrl: true },
    orderBy: { createdAt: 'desc' },
    take: SEARCH_LIMIT_PER_CATEGORY,
  });
}

/**
 * Recherche publique en lecture seule. Ne touche qu'aux contenus publics (services, médecins,
 * articles publiés) et ne sélectionne que des champs affichables : jamais d'email, téléphone ou contenu complet.
 */
export async function searchPublicContent({ q, category }: SearchQuery): Promise<SearchResults> {
  const [services, therapists, articles] = await Promise.all([
    wants(category, 'services') ? findServices(q) : [],
    wants(category, 'therapists') ? findTherapists(q) : [],
    wants(category, 'articles') ? findArticles(q) : [],
  ]);

  return { query: q, services, therapists, articles };
}
