import { ChangeDetectionStrategy, Component, input, output } from '@angular/core';
import { ExpenseView } from '../../../../core/models/finance.model';
import { SectionKey } from '../../../../core/models/navigation.model';
import { CategoryIconComponent } from '../../../../shared/components/category-icon/category-icon.component';
import { MoneyPipe } from '../../../../shared/pipes/money.pipe';
import { CycleDatePipe } from '../../../../shared/pipes/cycle-date.pipe';
@Component({
  selector: 'app-recent-expenses',
  standalone: true,
  imports: [MoneyPipe, CycleDatePipe, CategoryIconComponent],
  templateUrl: './recent-expenses.component.html',
  styleUrl: './recent-expenses.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class RecentExpensesComponent {
  readonly expenses = input.required<readonly ExpenseView[]>();
  readonly count = input.required<number>();
  readonly today = input.required<string>();
  readonly navigate = output<SectionKey>();
  readonly addExpense = output<void>();
}
