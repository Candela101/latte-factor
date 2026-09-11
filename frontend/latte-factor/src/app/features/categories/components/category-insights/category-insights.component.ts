import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';
import { CategoryInsight } from '../../../../core/models/finance.model';
import { MoneyPipe } from '../../../../shared/pipes/money.pipe';
@Component({
  selector: 'app-category-insights',
  standalone: true,
  imports: [MoneyPipe],
  templateUrl: './category-insights.component.html',
  styleUrl: './category-insights.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class CategoryInsightsComponent {
  readonly categories = input.required<readonly CategoryInsight[]>();
  readonly fallbackName = input.required<string>();
  protected readonly leadingCategory = computed(() => this.categories().at(0));
  protected readonly categoryTotals = computed(() =>
    this.categories().filter((category) => category.amount > 0),
  );
}
