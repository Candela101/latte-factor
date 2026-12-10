import { ChangeDetectionStrategy, Component, input, output } from '@angular/core';
import { Expense, ExpenseGroup } from '../../../../core/models/finance.model';
import { LucidePlus, LucideSearch } from '@lucide/angular';
import { RowActionsComponent } from '../../../../shared/components/row-actions/row-actions.component';
import { MoneyPipe } from '../../../../shared/pipes/money.pipe';
import { CycleDatePipe } from '../../../../shared/pipes/cycle-date.pipe';
import { CategoryIconComponent } from '../../../../shared/components/category-icon/category-icon.component';
@Component({
  selector: 'app-movement-ledger',
  standalone: true,
  imports: [
    RowActionsComponent,
    LucidePlus,
    LucideSearch,
    MoneyPipe,
    CycleDatePipe,
    CategoryIconComponent,
  ],
  templateUrl: './movement-ledger.component.html',
  styleUrl: './movement-ledger.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class MovementLedgerComponent {
  readonly groups = input.required<readonly ExpenseGroup[]>();
  readonly today = input.required<string>();
  readonly resultSummary = input.required<string>();
  readonly filtersActive = input(false);
  readonly pendingDeleteId = input<number | null>(null);
  readonly addExpense = output<void>();
  readonly editExpense = output<Expense>();
  readonly clearFilters = output<void>();
  readonly deleteRequested = output<number>();
  readonly deleteConfirmed = output<Expense>();
  readonly deleteCancelled = output<void>();
}
