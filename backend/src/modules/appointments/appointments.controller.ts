import type { Request, Response } from 'express';
import * as appointmentsService from './appointments.service';
import type { CreateAppointmentInput } from './appointments.validation';

export async function createHandler(req: Request, res: Response) {
  const input = req.body as CreateAppointmentInput;
  // Robot : on répond comme à une réussite, sans rien enregistrer ni notifier.
  if (input.website) return void res.status(201).json(appointmentsService.buildDecoyAppointment(input));

  const appointment = await appointmentsService.createAppointment(input);
  res.status(201).json(appointment);
}

export async function listHandler(req: Request, res: Response) {
  const status = req.query.status as string | undefined;
  const appointments = await appointmentsService.listAppointments(status);
  res.json(appointments);
}

export async function updateStatusHandler(req: Request, res: Response) {
  const appointment = await appointmentsService.updateAppointmentStatus(String(req.params.id), req.body);
  res.json(appointment);
}
