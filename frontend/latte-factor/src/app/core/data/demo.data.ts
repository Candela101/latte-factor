import { CategoryDefinition, CycleSettings, Expense } from '../models/finance.model';
export const DEMO_TODAY = '2026-08-17';
export const DEFAULT_CYCLE: CycleSettings = {
  salary: 2100,
  fixed: 620,
  savings: 250,
  commitments: 90,
  start: '2026-08-01',
  end: '2026-08-31',
};
export const DEFAULT_CATEGORIES: readonly CategoryDefinition[] = [
  { key: 'coffee', name: 'Café', iconKey: 'coffee' },
  { key: 'food', name: 'Comida', iconKey: 'food' },
  { key: 'transport', name: 'Transporte', iconKey: 'transport' },
  { key: 'subscriptions', name: 'Suscripciones', iconKey: 'subscriptions' },
  { key: 'home', name: 'Casa', iconKey: 'home' },
  { key: 'health', name: 'Salud', iconKey: 'health' },
  { key: 'shopping', name: 'Compras', iconKey: 'shopping' },
  { key: 'other', name: 'Otros', iconKey: 'other' },
];
export const DEMO_EXPENSES: readonly Expense[] = [
  {
    id: 1,
    amount: 4.2,
    category: 'coffee',
    date: '2026-08-17',
    description: 'Café de media mañana',
  },
  { id: 2, amount: 46.8, category: 'food', date: '2026-08-16', description: 'Compra semanal' },
  {
    id: 3,
    amount: 32,
    category: 'transport',
    date: '2026-08-13',
    description: 'Abono transporte',
  },
  { id: 4, amount: 22.4, category: 'coffee', date: '2026-08-15', description: 'Café y tostada' },
  { id: 5, amount: 58, category: 'food', date: '2026-08-14', description: 'Comida con amigos' },
  {
    id: 6,
    amount: 80,
    category: 'subscriptions',
    date: '2026-08-12',
    description: 'Suscripciones del ciclo',
  },
  { id: 7, amount: 94, category: 'coffee', date: '2026-08-11', description: 'Cafés del ciclo' },
  { id: 8, amount: 64.2, category: 'food', date: '2026-08-10', description: 'Mercado' },
  {
    id: 9,
    amount: 60,
    category: 'transport',
    date: '2026-08-09',
    description: 'Desplazamientos',
  },
  { id: 10, amount: 50, category: 'health', date: '2026-08-08', description: 'Farmacia' },
  {
    id: 11,
    amount: 35,
    category: 'shopping',
    date: '2026-08-07',
    description: 'Pequeñas compras',
  },
  { id: 12, amount: 104.8, category: 'home', date: '2026-08-05', description: 'Casa' },
  {
    id: 13,
    amount: 74.4,
    category: 'food',
    date: '2026-08-03',
    description: 'Compra de inicio de ciclo',
  },
];
