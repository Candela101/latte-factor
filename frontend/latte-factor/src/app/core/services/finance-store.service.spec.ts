import { TestBed } from '@angular/core/testing';
import { FinanceStore } from './finance-store.service';

describe('FinanceStore', () => {
  let store: FinanceStore;
  beforeEach(() => {
    store = TestBed.inject(FinanceStore);
    store.initializeFromQuery('?demo=1');
  });

  it('scopes all summaries to the configured cycle', () => {
    const spent = store.spent();
    store.saveExpense({
      amount: 500,
      category: 'food',
      date: '2026-07-31',
      description: 'Fuera del ciclo',
    });
    expect(store.spent()).toBe(spent);
    expect(store.expenseViews().every((expense) => expense.date >= store.cycleStart())).toBe(true);
    expect(store.categoryTotals().reduce((sum, category) => sum + category.amount, 0)).toBeCloseTo(
      spent,
    );
    store.applyCycleSettings({ ...store.cycle(), start: '2026-07-01', end: '2026-07-31' });
    expect(store.spent()).toBe(500);
    expect(store.available()).toBe(store.usableBase() - 500);
  });

  it('reactively renames categories without mutating previous snapshots', () => {
    const before = store.categoryDefinitions();
    expect(store.saveCategory('Desayunos', 'food', 'coffee')).toBeNull();
    expect(before.find((category) => category.key === 'coffee')?.name).toBe('Café');
    expect(store.categoryDefinitions()).not.toBe(before);
    expect(store.categoryInsights().find((category) => category.key === 'coffee')?.name).toBe(
      'Desayunos',
    );
    expect(
      store.expenseViews().find((expense) => expense.category === 'coffee')?.categoryName,
    ).toBe('Desayunos');
  });

  it('avoids key collisions and rejects duplicate names without publishing a new state', () => {
    expect(store.saveCategory('Más café', 'coffee', null)).toBeNull();
    expect(store.saveCategory('Mas cafe', 'coffee', null)).toBeNull();
    const categories = store.categoryDefinitions();
    expect(new Set(categories.map((category) => category.key)).size).toBe(categories.length);
    expect(store.saveCategory(' más CAFÉ ', 'other', null)).toContain('Ya existe');
    expect(store.categoryDefinitions()).toBe(categories);
  });

  it('preserves the fallback category and reassigns expenses across every cycle', () => {
    store.saveExpense({
      amount: 7,
      category: 'coffee',
      date: '2026-07-01',
      description: 'Otro ciclo',
    });
    const affected = store.expenses().filter((expense) => expense.category === 'coffee').length;
    expect(store.deleteCategory('coffee')).toBe(affected);
    expect(store.expenses().some((expense) => expense.category === 'coffee')).toBe(false);
    const categories = store.categoryDefinitions();
    store.deleteCategory('other');
    expect(store.categoryDefinitions()).toBe(categories);
  });

  it('orders recent expenses by date regardless of insertion order', () => {
    store.saveExpense({
      amount: 1,
      category: 'coffee',
      date: '2026-08-01',
      description: 'Antiguo añadido ahora',
    });
    expect(store.recentExpenses()[0].date).toBe('2026-08-17');
    expect(
      store.recentExpenses().some((expense) => expense.description === 'Antiguo añadido ahora'),
    ).toBe(false);
  });
});
