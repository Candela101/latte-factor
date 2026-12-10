import { ChangeDetectionStrategy, Component, computed, input, output, signal } from '@angular/core';
import { LucideCircleCheck } from '@lucide/angular';
import { ElementRef, viewChild } from '@angular/core';
import { FormControl, FormGroup, ReactiveFormsModule } from '@angular/forms';
import { takeUntilDestroyed, toSignal } from '@angular/core/rxjs-interop';
import {
  CategoryDefinition,
  CycleSettings,
  Expense,
  ExpenseDraft,
} from '../../../../core/models/finance.model';
import { parseAmount } from '../../../../core/utils/finance.utils';
import { formatDate } from '../../../../shared/utils/format.utils';
import { CategoryIconComponent } from '../../../../shared/components/category-icon/category-icon.component';
import { DialogComponent } from '../../../../shared/components/dialog/dialog.component';
@Component({
  selector: 'app-expense-dialog',
  standalone: true,
  imports: [LucideCircleCheck, ReactiveFormsModule, CategoryIconComponent, DialogComponent],
  templateUrl: './expense-dialog.component.html',
  styleUrl: './expense-dialog.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ExpenseDialogComponent {
  readonly expense = input<Expense | null>(null);
  readonly categories = input.required<readonly CategoryDefinition[]>();
  readonly recentCategoryKeys = input<readonly string[]>([]);
  readonly cycle = input.required<CycleSettings>();
  readonly today = input.required<string>();
  readonly saved = output<ExpenseDraft>();
  readonly closed = output<void>();
  protected readonly errors = signal<Partial<Record<'amount' | 'date' | 'category', string>>>({});
  protected readonly showAllCategories = signal(false);
  protected readonly categorySearch = new FormControl('', { nonNullable: true });
  private readonly query = toSignal(this.categorySearch.valueChanges, { initialValue: '' });
  protected readonly form = new FormGroup({
    amount: new FormControl('', { nonNullable: true }),
    category: new FormControl('', { nonNullable: true }),
    date: new FormControl('', { nonNullable: true }),
    description: new FormControl('', { nonNullable: true }),
  });
  private readonly amountField = viewChild<ElementRef<HTMLInputElement>>('amountField');
  private readonly dateField = viewChild<ElementRef<HTMLInputElement>>('dateField');
  private readonly categoryChoices = viewChild<ElementRef<HTMLElement>>('categoryChoices');
  private readonly selectedKey = toSignal(this.form.controls.category.valueChanges, {
    initialValue: '',
  });
  protected readonly selectedCategory = computed(() =>
    this.categories().find((category) => category.key === this.selectedKey()),
  );
  protected readonly visibleCategories = computed(() => {
    const categories = this.categories();
    if (categories.length <= 8) return categories;
    if (this.showAllCategories()) {
      const normalize = (value: string) =>
        value
          .normalize('NFD')
          .replace(/[\u0300-\u036f]/g, '')
          .toLocaleLowerCase('es');
      const query = normalize(this.query().trim());
      return categories.filter((category) => normalize(category.name).includes(query));
    }
    const keys = [
      ...new Set([
        this.selectedKey(),
        ...this.recentCategoryKeys(),
        ...categories.map((category) => category.key),
      ]),
    ];
    return keys
      .map((key) => categories.find((category) => category.key === key))
      .filter((category): category is CategoryDefinition => !!category)
      .slice(0, 4);
  });

  constructor() {
    this.form.valueChanges.pipe(takeUntilDestroyed()).subscribe(() => this.errors.set({}));
  }
  ngOnInit(): void {
    const expense = this.expense(),
      cycle = this.cycle();
    const defaultDate =
      this.today() < cycle.start
        ? cycle.start
        : this.today() > cycle.end
          ? cycle.end
          : this.today();
    this.form.reset({
      amount: expense ? String(expense.amount).replace('.', ',') : '',
      category: expense?.category ?? '',
      date: expense?.date ?? defaultDate,
      description: expense?.description ?? '',
    });
  }
  protected saveExpense(): void {
    const draft = this.form.getRawValue(),
      amount = parseAmount(draft.amount),
      cycle = this.cycle();
    if (amount === null || amount <= 0) {
      this.errors.set({ amount: 'Escribe un importe mayor que 0, por ejemplo 12,50.' });
      this.amountField()?.nativeElement.focus();
      return;
    }
    if (!draft.date) {
      this.errors.set({ date: 'Elige una fecha para este gasto.' });
      this.dateField()?.nativeElement.focus();
      return;
    }
    if (draft.date < cycle.start || draft.date > cycle.end) {
      this.errors.set({
        date: `Elige una fecha dentro del ciclo actual: ${formatDate(cycle.start, this.today())}–${formatDate(cycle.end, this.today())}.`,
      });
      this.dateField()?.nativeElement.focus();
      return;
    }
    const category = this.categories().find((category) => category.key === draft.category);
    if (!category) {
      this.errors.set({ category: 'Elige una categoría para este gasto.' });
      this.categoryChoices()?.nativeElement.querySelector<HTMLButtonElement>('button')?.focus();
      return;
    }
    this.errors.set({});
    this.saved.emit({ ...draft, amount, description: draft.description.trim() || category.name });
  }
}
