export const logError = (
  message: string,
  details: Record<string, unknown> = {},
): void => {
  console.error(`[bookSlot] ${message}`, details);
};