export function normalizePriority(
  raw: unknown,
): 'low' | 'medium' | 'high' {
  if (typeof raw !== 'string') {
    return 'medium';
  }

  const priority = raw.trim().toLowerCase();

  if (['low', 'medium', 'high'].includes(priority)) {
    return priority as 'low' | 'medium' | 'high';
  }

  return 'medium';
}