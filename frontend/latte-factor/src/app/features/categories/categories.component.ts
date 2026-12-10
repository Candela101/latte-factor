import { CategoryInsightsComponent } from './components/category-insights/category-insights.component';
import { CategoryDirectoryComponent } from './components/category-directory/category-directory.component';
import { ChangeDetectionStrategy, Component, inject, output, signal } from '@angular/core';
import { LucidePlus } from '@lucide/angular';
import { DOCUMENT } from '@angular/common';
import { FinanceStore } from '../../core/services/finance-store.service';
import { NotificationService } from '../../core/services/notification.service';
import { CategoryDefinition, CategoryIconKey, CategoryKey } from '../../core/models/finance.model';
import { createUiScheduler } from '../../shared/utils/ui-scheduler';
import { CategoryDialogComponent } from './components/category-dialog/category-dialog.component';

import { MoneyPipe } from '../../shared/pipes/money.pipe';
import { PercentPipe } from '../../shared/pipes/percent.pipe';
import { CycleDatePipe } from '../../shared/pipes/cycle-date.pipe';
@Component({
  selector: 'app-categories',
  standalone: true,
  imports: [
    CategoryInsightsComponent,
    CategoryDirectoryComponent,
    LucidePlus,
    MoneyPipe,
    PercentPipe,
    CycleDatePipe,
    CategoryDialogComponent,
  ],
  templateUrl: './categories.component.html',
  styleUrl: './categories.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class CategoriesComponent {
  private categoryDeleteFocusKey?: CategoryKey;

  protected readonly pendingCategoryDeleteKey = signal<CategoryKey | null>(null);

  protected requestCategoryDelete(category: CategoryDefinition): void {
    if (category.key !== 'other') {
      this.categoryDeleteFocusKey = category.key;
      this.pendingCategoryDeleteKey.set(category.key);
      this.schedule(() => {
        this.categoryDeleteRow(category.key)
          ?.querySelector<HTMLElement>('[data-category-confirm-delete]')
          ?.focus();
      }, 0);
    }
  }

  protected cancelCategoryDelete(): void {
    const categoryKey = this.categoryDeleteFocusKey;
    this.pendingCategoryDeleteKey.set(null);
    this.schedule(() => {
      if (categoryKey) {
        this.categoryDeleteRow(categoryKey)
          ?.querySelector<HTMLElement>('[data-category-delete-trigger] button')
          ?.focus();
      }
      this.categoryDeleteFocusKey = undefined;
    }, 0);
  }

  private categoryDeleteRow(categoryKey: CategoryKey): HTMLElement | null {
    return this.document.querySelector<HTMLElement>(`[data-category-key="${categoryKey}"]`);
  }
  protected readonly store = inject(FinanceStore);
  private readonly notification = inject(NotificationService);
  private readonly document = inject(DOCUMENT);
  private readonly schedule = createUiScheduler();
  readonly addExpense = output<void>();
  protected readonly categoryDialogOpen = signal(false);
  protected readonly editingCategory = signal<CategoryDefinition | null>(null);
  protected readonly categoryFormError = signal('');
  protected openCategoryDialog(category: CategoryDefinition | null = null): void {
    this.editingCategory.set(category);
    this.categoryFormError.set('');
    this.pendingCategoryDeleteKey.set(null);
    this.categoryDialogOpen.set(true);
  }
  protected saveCategory(draft: { name: string; iconKey: CategoryIconKey }): void {
    const editing = this.editingCategory(),
      error = this.store.saveCategory(draft.name, draft.iconKey, editing?.key ?? null);
    this.categoryFormError.set(error ?? '');
    if (error) return;
    this.categoryDialogOpen.set(false);
    this.notification.showNotification(
      editing
        ? `${draft.name.trim()} actualizada.`
        : `${draft.name.trim()} añadida. Ya puedes usarla en tus gastos.`,
    );
  }
  protected confirmCategoryDelete(category: CategoryDefinition): void {
    if (category.key === 'other') return;
    const moved = this.store.deleteCategory(category.key);
    this.pendingCategoryDeleteKey.set(null);
    this.categoryDeleteFocusKey = undefined;
    this.notification.showNotification(
      moved
        ? `${category.name} eliminada. ${moved} ${moved === 1 ? 'movimiento se ha movido' : 'movimientos se han movido'} a ${this.store.categoryName('other')}.`
        : `${category.name} eliminada.`,
    );
    this.schedule(() => this.document.getElementById('category-directory-title')?.focus());
  }
}
