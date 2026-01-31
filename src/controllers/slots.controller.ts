import { Request, Response } from 'express';
import { getAvailableSlots, bookSlot } from '../services/slots.service';
import { logError } from '../errors/errors';

export async function getSlots(req: Request, res: Response) {
  const { date, appointmentType } = req.query;

  const schedule = getAvailableSlots(date as string, appointmentType as string);

  return res.json(schedule);
}

export async function bookSlotAvailable(req: Request, res: Response) {
  const { start, end, type } = req.body ?? {};

  if (
    typeof start !== 'string' ||
    typeof end !== 'string' ||
    typeof type !== 'string'
  ) {
    logError('Datos inválidos en la solicitud.', {
      body: req.body,
    });
    return res.status(400).json({
      message: 'Los campos start, end y type son obligatorios y deben ser texto.',
    });
  }

  try {
    const newSlot = bookSlot({ start, end, type });
    return res.status(201).json(newSlot);
  } catch (error) {
    if (error instanceof Error) {
      return res.status(400).json({ message: error.message });
    }
    return res.status(500).json({ message: 'Error interno del servidor.' });
  }
}
