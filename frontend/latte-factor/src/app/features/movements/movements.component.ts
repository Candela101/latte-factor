import { MovementLedgerComponent } from './components/movement-ledger/movement-ledger.component';
import {
  SelectMenuComponent,
  SelectOption,
} from '../../shared/components/select-menu/select-menu.component';
import { MovementToolbarComponent } from './components/movement-toolbar/movement-toolbar.component';
import {
  ChangeDetectionStrategy,
  Component,
  computed,
  inject,
  output,
  signal,
} from '@angular/core';
import { LucidePlus } from '@lucide/angular';
import { DOCUMENT } from '@angular/common';
import { FormControl } from '@angular/forms';
import { toSignal } from '@angular/core/rxjs-interop';
import { FinanceStore } from '../../core/services/finance-store.service';
import { NotificationService } from '../../core/services/notification.service';
import { CategoryKey, Expense, ExpenseGroup } from '../../core/models/finance.model';
import { createUiScheduler } from '../../shared/utils/ui-scheduler';
type MovementSort = 'newest' | 'oldest';
type MovementMenu = 'category' | 'sort';
interface MovementMenuPosition {
  top: number;
  left: number;
  width: number;
  maxHeight: number;
  opensAbove: boolean;
}

import { MoneyPipe } from '../../shared/pipes/money.pipe';
import { PercentPipe } from '../../shared/pipes/percent.pipe';
import { CycleDatePipe } from '../../shared/pipes/cycle-date.pipe';
@Component({
  selector: 'app-movements',
  standalone: true,
  imports: [
    MovementLedgerComponent,
    SelectMenuComponent,
    MovementToolbarComponent,
    LucidePlus,
    MoneyPipe,
    PercentPipe,
    CycleDatePipe,
  ],
  templateUrl: './movements.component.html',
  styleUrl: './movements.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    '(document:keydown.escape)': 'onEscape()',
    '(document:pointerdown)': 'onDocumentPointerdown($event)',
    '(window:resize)': 'onWindowResize()',
    '(window:scroll)': 'onWindowScroll()',
  },
})
export class MovementsComponent {
  protected readonly categoryOptions = computed<readonly SelectOption[]>(() => [
    { value: 'all', label: 'Todas', icon: 'other' },
    ...this.store
      .categoryDefinitions()
      .map((category) => ({ value: category.key, label: category.name, icon: category.iconKey })),
  ]);
  protected readonly sortOptions: readonly SelectOption[] = [
    { value: 'newest', label: 'Más recientes', icon: 'arrow-down' },
    { value: 'oldest', label: 'Más antiguos', icon: 'arrow-up' },
  ];
  protected selectFilter(menu: MovementMenu, value: string): void {
    if (menu === 'category') this.selectMovementCategoryFilter(value);
    else if (value === 'newest' || value === 'oldest') this.selectMovementSortOrder(value);
  }

  protected readonly store = inject(FinanceStore);
  private readonly notification = inject(NotificationService);
  private readonly document = inject(DOCUMENT);
  private readonly schedule = createUiScheduler();
  protected readonly searchControl = new FormControl('', { nonNullable: true });
  protected readonly movementSearch = toSignal(this.searchControl.valueChanges, {
    initialValue: '',
  });
  readonly addExpense = output<void>();
  readonly editExpense = output<Expense>();
  protected readonly movementCategory = signal<CategoryKey | 'all'>('all');

  protected readonly movementSort = signal<MovementSort>('newest');

  protected readonly movementMenu = signal<MovementMenu | null>(null);

  protected readonly movementMenuPosition = signal<MovementMenuPosition>({
    top: 12,
    left: 12,
    width: 224,
    maxHeight: 394,
    opensAbove: false,
  });

  protected readonly pendingDeleteId = signal<number | null>(null);

  protected readonly filteredExpenses = computed(() => {
    const query = this.movementSearch().trim().toLocaleLowerCase('es');
    const category = this.movementCategory();
    const sort = this.movementSort();
    const filtered = this.store.expenseViews().filter((expense) => {
      const matchesCategory = category === 'all' || expense.category === category;
      const haystack =
        `${expense.description} ${this.store.categoryName(expense.category)}`.toLocaleLowerCase(
          'es',
        );
      return matchesCategory && (!query || haystack.includes(query));
    });

    return filtered.sort((a, b) => {
      if (sort === 'oldest') {
        return a.date.localeCompare(b.date) || a.id - b.id;
      }
      return b.date.localeCompare(a.date) || b.id - a.id;
    });
  });

  protected readonly filteredTotal = computed(() =>
    this.filteredExpenses().reduce((total, expense) => total + expense.amount, 0),
  );

  protected readonly filteredAverage = computed(() =>
    this.filteredExpenses().length ? this.filteredTotal() / this.filteredExpenses().length : 0,
  );

  protected readonly filtersActive = computed(
    () => Boolean(this.movementSearch().trim()) || this.movementCategory() !== 'all',
  );

  protected readonly movementCategoryLabel = computed(() => {
    const category = this.movementCategory();
    return category === 'all' ? 'Todas' : this.store.categoryName(category);
  });

  protected readonly movementSortLabel = computed(() =>
    this.movementSort() === 'newest' ? 'Más recientes' : 'Más antiguos',
  );

  protected readonly movementResultSummary = computed(() => {
    if (!this.filtersActive()) {
      return 'Todos los gastos registrados desde tu última nómina.';
    }

    const count = this.filteredExpenses().length;
    return count === 1
      ? '1 movimiento coincide con los filtros aplicados.'
      : `${count} movimientos coinciden con los filtros aplicados.`;
  });

  protected readonly groupedExpenses = computed<ExpenseGroup[]>(() => {
    const groups: ExpenseGroup[] = [];
    for (const expense of this.filteredExpenses()) {
      const current = groups.at(-1);
      if (current?.date === expense.date) {
        current.expenses.push(expense);
        current.total += expense.amount;
      } else {
        groups.push({ date: expense.date, total: expense.amount, expenses: [expense] });
      }
    }
    return groups;
  });

  protected clearMovementFilters(): void {
    this.searchControl.setValue('');
    this.movementCategory.set('all');
    this.movementMenu.set(null);
  }

  protected toggleMovementMenu(menu: MovementMenu): void {
    if (this.movementMenu() === menu) {
      this.movementMenu.set(null);
      return;
    }

    this.openMovementMenu(menu);
  }

  protected selectMovementCategoryFilter(category: CategoryKey | 'all'): void {
    this.movementCategory.set(category);
    this.closeMovementMenu(true);
  }

  protected selectMovementSortOrder(sort: MovementSort): void {
    this.movementSort.set(sort);
    this.closeMovementMenu(true);
  }

  protected onMovementTriggerKeydown(event: KeyboardEvent, menu: MovementMenu): void {
    if (!['ArrowDown', 'ArrowUp', 'Home', 'End', 'Enter', ' '].includes(event.key)) {
      return;
    }

    event.preventDefault();
    if ((event.key === 'Enter' || event.key === ' ') && this.movementMenu() === menu) {
      this.movementMenu.set(null);
      return;
    }
    this.openMovementMenu(menu);
    this.schedule(() => {
      const options = this.movementOptions(menu);
      const selectedIndex =
        menu === 'category'
          ? Math.max(
              0,
              this.store
                .categoryDefinitions()
                .findIndex((category) => category.key === this.movementCategory()) + 1,
            )
          : this.movementSort() === 'newest'
            ? 0
            : 1;
      const targetIndex =
        event.key === 'Home' ? 0 : event.key === 'End' ? options.length - 1 : selectedIndex;
      options[targetIndex]?.focus();
    }, 0);
  }

  protected requestDelete(expenseId: number): void {
    this.pendingDeleteId.set(expenseId);
    this.schedule(
      () =>
        this.document
          .querySelector<HTMLButtonElement>(`[data-confirm-delete="${expenseId}"]`)
          ?.focus(),
      0,
    );
  }

  protected cancelDelete(): void {
    const expenseId = this.pendingDeleteId();
    this.pendingDeleteId.set(null);
    this.schedule(
      () =>
        this.document
          .querySelector<HTMLButtonElement>(`[data-delete-trigger="${expenseId}"] button`)
          ?.focus(),
      0,
    );
  }

  protected onDocumentPointerdown(event: PointerEvent): void {
    const target = event.target as HTMLElement | null;
    if (this.movementMenu() && !target?.closest('.select-control, .select-menu')) {
      this.movementMenu.set(null);
    }
  }

  protected onWindowResize(): void {
    const menu = this.movementMenu();
    if (menu) {
      this.positionMovementMenu(menu);
    }
  }

  protected onWindowScroll(): void {
    if (this.movementMenu()) {
      this.movementMenu.set(null);
    }
  }

  protected closeMovementMenu(restoreFocus = false): void {
    const menu = this.movementMenu();
    this.movementMenu.set(null);
    if (restoreFocus && menu) {
      this.schedule(() => this.document.getElementById(`movement-${menu}-trigger`)?.focus(), 0);
    }
  }

  private openMovementMenu(menu: MovementMenu): void {
    this.movementMenu.set(menu);
    this.positionMovementMenu(menu);
  }

  private positionMovementMenu(menu: MovementMenu): void {
    const trigger = this.document.getElementById(`movement-${menu}-trigger`);
    if (!trigger) {
      return;
    }

    const rect = trigger.getBoundingClientRect();
    const edgeGap = 12;
    const triggerGap = 8;
    const viewportWidth = Math.max(
      this.document.documentElement.clientWidth,
      window.innerWidth || 0,
    );
    const viewportHeight = Math.max(
      this.document.documentElement.clientHeight,
      window.innerHeight || 0,
    );
    const width = Math.min(Math.max(rect.width, 224), Math.max(224, viewportWidth - edgeGap * 2));
    const left = Math.min(
      Math.max(rect.left, edgeGap),
      Math.max(edgeGap, viewportWidth - width - edgeGap),
    );
    const optionCount = menu === 'category' ? this.store.categoryDefinitions().length + 1 : 2;
    const preferredHeight = Math.min(menu === 'category' ? 394 : 110, optionCount * 42 + 14);
    const spaceBelow = Math.max(0, viewportHeight - rect.bottom - triggerGap - edgeGap);
    const spaceAbove = Math.max(0, rect.top - triggerGap - edgeGap);
    const opensAbove = spaceBelow < preferredHeight && spaceAbove > spaceBelow;
    const availableHeight = opensAbove ? spaceAbove : spaceBelow;
    const maxHeight = Math.min(preferredHeight, Math.max(96, availableHeight));
    const desiredTop = opensAbove ? rect.top - triggerGap - maxHeight : rect.bottom + triggerGap;
    const top = Math.min(
      Math.max(edgeGap, desiredTop),
      Math.max(edgeGap, viewportHeight - maxHeight - edgeGap),
    );

    this.movementMenuPosition.set({ top, left, width, maxHeight, opensAbove });
  }

  private movementOptions(menu: MovementMenu): HTMLElement[] {
    return Array.from(
      this.document.querySelectorAll<HTMLElement>(`[data-select-option="${menu}"]`),
    );
  }
  protected onEscape(): void {
    if (this.movementMenu()) this.closeMovementMenu(true);
  }
  protected confirmDelete(expense: Expense): void {
    this.store.deleteExpense(expense.id);
    this.pendingDeleteId.set(null);
    this.notification.showNotification(
      `${expense.description} eliminado. El resumen ya está actualizado.`,
    );
    this.schedule(() => this.document.getElementById('ledger-title')?.focus());
  }
}
