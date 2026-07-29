import { Router } from 'express';

export const articlesRouter = Router();

import {listPublishedHandler, showPublishedHandler} from './articles.controller';

articlesRouter.get('/', listPublishedHandler);
articlesRouter.get('/:id', showPublishedHandler);

