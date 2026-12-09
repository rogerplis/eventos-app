// Utilitários de formatação de data/hora em pt-BR.

const MONTHS = [
  'Jan', 'Fev', 'Mar', 'Abr', 'Mai', 'Jun',
  'Jul', 'Ago', 'Set', 'Out', 'Nov', 'Dez',
];

export function formatDate(dateStr, timeStr) {
  if (!dateStr) return { day: '--', month: '--', time: '', fullDate: '' };

  const [year, month, day] = dateStr.split('-').map(Number);
  const date = new Date(Date.UTC(year, month - 1, day));

  const monthName = MONTHS[date.getUTCMonth()];
  const fullDate = date.toLocaleDateString('pt-BR', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
    timeZone: 'UTC',
  });

  return {
    day: String(day),
    month: monthName,
    time: timeStr || '',
    fullDate,
  };
}