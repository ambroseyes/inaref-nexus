import type { Request, Response } from 'express';
import * as appointmentsService from './appointments.service';


export async function createHandler(req: Request, res: Response) {
  const appointment = await appointmentsService.createAppointment(req.body);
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
