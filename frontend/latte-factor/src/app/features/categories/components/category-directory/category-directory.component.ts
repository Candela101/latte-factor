import { ChangeDetectionStrategy, Component, input, output } from '@angular/core';
import {
  CategoryDefinition,
  CategoryInsight,
  CategoryKey,
} from '../../../../core/models/finance.model';
import { MoneyPipe } from '../../../../shared/pipes/money.pipe';
import { PercentPipe } from '../../../../shared/pipes/percent.pipe';
import { CycleDatePipe } from '../../../../shared/pipes/cycle-date.pipe';
import { CategoryIconComponent } from '../../../../shared/components/category-icon/category-icon.component';
import { LucideTags } from '@lucide/angular';
import { RowActionsComponent } from '../../../../shared/components/row-actions/row-actions.component';
@Component({
  selector: 'app-category-directory',
  standalone: true,
  imports: [
    RowActionsComponent,
    LucideTags,
    MoneyPipe,
    PercentPipe,
    CycleDatePipe,
    CategoryIconComponent,
  ],
  templateUrl: './category-directory.component.html',
  styleUrl: './category-directory.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class CategoryDirectoryComponent {
  readonly categories = input.required<readonly CategoryInsight[]>();
  readonly pendingDeleteKey = input<CategoryKey | null>(null);
  readonly fallbackName = input.required<string>();
  readonly today = input.required<string>();
  readonly addExpense = output<void>();
  readonly editCategory = output<CategoryDefinition | null>();
  readonly deleteRequested = output<CategoryDefinition>();
  readonly deleteConfirmed = output<CategoryDefinition>();
  readonly deleteCancelled = output<void>();
}
