import type { Request, Response } from 'express';
import * as articlesService from './articles.service';

export async function listPublishedHandler(req: Request, res: Response) {
  res.json(await articlesService.listPublishedArticles());
}

export async function showPublishedHandler(req: Request, res: Response) {
  res.json(await articlesService.getPublishedArticle(String(req.params.id)));
}

export async function listAdminHandler(req: Request, res: Response) {
  res.json(await articlesService.listAllArticles());
}

export async function showAdminHandler(req: Request, res: Response) {
  res.json(await articlesService.getArticleForAdmin(String(req.params.id)));
}

export async function createHandler(req: Request, res: Response) {
  const article = await articlesService.createArticle(req.body);
  res.status(201).json(article);
}

export async function updateHandler(req: Request, res: Response) {
  const article = await articlesService.updateArticle(String(req.params.id), req.body);
  res.json(article);
}

export async function deleteHandler(req: Request, res: Response) {
  await articlesService.deleteArticle(String(req.params.id));
  res.status(204).send();
}
