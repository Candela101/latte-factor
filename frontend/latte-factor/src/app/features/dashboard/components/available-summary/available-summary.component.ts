import { ChangeDetectionStrategy, Component, input, output, signal } from '@angular/core';
import { LucideChevronDown, LucidePlus } from '@lucide/angular';
import { CycleSummary } from '../../../../core/models/finance.model';

import { MoneyPipe } from '../../../../shared/pipes/money.pipe';
@Component({
  selector: 'app-available-summary',
  standalone: true,
  imports: [LucideChevronDown, LucidePlus, MoneyPipe],
  templateUrl: './available-summary.component.html',
  styleUrl: './available-summary.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class AvailableSummaryComponent {
  readonly summary = input.required<CycleSummary>();
  readonly addExpense = output<void>();
  protected readonly breakdownExpanded = signal(false);
}
