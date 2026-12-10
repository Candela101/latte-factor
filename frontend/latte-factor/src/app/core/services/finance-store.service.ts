import { Injectable, computed, inject, signal } from '@angular/core';
import {
  CategoryDefinition,
  CategoryIconKey,
  CategoryKey,
  CycleSettings,
  CycleSummary,
  Expense,
  ExpenseDraft,
  ExpenseView,
  PaceSummary,
} from '../models/finance.model';
import { DEFAULT_CATEGORIES, DEFAULT_CYCLE, DEMO_EXPENSES, DEMO_TODAY } from '../data/demo.data';
import {
  calculateUsableBase,
  expensesInCycle,
  daysBetweenInclusive,
  elapsedDaysInclusive,
  slugify,
} from '../utils/finance.utils';
import { FinancePersistenceScope, FinancePersistenceService } from './finance-persistence.service';

interface PersistedFinanceState {
  readonly version: 1;
  readonly cycle: CycleSettings;
  readonly expenses: readonly Expense[];
  readonly categories: readonly CategoryDefinition[];
  readonly accumulatedSavings: number;
  readonly setupRequired: boolean;
}

const CATEGORY_ICON_KEYS: ReadonlySet<CategoryIconKey> = new Set([
  'coffee',
  'food',
  'transport',
  'subscriptions',
  'home',
  'health',
  'shopping',
  'other',
]);

@Injectable({ providedIn: 'root' })
export class FinanceStore {
  private readonly persistence = inject(FinancePersistenceService);
  private persistenceScope: FinancePersistenceScope | null = null;
  private readonly cycleState = signal<CycleSettings>({ ...DEFAULT_CYCLE });
  readonly cycle = this.cycleState.asReadonly();
  private readonly expenseState = signal<readonly Expense[]>([]);
  readonly expenses = this.expenseState.asReadonly();
  private readonly categoriesState = signal<readonly CategoryDefinition[]>(
    DEFAULT_CATEGORIES.map((category) => ({ ...category })),
  );
  readonly categoryDefinitions = this.categoriesState.asReadonly();
  private readonly demoState = signal(false);
  readonly demoMode = this.demoState.asReadonly();
  private readonly setupState = signal(true);
  readonly setupRequired = this.setupState.asReadonly();
  private readonly accumulatedState = signal(0);
  readonly accumulatedSavings = this.accumulatedState.asReadonly();
  private readonly persistenceAvailableState = signal(true);
  readonly persistenceAvailable = this.persistenceAvailableState.asReadonly();
  readonly today = computed(() => {
    if (this.demoMode()) return DEMO_TODAY;
    const now = new Date();
    return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;
  });
  readonly salary = computed(() => this.cycle().salary);
  readonly fixedExpenses = computed(() => this.cycle().fixed);
  readonly reservedSavings = computed(() => this.cycle().savings);
  readonly reservedCommitments = computed(() => this.cycle().commitments);
  readonly cycleStart = computed(() => this.cycle().start);
  readonly cycleEnd = computed(() => this.cycle().end);
  private readonly categoriesByKey = computed(
    () => new Map(this.categoryDefinitions().map((category) => [category.key, category])),
  );
  readonly categoryTotals = computed(() =>
    this.categoryInsights().filter((category) => category.amount > 0),
  );
  readonly expenseViews = computed<readonly ExpenseView[]>(() =>
    [...this.cycleExpenses()]
      .sort((a, b) => b.date.localeCompare(a.date) || b.id - a.id)
      .map((expense) => ({
        ...expense,
        categoryName: this.categoryName(expense.category),
        iconKey: this.categoryIconKey(expense.category),
      })),
  );
  readonly summary = computed<CycleSummary>(() => ({
    ...this.cycle(),
    accumulatedSavings: this.accumulatedSavings(),
    spent: this.spent(),
    available: this.available(),
    usableBase: this.usableBase(),
  }));
  readonly pace = computed<PaceSummary>(() => ({
    available: this.available(),
    delta: this.paceDelta(),
    status: this.paceStatus(),
    spentPercent: this.spentPercent(),
    elapsed: this.cycleElapsed(),
    remainingDays: this.remainingDays(),
    dailyAvailable: this.remainingDays() ? Math.max(0, this.available()) / this.remainingDays() : 0,
    upcoming: this.today() < this.cycleStart(),
  }));
  initializeFromQuery(search: string): void {
    const demo = new URLSearchParams(search).get('demo') === '1';
    const scope: FinancePersistenceScope = demo ? 'demo' : 'personal';
    if (this.persistenceScope === scope) return;

    this.persistenceScope = scope;
    this.demoState.set(demo);
    const stored = this.persistence.read(scope);
    this.persistenceAvailableState.set(stored.available);

    if (isPersistedFinanceState(stored.value)) {
      this.restore(stored.value);
      return;
    }

    if (stored.value !== null) this.persistence.clear(scope);
    this.restoreDefaults(scope);
  }
  applyCycleSettings(settings: CycleSettings): void {
    this.cycleState.set({ ...settings });
    this.setupState.set(false);
    this.persist();
  }
  categoryName(key: CategoryKey): string {
    return this.categoriesByKey().get(key)?.name ?? 'Gasto';
  }
  categoryIconKey(key: CategoryKey): CategoryIconKey {
    return this.categoriesByKey().get(key)?.iconKey ?? 'other';
  }
  saveExpense(draft: ExpenseDraft, editingId: number | null = null): void {
    const id =
      editingId ?? Math.max(Date.now(), ...this.expenses().map((expense) => expense.id + 1));
    const expense: Expense = { ...draft, id };
    this.expenseState.update((expenses) =>
      editingId === null
        ? [expense, ...expenses]
        : expenses.map((current) => (current.id === id ? expense : current)),
    );
    this.persist();
  }
  deleteExpense(id: number): void {
    this.expenseState.update((expenses) => expenses.filter((expense) => expense.id !== id));
    this.persist();
  }
  saveCategory(
    name: string,
    iconKey: CategoryIconKey,
    editingKey: CategoryKey | null,
  ): string | null {
    name = name.trim();
    if (name.length < 2) return 'Escribe un nombre de al menos 2 caracteres.';
    if (
      this.categoryDefinitions().some(
        (category) =>
          category.key !== editingKey &&
          category.name.toLocaleLowerCase('es') === name.toLocaleLowerCase('es'),
      )
    )
      return 'Ya existe una categoría con ese nombre. Prueba con otro.';
    let key = editingKey ?? (slugify(name) || 'categoria');
    if (!editingKey) {
      const base = key;
      let suffix = 2;
      while (this.categoriesByKey().has(key)) key = `${base}-${suffix++}`;
    }
    const category: CategoryDefinition = { key, name, iconKey };
    this.categoriesState.update((categories) =>
      editingKey
        ? categories.map((current) => (current.key === editingKey ? category : current))
        : [...categories, category],
    );
    this.persist();
    return null;
  }
  deleteCategory(key: CategoryKey): number {
    if (key === 'other' || !this.categoriesByKey().has(key)) return 0;
    const moved = this.expenses().filter((expense) => expense.category === key).length;
    this.expenseState.update((expenses) =>
      expenses.map((expense) =>
        expense.category === key ? { ...expense, category: 'other' } : expense,
      ),
    );
    this.categoriesState.update((categories) =>
      categories.filter((category) => category.key !== key),
    );
    this.persist();
    return moved;
  }

  resetCurrentData(): void {
    const scope = this.persistenceScope ?? (this.demoMode() ? 'demo' : 'personal');
    this.persistenceAvailableState.set(this.persistence.clear(scope));
    this.restoreDefaults(scope);
  }

  private persist(): void {
    if (!this.persistenceScope) return;
    const state: PersistedFinanceState = {
      version: 1,
      cycle: { ...this.cycle() },
      expenses: this.expenses().map((expense) => ({ ...expense })),
      categories: this.categoryDefinitions().map((category) => ({ ...category })),
      accumulatedSavings: this.accumulatedSavings(),
      setupRequired: this.setupRequired(),
    };
    this.persistenceAvailableState.set(this.persistence.write(this.persistenceScope, state));
  }

  private restore(state: PersistedFinanceState): void {
    this.cycleState.set({ ...state.cycle });
    this.expenseState.set(state.expenses.map((expense) => ({ ...expense })));
    this.categoriesState.set(state.categories.map((category) => ({ ...category })));
    this.accumulatedState.set(state.accumulatedSavings);
    this.setupState.set(state.setupRequired);
  }

  private restoreDefaults(scope: FinancePersistenceScope): void {
    const demo = scope === 'demo';
    const now = new Date();
    const month = this.today().slice(0, 7);
    const lastDay = new Date(now.getFullYear(), now.getMonth() + 1, 0).getDate();
    this.cycleState.set(
      demo
        ? { ...DEFAULT_CYCLE }
        : { ...DEFAULT_CYCLE, start: `${month}-01`, end: `${month}-${lastDay}` },
    );
    this.expenseState.set(demo ? DEMO_EXPENSES.map((expense) => ({ ...expense })) : []);
    this.categoriesState.set(DEFAULT_CATEGORIES.map((category) => ({ ...category })));
    this.accumulatedState.set(demo ? 1860 : 0);
    this.setupState.set(!demo);
  }
  readonly usableBase = computed(() =>
    calculateUsableBase(
      this.salary(),
      this.fixedExpenses() + this.reservedSavings() + this.reservedCommitments(),
    ),
  );

  readonly cycleExpenses = computed(() => {
    const start = this.cycleStart();
    const end = this.cycleEnd();
    return expensesInCycle(this.expenses(), start, end);
  });

  readonly spent = computed(() =>
    this.cycleExpenses().reduce((total, expense) => total + expense.amount, 0),
  );

  readonly available = computed(() => this.usableBase() - this.spent());

  readonly cycleDays = computed(() => daysBetweenInclusive(this.cycleStart(), this.cycleEnd()));

  readonly cycleElapsed = computed(() => {
    const daysPassed = elapsedDaysInclusive(this.cycleStart(), this.today());
    return Math.min(100, Math.max(0, (daysPassed / this.cycleDays()) * 100));
  });

  readonly spentPercent = computed(() =>
    this.usableBase() === 0 ? 0 : Math.min(100, (this.spent() / this.usableBase()) * 100),
  );

  readonly remainingDays = computed(() => {
    if (this.today() > this.cycleEnd()) return 0;
    const start = this.today() < this.cycleStart() ? this.cycleStart() : this.today();
    return daysBetweenInclusive(start, this.cycleEnd());
  });

  readonly paceDelta = computed(() => this.cycleElapsed() - this.spentPercent());

  readonly paceStatus = computed(() => {
    if (this.today() > this.cycleEnd()) return 'Ciclo finalizado';
    if (this.today() < this.cycleStart()) return 'Tu ciclo aún no ha empezado';
    if (this.available() <= 0) {
      return 'Base utilizable agotada';
    }
    if (this.paceDelta() >= 8) {
      return 'Vas con margen';
    }
    if (this.paceDelta() >= 0) {
      return 'Vas acompasado';
    }
    return 'Gasto por delante del ritmo';
  });

  readonly categoryInsights = computed(() => {
    const totals = new Map<CategoryKey, { amount: number; count: number; latest: string }>();
    for (const expense of this.cycleExpenses()) {
      const current = totals.get(expense.category) ?? { amount: 0, count: 0, latest: '' };
      current.amount += expense.amount;
      current.count += 1;
      current.latest = current.latest > expense.date ? current.latest : expense.date;
      totals.set(expense.category, current);
    }

    return this.categoryDefinitions()
      .map((category) => {
        const total = totals.get(category.key) ?? { amount: 0, count: 0, latest: '' };
        return {
          ...category,
          ...total,
          share: this.spent() === 0 ? 0 : (total.amount / this.spent()) * 100,
        };
      })
      .sort((a, b) => b.amount - a.amount || a.name.localeCompare(b.name, 'es'));
  });

  readonly activeCategoryCount = computed(
    () => this.categoryInsights().filter((category) => category.count > 0).length,
  );

  readonly unusedCategoryCount = computed(
    () => this.categoryInsights().filter((category) => category.count === 0).length,
  );

  readonly leadingCategory = computed(() => this.categoryInsights().at(0));

  readonly recentExpenses = computed(() => this.expenseViews().slice(0, 4));
  readonly recentCategoryKeys = computed(() => [
    ...new Set(this.expenseViews().map((expense) => expense.category)),
  ]);
}

function isPersistedFinanceState(value: unknown): value is PersistedFinanceState {
  if (!isRecord(value) || value['version'] !== 1) return false;

  const cycle = value['cycle'];
  const expenses = value['expenses'];
  const categories = value['categories'];
  const accumulatedSavings = value['accumulatedSavings'];
  const setupRequired = value['setupRequired'];

  if (
    !isCycleSettings(cycle) ||
    !Array.isArray(expenses) ||
    !Array.isArray(categories) ||
    !expenses.every(isExpense) ||
    !categories.every(isCategoryDefinition) ||
    !isNonNegativeNumber(accumulatedSavings) ||
    typeof setupRequired !== 'boolean'
  ) {
    return false;
  }

  const categoryKeys = new Set(categories.map((category) => category.key));
  return (
    categoryKeys.size === categories.length &&
    categoryKeys.has('other') &&
    expenses.every((expense) => categoryKeys.has(expense.category))
  );
}

function isCycleSettings(value: unknown): value is CycleSettings {
  if (!isRecord(value)) return false;
  return (
    isPositiveNumber(value['salary']) &&
    isNonNegativeNumber(value['fixed']) &&
    isNonNegativeNumber(value['savings']) &&
    isNonNegativeNumber(value['commitments']) &&
    isDateString(value['start']) &&
    isDateString(value['end']) &&
    value['start'] <= value['end']
  );
}

function isExpense(value: unknown): value is Expense {
  if (!isRecord(value)) return false;
  return (
    isNonNegativeNumber(value['id']) &&
    isPositiveNumber(value['amount']) &&
    typeof value['category'] === 'string' &&
    isDateString(value['date']) &&
    typeof value['description'] === 'string'
  );
}

function isCategoryDefinition(value: unknown): value is CategoryDefinition {
  if (!isRecord(value)) return false;
  return (
    typeof value['key'] === 'string' &&
    value['key'].length > 0 &&
    typeof value['name'] === 'string' &&
    value['name'].trim().length > 0 &&
    typeof value['iconKey'] === 'string' &&
    CATEGORY_ICON_KEYS.has(value['iconKey'] as CategoryIconKey)
  );
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null;
}

function isPositiveNumber(value: unknown): value is number {
  return typeof value === 'number' && Number.isFinite(value) && value > 0;
}

function isNonNegativeNumber(value: unknown): value is number {
  return typeof value === 'number' && Number.isFinite(value) && value >= 0;
}

function isDateString(value: unknown): value is string {
  return typeof value === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(value);
}
