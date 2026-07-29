import { prisma } from '@/lib/prisma';
import { AppError } from '@/lib/AppError';

import type { ArticleUpdateInput, ArticleInput } from './articles.validation';

export function  listPublishedArticles(){
    return prisma.article.findMany({
        where: {
            isPublished: true
        },
        orderBy: { createdAt: 'desc' },
    });
}

export function listAllArticles(){
    return prisma.article.findMany({
        orderBy: { createdAt: 'desc' },
    });
}

export async function getPublishedArticle(id: string) {
  const article = await prisma.article.findUnique({ where: { id } });
  if (!article || !article.isPublished) throw AppError.notFound('Article introuvable.');
  return article;
}

export async function getArticleForAdmin(id: string) {
    const article = await prisma.article.findUnique({ where: { id } });
    if (!article) throw AppError.notFound('Article introuvable.');
    return article;
  }
   export function createArticle(data:ArticleInput) {
    return prisma.article.create({ data:{...data, ...(data.publishDate ? { publishDate: new Date(data.publishDate) } : {}) } });
   
}

export async function updateArticle(id: string, data: ArticleUpdateInput) {
  await getArticleForAdmin(id); // lève déjà l'erreur 404 lui-même si absent
  return prisma.article.update({ where: { id }, data :{
    ...data,
    ...(data.publishDate ? { publishDate: new Date(data.publishDate) } : {}),
  }

});
}

export async function deleteArticle(id: string) {
    await getArticleForAdmin(id);
    return prisma.article.delete({ where: { id } });
}