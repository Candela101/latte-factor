import { ChangeDetectionStrategy, Component, input, output } from '@angular/core';
import { LucideUtensils } from '@lucide/angular';
import { CategoryInsight } from '../../../../core/models/finance.model';
import { SectionKey } from '../../../../core/models/navigation.model';
import { CategoryIconComponent } from '../../../../shared/components/category-icon/category-icon.component';
import { MoneyPipe } from '../../../../shared/pipes/money.pipe';
import { PercentPipe } from '../../../../shared/pipes/percent.pipe';
@Component({
  selector: 'app-top-categories',
  standalone: true,
  imports: [LucideUtensils, MoneyPipe, PercentPipe, CategoryIconComponent],
  templateUrl: './top-categories.component.html',
  styleUrl: './top-categories.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class TopCategoriesComponent {
  readonly categories = input.required<readonly CategoryInsight[]>();
  readonly navigate = output<SectionKey>();
  readonly addExpense = output<void>();
}
