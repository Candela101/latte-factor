import { ChangeDetectionStrategy, Component, inject, output, signal } from '@angular/core';
import { LucideCircleAlert, LucidePlus } from '@lucide/angular';
import { FinanceStore } from '../../core/services/finance-store.service';
import { SectionKey } from '../../core/models/navigation.model';
import { createUiScheduler } from '../../shared/utils/ui-scheduler';
import { AvailableSummaryComponent } from './components/available-summary/available-summary.component';
import { SpendingPaceComponent } from './components/spending-pace/spending-pace.component';
import { TopCategoriesComponent } from './components/top-categories/top-categories.component';
import { RecentExpensesComponent } from './components/recent-expenses/recent-expenses.component';

import { CycleDatePipe } from '../../shared/pipes/cycle-date.pipe';
@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [
    LucideCircleAlert,
    LucidePlus,
    CycleDatePipe,
    AvailableSummaryComponent,
    SpendingPaceComponent,
    TopCategoriesComponent,
    RecentExpensesComponent,
  ],
  templateUrl: './dashboard.component.html',
  styleUrl: './dashboard.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class DashboardComponent {
  protected readonly store = inject(FinanceStore);
  readonly addExpense = output<void>();
  readonly navigate = output<SectionKey>();
  private readonly schedule = createUiScheduler();
  protected readonly dashboardLoading = signal(false);

  protected readonly backendError = signal(false);

  protected retryDashboard(): void {
    this.backendError.set(false);
    this.dashboardLoading.set(true);
    this.schedule(() => this.dashboardLoading.set(false), 320);
  }
}
