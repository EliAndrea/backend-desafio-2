import {
  APPOINTMENT_TYPES_DURATION,
  SCHEDULE_RULES,
} from '../constants/schedule-rules';
import reservedSlots from '../data/reserved-slots.json';
import { logError } from '../errors/errors';

type ReservedSlot = {
  start: string;
  end: string;
  type: string;
};

type AvailableSlot = {
  start: string;
  end: string;
};

const reservedSlotsStore = reservedSlots as ReservedSlot[];

const toMinutes = (time: string): number => {
  const [hours, minutes] = time.split(':').map(Number);
  return hours * 60 + minutes;
};

const getMinutesFromIso = (isoString: string): number => {
  const timePortion = isoString.split('T')[1];
  const hhmm = timePortion.slice(0, 5);
  return toMinutes(hhmm);
};

const toTimeString = (minutes: number): string => {
  const hours = Math.floor(minutes / 60)
    .toString()
    .padStart(2, '0');
  const mins = (minutes % 60).toString().padStart(2, '0');
  return `${hours}:${mins}`;
};

const getDateFromIso = (isoString: string): string => isoString.split('T')[0];

const STEP_MINUTES = SCHEDULE_RULES.duration;
const dayStartMinutes = toMinutes(SCHEDULE_RULES.startTime);
const dayEndMinutes = toMinutes(SCHEDULE_RULES.endTime);
const lunchStartMinutes = toMinutes(SCHEDULE_RULES.startLunch);
const lunchEndMinutes = toMinutes(SCHEDULE_RULES.endLunch);

export const getAvailableSlots = (date: string, appointmentType: string): AvailableSlot[] => {
  if (!date || !appointmentType) {
    return [];
  }

  const appointmentDuration =
    APPOINTMENT_TYPES_DURATION[appointmentType.toUpperCase()] ?? STEP_MINUTES;

  const reservedForDate = reservedSlotsStore
    .filter((slot) => slot.start.startsWith(`${date}T`))
    .map((slot) => ({
      start: getMinutesFromIso(slot.start),
      end: getMinutesFromIso(slot.end),
    }));

  const availableSlots: AvailableSlot[] = [];

  for (
    let current = dayStartMinutes;
    current + appointmentDuration <= dayEndMinutes;
    current += STEP_MINUTES
  ) {
    const slotStart = current;
    const slotEnd = current + appointmentDuration;

    const overlapsLunch = slotStart < lunchEndMinutes && slotEnd > lunchStartMinutes;
    if (overlapsLunch) {
      continue;
    }

    const conflictsWithReserved = reservedForDate.some(
      (reserved) => slotStart < reserved.end && slotEnd > reserved.start,
    );

    if (conflictsWithReserved) {
      continue;
    }

    availableSlots.push({
      start: `${date}T${toTimeString(slotStart)}:00`,
      end: `${date}T${toTimeString(slotEnd)}:00`,
    });
  }

  return availableSlots;
};

export const bookSlot = (slot: ReservedSlot): ReservedSlot => {
  const slotDate = getDateFromIso(slot.start);
  const endDate = getDateFromIso(slot.end);

  if (slotDate !== endDate) {
    logError('Inicio y fin pertenecen a fechas distintas.', {
      start: slot.start,
      end: slot.end,
    });
    throw new Error('El inicio y el fin deben pertenecer al mismo día.');
  }

  const normalizedType = slot.type.toUpperCase();
  const appointmentDuration =
    APPOINTMENT_TYPES_DURATION[normalizedType] ?? STEP_MINUTES;

  const slotStart = getMinutesFromIso(slot.start);
  const slotEnd = getMinutesFromIso(slot.end);

  if (slotEnd <= slotStart) {
    logError('Horarios inválidos: fin menor o igual al inicio.', {
      start: slot.start,
      end: slot.end,
    });
    throw new Error('La hora de fin debe ser mayor que la de inicio.');
  }

  if (slotEnd - slotStart !== appointmentDuration) {
    logError('Duración no coincide con el tipo de cita.', {
      start: slot.start,
      end: slot.end,
      type: normalizedType,
      expectedDuration: appointmentDuration,
      receivedDuration: slotEnd - slotStart,
    });
    throw new Error(`La duración debe ser exactamente ${appointmentDuration} minutos para el tipo ${normalizedType}.`);
  }

  if (slotStart < dayStartMinutes || slotEnd > dayEndMinutes) {
    logError('Horario fuera de la jornada laboral.', {
      start: slot.start,
      end: slot.end,
      workday: { start: SCHEDULE_RULES.startTime, end: SCHEDULE_RULES.endTime },
    });
    throw new Error('El horario solicitado está fuera de la jornada laboral.');
  }

  const overlapsLunch = slotStart < lunchEndMinutes && slotEnd > lunchStartMinutes;
  if (overlapsLunch) {
    logError('Horario solicitado coincide con almuerzo.', {
      start: slot.start,
      end: slot.end,
      lunch: {
        start: SCHEDULE_RULES.startLunch,
        end: SCHEDULE_RULES.endLunch,
      },
    });
    throw new Error('El horario solicitado coincide con el almuerzo.');
  }

  const conflicts = reservedSlotsStore.some((slot) => {
    if (getDateFromIso(slot.start) !== slotDate) {
      return false;
    }

    const reservedStart = getMinutesFromIso(slot.start);
    const reservedEnd = getMinutesFromIso(slot.end);
    return slotStart < reservedEnd && slotEnd > reservedStart;
  });

  if (conflicts) {
    logError('Horario ya reservado.', {
      start: slot.start,
      end: slot.end,
      type: normalizedType,
    });
    throw new Error('El horario solicitado ya está reservado.');
  }

  const newSlot: ReservedSlot = {
    start: slot.start,
    end: slot.end,
    type: normalizedType,
  };

  reservedSlotsStore.push(newSlot);
  return newSlot;
};