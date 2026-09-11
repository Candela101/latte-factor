import { Injectable, computed, signal } from '@angular/core';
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
import { formatPercent } from '../../shared/utils/format.utils';
@Injectable({ providedIn: 'root' })
export class FinanceStore {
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
  readonly demoToday = DEMO_TODAY;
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
    explanation: this.paceExplanation(),
    spentPercent: this.spentPercent(),
    elapsed: this.cycleElapsed(),
    days: this.cycleDays(),
  }));
  initializeFromQuery(search: string): void {
    const demo = new URLSearchParams(search).get('demo') === '1';
    this.demoState.set(demo);
    this.setupState.set(!demo);
    this.expenseState.set(demo ? DEMO_EXPENSES.map((expense) => ({ ...expense })) : []);
    this.accumulatedState.set(demo ? 1860 : 0);
  }
  applyCycleSettings(settings: CycleSettings): void {
    this.cycleState.set({ ...settings });
    this.setupState.set(false);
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
  }
  deleteExpense(id: number): void {
    this.expenseState.update((expenses) => expenses.filter((expense) => expense.id !== id));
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
    return moved;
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
    const daysPassed = elapsedDaysInclusive(this.cycleStart(), this.demoToday);
    return Math.min(100, Math.max(0, (daysPassed / this.cycleDays()) * 100));
  });

  readonly spentPercent = computed(() =>
    this.usableBase() === 0 ? 0 : Math.min(100, (this.spent() / this.usableBase()) * 100),
  );

  readonly paceDelta = computed(() => this.cycleElapsed() - this.spentPercent());

  readonly paceStatus = computed(() => {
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

  readonly paceExplanation = computed(() => {
    const delta = Math.abs(this.paceDelta());
    if (this.available() <= 0) {
      return 'La base utilizable ya está comprometida. Puedes revisar las reservas del ciclo.';
    }
    if (this.paceDelta() >= 0) {
      return `Has usado ${formatPercent(this.spentPercent())} de la base utilizable y ha pasado el ${formatPercent(this.cycleElapsed())} del ciclo.`;
    }
    return `Has usado ${formatPercent(this.spentPercent())} de la base utilizable, ${formatPercent(delta)} por encima del tiempo transcurrido.`;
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
}
