export const SCHEDULE_RULES = {
  startTime: '09:00',
  endTime: '18:00',
  startLunch: '13:15',
  endLunch: '14:30',
  duration: 15, // minutes
};

export const APPOINTMENT_TYPES_DURATION: Record<string, number> = {
  'EVALUACION': 30, // minutes
  'TRATAMIENTO': 45, // minutes
  'URGENCIA': 90, // minutes
};