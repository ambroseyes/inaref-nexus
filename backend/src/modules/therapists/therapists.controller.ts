import type { Request, Response } from 'express';
import * as therapistsService from './therapists.service';

export async function listHandler(_req: Request, res: Response) {
  res.json(await therapistsService.listTherapists());
}

export async function showHandler(req: Request, res: Response) {
  res.json(await therapistsService.getTherapist(String(req.params.id)));
}

export async function publicListHandler(_req: Request, res: Response) {
  res.json((await therapistsService.listTherapists()).map(therapistsService.toPublicTherapist));
}

export async function publicShowHandler(req: Request, res: Response) {
  res.json(therapistsService.toPublicTherapist(await therapistsService.getTherapist(String(req.params.id))));
}

export async function servicesForTherapistHandler(req: Request, res: Response) {
  res.json(await therapistsService.getServicesForTherapist(String(req.params.id)));
}

export async function createHandler(req: Request, res: Response) {
  const therapist = await therapistsService.createTherapist(req.body);
  res.status(201).json(therapist);
}

export async function updateHandler(req: Request, res: Response) {
  const therapist = await therapistsService.updateTherapist(String(req.params.id), req.body);
  res.json(therapist);
}

export async function deleteHandler(req: Request, res: Response) {
  await therapistsService.deleteTherapist(String(req.params.id));
  res.status(204).send();
}
