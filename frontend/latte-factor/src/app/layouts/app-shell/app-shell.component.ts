import { RefreshOnChangeDirective } from '../../shared/directives/refresh-on-change.directive';
import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { DOCUMENT } from '@angular/common';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { fromEvent, merge } from 'rxjs';
import { FinanceStore } from '../../core/services/finance-store.service';
import { NotificationService } from '../../core/services/notification.service';
import { NAVIGATION, SectionKey } from '../../core/models/navigation.model';
import { Expense, ExpenseDraft } from '../../core/models/finance.model';
import { createUiScheduler } from '../../shared/utils/ui-scheduler';
import { formatCurrency } from '../../shared/utils/format.utils';
import { AppHeaderComponent } from '../app-header/app-header.component';
import { AppNavigationComponent } from '../app-navigation/app-navigation.component';
import { SetupComponent } from '../../features/setup/setup.component';
import { MovementsComponent } from '../../features/movements/movements.component';
import { CategoriesComponent } from '../../features/categories/categories.component';
import { SettingsComponent } from '../../features/settings/settings.component';
import { DashboardComponent } from '../../features/dashboard/dashboard.component';
import { ExpenseDialogComponent } from '../../features/movements/components/expense-dialog/expense-dialog.component';
import { NotificationComponent } from '../../shared/components/notification/notification.component';

@Component({
  selector: 'app-shell',
  standalone: true,
  imports: [
    RefreshOnChangeDirective,
    AppHeaderComponent,
    AppNavigationComponent,
    SetupComponent,
    MovementsComponent,
    CategoriesComponent,
    SettingsComponent,
    DashboardComponent,
    ExpenseDialogComponent,
    NotificationComponent,
  ],
  templateUrl: './app-shell.component.html',
  styleUrl: './app-shell.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class AppShellComponent {
  protected readonly store = inject(FinanceStore);
  private readonly notification = inject(NotificationService);
  private readonly document = inject(DOCUMENT);
  private readonly schedule = createUiScheduler();
  protected readonly currentSection = signal<SectionKey>('home');
  protected readonly expenseDialogOpen = signal(false);
  protected readonly editingExpense = signal<Expense | null>(null);
  constructor() {
    this.store.initializeFromQuery(this.document.location?.search ?? '');
    this.restoreSection();
    merge(fromEvent(window, 'hashchange'), fromEvent(window, 'popstate'))
      .pipe(takeUntilDestroyed())
      .subscribe(() => this.restoreSection());
  }
  protected activateNav(key: SectionKey): void {
    const target = NAVIGATION.find((item) => item.key === key)?.target;
    if (!target || this.store.setupRequired()) return;
    if (this.currentSection() !== key)
      window.history.pushState(
        window.history.state,
        '',
        `${window.location.pathname}${window.location.search}#${target}`,
      );
    this.currentSection.set(key);
    this.expenseDialogOpen.set(false);
    this.notification.clearNotification();
    this.schedule(() => {
      this.document
        .getElementById(target)
        ?.querySelector<HTMLElement>('h1')
        ?.focus({ preventScroll: true });
      window.scrollTo({ top: 0, behavior: 'auto' });
    });
  }
  private restoreSection(): void {
    const target = this.document.location?.hash.replace(/^#/, '');
    const section = NAVIGATION.find((item) => item.target === target);
    if (section || !target) {
      this.currentSection.set(section?.key ?? 'home');
      this.expenseDialogOpen.set(false);
      this.notification.clearNotification();
    }
  }
  protected openExpenseDialog(expense: Expense | null = null): void {
    if (this.store.setupRequired()) return;
    this.editingExpense.set(expense);
    this.notification.clearNotification();
    this.expenseDialogOpen.set(true);
  }
  protected saveExpense(draft: ExpenseDraft): void {
    const editingId = this.editingExpense()?.id ?? null;
    this.store.saveExpense(draft, editingId);
    this.expenseDialogOpen.set(false);
    this.editingExpense.set(null);
    this.notification.showNotification(
      editingId === null
        ? `Gasto de ${formatCurrency(draft.amount)} añadido. El resumen ya está actualizado.`
        : 'Movimiento actualizado. El resumen ya refleja los cambios.',
    );
  }
}
