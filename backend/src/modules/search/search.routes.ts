import { Router } from 'express';
import type { Request, Response } from 'express';
import { validateQuery } from '@/middleware/validate';
import { searchLimiter } from '@/middleware/rateLimiters';
import { searchPublicContent } from './search.service';
import { searchQuerySchema, type SearchQuery } from './search.validation';

async function searchHandler(req: Request, res: Response) {
  res.json(await searchPublicContent(req.query as unknown as SearchQuery));
}

export const searchRouter = Router();
searchRouter.get('/', searchLimiter, validateQuery(searchQuerySchema), searchHandler);
