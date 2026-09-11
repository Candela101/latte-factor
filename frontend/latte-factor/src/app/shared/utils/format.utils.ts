import { parseAmount } from '../../core/utils/finance.utils';
const currencyFormatter = new Intl.NumberFormat('es-ES', {
  style: 'currency',
  currency: 'EUR',
  maximumFractionDigits: 2,
});

const dateFormatter = new Intl.DateTimeFormat('es-ES', {
  day: 'numeric',
  month: 'short',
});

export function formatCurrency(value: number): string {
  return currencyFormatter.format(value);
}

export function formatPercent(value: number): string {
  return `${Math.round(value)}%`;
}

export function formatDate(value: string, today: string = ''): string {
  if (value === today) {
    return 'Hoy';
  }
  return dateFormatter.format(new Date(`${value}T12:00:00`)).replace('.', '');
}

export function formatLongDate(value: string, today: string = ''): string {
  if (value === today) {
    return 'Hoy';
  }
  const formatted = new Intl.DateTimeFormat('es-ES', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
  }).format(new Date(`${value}T12:00:00`));
  return formatted.charAt(0).toLocaleUpperCase('es') + formatted.slice(1);
}

export function formatDraftAmount(value: string): string {
  const amount = parseAmount(value);
  return amount === null ? '—' : formatCurrency(amount);
}

export function formatDraftDeduction(value: string): string {
  const amount = parseAmount(value);
  return amount === null || amount < 0 ? '—' : `−${formatCurrency(amount)}`;
}
