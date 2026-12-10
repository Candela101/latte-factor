import { TestBed } from '@angular/core/testing';
import { vi } from 'vitest';
import { FinanceStore } from './finance-store.service';
import {
  FinancePersistenceScope,
  FinancePersistenceService,
  PersistenceReadResult,
} from './finance-persistence.service';

class MemoryFinancePersistence {
  private readonly values = new Map<FinancePersistenceScope, unknown>();

  read(scope: FinancePersistenceScope): PersistenceReadResult {
    return { available: true, value: this.values.get(scope) ?? null };
  }

  write(scope: FinancePersistenceScope, value: unknown): boolean {
    this.values.set(scope, structuredClone(value));
    return true;
  }

  clear(scope: FinancePersistenceScope): boolean {
    this.values.delete(scope);
    return true;
  }

  seed(scope: FinancePersistenceScope, value: unknown): void {
    this.values.set(scope, value);
  }
}

describe('FinanceStore', () => {
  let store: FinanceStore;
  let persistence: MemoryFinancePersistence;
  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [{ provide: FinancePersistenceService, useClass: MemoryFinancePersistence }],
    });
    persistence = TestBed.inject(FinancePersistenceService) as unknown as MemoryFinancePersistence;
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

  it('counts remaining days including today and avoids a daily amount after the cycle ends', () => {
    expect(store.pace().remainingDays).toBe(15);
    expect(store.pace().dailyAvailable).toBeCloseTo(414.2 / 15);
    store.applyCycleSettings({ ...store.cycle(), end: '2026-08-17' });
    expect(store.pace().remainingDays).toBe(1);
    expect(store.pace().dailyAvailable).toBeCloseTo(store.available());
    store.applyCycleSettings({ ...store.cycle(), end: '2026-08-16' });
    expect(store.pace().remainingDays).toBe(0);
    expect(store.pace().dailyAvailable).toBe(0);
    expect(store.pace().status).toBe('Ciclo finalizado');
    store.applyCycleSettings({ ...store.cycle(), start: '2026-09-01', end: '2026-09-30' });
    expect(store.pace().upcoming).toBe(true);
    expect(store.pace().remainingDays).toBe(30);
  });

  it('uses the real local date for personal data and a fixed date only for the demo', () => {
    vi.useFakeTimers();
    try {
      vi.setSystemTime(new Date(2026, 11, 10, 12));
      const personal = TestBed.runInInjectionContext(() => new FinanceStore());
      personal.initializeFromQuery('');
      expect(personal.today()).toBe('2026-12-10');
      personal.applyCycleSettings({ ...personal.cycle(), start: '2026-12-01', end: '2026-12-31' });
      expect(personal.pace().remainingDays).toBe(22);
      expect(store.today()).toBe('2026-08-17');
    } finally {
      vi.useRealTimers();
    }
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

  it('restores cycle settings and expenses after the app is recreated', () => {
    store.applyCycleSettings({ ...store.cycle(), salary: 3250 });
    store.saveExpense({
      amount: 18.5,
      category: 'food',
      date: '2026-08-17',
      description: 'Prueba persistente',
    });

    const reloaded = TestBed.runInInjectionContext(() => new FinanceStore());
    reloaded.initializeFromQuery('?demo=1');

    expect(reloaded.salary()).toBe(3250);
    expect(
      reloaded.expenses().some((expense) => expense.description === 'Prueba persistente'),
    ).toBe(true);
  });

  it('keeps demo and personal data in separate storage scopes', () => {
    store.applyCycleSettings({ ...store.cycle(), salary: 3100 });

    const personal = TestBed.runInInjectionContext(() => new FinanceStore());
    personal.initializeFromQuery('');
    expect(personal.setupRequired()).toBe(true);
    expect(personal.salary()).toBe(2100);

    personal.applyCycleSettings({ ...personal.cycle(), salary: 2800 });
    const demoReloaded = TestBed.runInInjectionContext(() => new FinanceStore());
    demoReloaded.initializeFromQuery('?demo=1');
    expect(demoReloaded.salary()).toBe(3100);
  });

  it('restores defaults and clears the persisted scope on reset', () => {
    store.applyCycleSettings({ ...store.cycle(), salary: 3300 });
    store.saveExpense({
      amount: 12,
      category: 'coffee',
      date: '2026-08-17',
      description: 'Se debe borrar',
    });

    store.resetCurrentData();
    expect(store.salary()).toBe(2100);
    expect(store.expenses().some((expense) => expense.description === 'Se debe borrar')).toBe(
      false,
    );

    const reloaded = TestBed.runInInjectionContext(() => new FinanceStore());
    reloaded.initializeFromQuery('?demo=1');
    expect(reloaded.salary()).toBe(2100);
    expect(reloaded.expenses()).toHaveLength(13);
  });

  it('falls back safely when persisted data is invalid', () => {
    persistence.seed('demo', { version: 1, cycle: 'invalid' });
    const reloaded = TestBed.runInInjectionContext(() => new FinanceStore());
    reloaded.initializeFromQuery('?demo=1');

    expect(reloaded.salary()).toBe(2100);
    expect(reloaded.expenses()).toHaveLength(13);
    expect(persistence.read('demo').value).toBeNull();
  });
});
