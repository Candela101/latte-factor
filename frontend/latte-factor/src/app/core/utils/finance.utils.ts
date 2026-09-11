import { Expense } from '../models/finance.model';

export function parseAmount(value: string): number | null {
  const trimmed = value.trim().replace(/\s/g, '');
  if (!trimmed) {
    return null;
  }
  const normalized = trimmed.includes(',') ? trimmed.replace(/\./g, '').replace(',', '.') : trimmed;
  const amount = Number(normalized);
  return Number.isFinite(amount) ? amount : null;
}

export function slugify(value: string): string {
  return value
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLocaleLowerCase('es')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');
}

export function daysBetweenInclusive(startValue: string, endValue: string): number {
  const start = new Date(`${startValue}T12:00:00Z`);
  const end = new Date(`${endValue}T12:00:00Z`);
  const millisecondsPerDay = 86_400_000;
  return Math.max(1, Math.floor((end.getTime() - start.getTime()) / millisecondsPerDay) + 1);
}

export function elapsedDaysInclusive(startValue: string, endValue: string): number {
  const start = new Date(`${startValue}T12:00:00Z`);
  const end = new Date(`${endValue}T12:00:00Z`);
  const millisecondsPerDay = 86_400_000;
  return Math.max(0, Math.floor((end.getTime() - start.getTime()) / millisecondsPerDay) + 1);
}

export function calculateUsableBase(salary: number, reserves: number): number {
  return Math.max(0, salary - reserves);
}

export function expensesInCycle(
  expenses: readonly Expense[],
  start: string,
  end: string,
): Expense[] {
  return expenses.filter((expense) => expense.date >= start && expense.date <= end);
}
