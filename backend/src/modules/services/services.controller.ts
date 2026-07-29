import type { Request, Response } from 'express';
import * as servicesService from './services.service';

export async function listHandler(_req: Request, res: Response) {
  res.json(await servicesService.listServices());
}

export async function showHandler(req: Request, res: Response) {
  res.json(await servicesService.getService(String(req.params.id)));
}

export async function therapistsForServiceHandler(req: Request, res: Response) {
  res.json(await servicesService.getTherapistsForService(String(req.params.id), false));
}

export async function availableTherapistsForServiceHandler(req: Request, res: Response) {
  res.json(await servicesService.getTherapistsForService(String(req.params.id), true));
}

export async function createHandler(req: Request, res: Response) {
  const service = await servicesService.createService(req.body);
  res.status(201).json(service);
}

export async function updateHandler(req: Request, res: Response) {
  const service = await servicesService.updateService(String(req.params.id), req.body);
  res.json(service);
}

export async function deleteHandler(req: Request, res: Response) {
  await servicesService.deleteService(String(req.params.id));
  res.status(204).send();
}
