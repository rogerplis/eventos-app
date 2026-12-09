// Formata data/hora para exibição em pt-BR.
//
// formatDate(dateStr)  → "15 de março de 2024" (para datas longas, ex.: nascimento)
// formatEventDate(date, time) → { day, month, time, fullDate } (para o card do evento)

const MONTHS = [
  'janeiro', 'fevereiro', 'março', 'abril', 'maio', 'junho',
  'julho', 'agosto', 'setembro', 'outubro', 'novembro', 'dezembro',
];

export function formatDate(dateStr) {
  if (!dateStr) return '';
  const [year, month, day] = String(dateStr).split('-');
  const m = MONTHS[Number(month) - 1];
  if (!m) return dateStr;
  return `${day} de ${m} de ${year}`;
}

// Extrai as partes que o card do evento mostra:
// dia (número), mês (abreviado, maiúsculo), hora e data completa.
export function formatEventDate(dateStr, time) {
  if (!dateStr) return { day: '', month: '', time: '', fullDate: '' };

  const d = new Date(dateStr + 'T00:00:00');
  if (Number.isNaN(d.getTime())) return { day: '', month: '', time: '', fullDate: dateStr };

  const day = String(d.getDate()).padStart(2, '0');
  const month = d.toLocaleDateString('pt-BR', { month: 'short' }).toUpperCase();

  // Hora: mantém o que veio do banco (HH:MM ou HH:MM:SS), cortando segundos.
  const timeStr = time ? String(time).slice(0, 5) : '';

  const fullDate = d.toLocaleDateString('pt-BR', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  });

  return { day, month, time: timeStr, fullDate };
}