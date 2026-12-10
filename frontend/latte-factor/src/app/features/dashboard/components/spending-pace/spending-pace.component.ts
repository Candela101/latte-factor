import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { LucideCircleAlert, LucideCircleCheck } from '@lucide/angular';
import { PaceSummary } from '../../../../core/models/finance.model';

import { PercentPipe } from '../../../../shared/pipes/percent.pipe';
import { MoneyPipe } from '../../../../shared/pipes/money.pipe';
@Component({
  selector: 'app-spending-pace',
  standalone: true,
  imports: [LucideCircleAlert, LucideCircleCheck, PercentPipe, MoneyPipe],
  templateUrl: './spending-pace.component.html',
  styleUrl: './spending-pace.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class SpendingPaceComponent {
  readonly pace = input.required<PaceSummary>();
}
